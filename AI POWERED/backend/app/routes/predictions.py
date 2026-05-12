"""
Prediction Routes — single and batch churn predictions with SHAP explainability.
"""
import time
import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..extensions import db
from ..models import Prediction
from ..ml.pipeline import MLPipeline

predictions_bp = Blueprint('predictions', __name__)
pipeline = MLPipeline()


@predictions_bp.route('/predict', methods=['POST'])
@jwt_required()
def predict():
    start = time.time()
    user_id = get_jwt_identity()
    data = request.get_json()

    if not data:
        return jsonify({'error': 'No input data provided.'}), 400

    try:
        result = pipeline.predict_single(data)
        elapsed_ms = round((time.time() - start) * 1000, 2)

        # Save to database
        pred = Prediction(
            user_id=int(user_id),
            input_features=json.dumps(data),
            prediction=result['prediction'],
            probability=result['probability'],
            model_name=result.get('model_name', 'xgboost'),
            model_version=result.get('model_version', '1.0'),
            response_time_ms=elapsed_ms,
            feature_importance=json.dumps(result.get('feature_importance', {})),
            shap_values=json.dumps(result.get('shap_values', {})),
        )
        db.session.add(pred)
        db.session.commit()

        return jsonify({
            'success': True,
            'response_time_ms': elapsed_ms,
            'result': {
                **result,
                'id': pred.id,
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@predictions_bp.route('/batch', methods=['POST'])
@jwt_required()
def batch_predict():
    start = time.time()
    user_id = get_jwt_identity()
    data = request.get_json()

    if not data or not isinstance(data, list):
        return jsonify({'error': 'Provide a JSON array of records.'}), 400

    try:
        results = pipeline.predict_batch(data)
        elapsed_ms = round((time.time() - start) * 1000, 2)

        # Save each prediction
        for i, result in enumerate(results):
            pred = Prediction(
                user_id=int(user_id),
                input_features=json.dumps(data[i]),
                prediction=result['prediction'],
                probability=result['probability'],
                model_name=result.get('model_name', 'xgboost'),
                response_time_ms=elapsed_ms / len(results),
                feature_importance=json.dumps(result.get('feature_importance', {})),
            )
            db.session.add(pred)
        db.session.commit()

        return jsonify({
            'success': True,
            'response_time_ms': elapsed_ms,
            'count': len(results),
            'results': results,
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@predictions_bp.route('/history', methods=['GET'])
@jwt_required()
def history():
    user_id = get_jwt_identity()
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    query = Prediction.query.filter_by(user_id=int(user_id)) \
        .order_by(Prediction.created_at.desc())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'predictions': [p.to_dict() for p in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page,
    })


@predictions_bp.route('/<int:pred_id>', methods=['GET'])
@jwt_required()
def get_prediction(pred_id):
    user_id = get_jwt_identity()
    pred = Prediction.query.filter_by(id=pred_id, user_id=int(user_id)).first()
    if not pred:
        return jsonify({'error': 'Prediction not found.'}), 404
    return jsonify({'prediction': pred.to_dict()})
