from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import time
import os
import json
from db import create_db_connection

app = Flask(__name__)
CORS(app)

# Load model
MODEL_PATH = 'models/churn_model.pkl'
model = None

def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print(f"Model loaded successfully from {MODEL_PATH}")
    else:
        print(f"Warning: Model not found at {MODEL_PATH}. Run model_pipeline.py first.")

load_model()

@app.route('/predict', methods=['POST'])
def predict():
    start_time = time.time()
    
    if not model:
        return jsonify({'error': 'Model not loaded. Please train the model first.'}), 500
        
    try:
        data = request.json
        
        # Convert incoming JSON to DataFrame
        if isinstance(data, dict):
            df = pd.DataFrame([data])
        else:
            df = pd.DataFrame(data)
            
        # Perform prediction
        predictions = model.predict(df)
        probabilities = model.predict_proba(df)[:, 1] # Probability of churn
        
        # Calculate global feature importance (for advanced UI insights)
        feature_names = df.columns.tolist()
        importances = model.feature_importances_.tolist()
        feature_importance_map = dict(zip(feature_names, importances))
        
        response_time_ms = (time.time() - start_time) * 1000
        
        results = []
        conn = create_db_connection()
        cursor = conn.cursor() if conn else None
        
        for i in range(len(predictions)):
            res = {
                'prediction': int(predictions[i]),
                'probability': float(probabilities[i]),
                'feature_importance': feature_importance_map
            }
            results.append(res)
            
            # Log to MySQL if connection is available
            if cursor:
                try:
                    # Assuming single dict or list of dicts mapped to index
                    input_features = data if isinstance(data, dict) else data[i]
                    query = """
                        INSERT INTO prediction_logs 
                        (input_features, prediction, probability, response_time_ms) 
                        VALUES (%s, %s, %s, %s)
                    """
                    cursor.execute(query, (
                        json.dumps(input_features), 
                        res['prediction'], 
                        res['probability'], 
                        response_time_ms
                    ))
                except Exception as db_err:
                    print(f"Failed to log prediction to DB: {db_err}")
        
        if conn:
            conn.commit()
            cursor.close()
            conn.close()
                
        return jsonify({
            'success': True,
            'response_time_ms': round(response_time_ms, 2), # <200ms goal
            'results': results,
            'global_importance': feature_importance_map
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None
    })

if __name__ == '__main__':
    # Running the Flask app
    app.run(debug=True, port=5000)
