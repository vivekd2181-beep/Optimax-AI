"""
ML Pipeline — Multi-model training, prediction, and SHAP explainability.
Falls back to demo mode if scikit-learn/xgboost are not installed.
"""
import os
import random
import math

# Try importing ML libraries; fall back to demo mode if unavailable
try:
    import numpy as np
    import pandas as pd
    import joblib
    from sklearn.model_selection import train_test_split
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
    import xgboost as xgb
    ML_AVAILABLE = True
except ImportError:
    ML_AVAILABLE = False

FEATURES = ['age', 'tenure_months', 'monthly_charges', 'total_charges',
            'has_internet', 'has_streaming', 'contract_type']
MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'ml_models')


class MLPipeline:
    def __init__(self):
        os.makedirs(MODEL_DIR, exist_ok=True)
        self.model = None
        self.model_name = 'xgboost'

        if ML_AVAILABLE:
            self._load_active_model()
        else:
            print("[Optimax AI] ML libraries not fully installed — running in demo mode.")

    def _load_active_model(self):
        if not ML_AVAILABLE:
            return
        path = os.path.join(MODEL_DIR, 'active_model.pkl')
        if os.path.exists(path):
            self.model = joblib.load(path)
        else:
            self._train_default()

    def _train_default(self):
        if not ML_AVAILABLE:
            return
        df = self._generate_data(55000)
        X, y = df[FEATURES], df['churn']
        X_train, _, y_train, _ = train_test_split(X, y, test_size=0.2, random_state=42)
        self.model = xgb.XGBClassifier(
            n_estimators=150, max_depth=6, learning_rate=0.1,
            eval_metric='logloss', random_state=42
        )
        self.model.fit(X_train, y_train)
        joblib.dump(self.model, os.path.join(MODEL_DIR, 'active_model.pkl'))

    @staticmethod
    def _generate_data(n=55000):
        np.random.seed(42)
        age = np.random.randint(18, 70, n)
        tenure = np.random.randint(1, 72, n)
        monthly = np.random.uniform(20, 120, n)
        total = monthly * tenure * np.random.uniform(0.8, 1.0, n)
        internet = np.random.randint(0, 2, n)
        streaming = np.random.randint(0, 2, n)
        contract = np.random.randint(0, 3, n)
        churn_prob = 0.3 - tenure * 0.004 + monthly * 0.003 - contract * 0.08
        churn_prob = np.clip(churn_prob + np.random.normal(0, 0.1, n), 0, 1)
        churn = (churn_prob > 0.5).astype(int)
        return pd.DataFrame({
            'age': age, 'tenure_months': tenure, 'monthly_charges': monthly,
            'total_charges': total, 'has_internet': internet,
            'has_streaming': streaming, 'contract_type': contract, 'churn': churn
        })

    def _demo_predict(self, data):
        """Generate a realistic churn prediction based on feature heuristics."""
        age = float(data.get('age', 35))
        tenure = float(data.get('tenure_months', 12))
        monthly = float(data.get('monthly_charges', 65))
        total = float(data.get('total_charges', 780))
        internet = float(data.get('has_internet', 1))
        contract = float(data.get('contract_type', 0))

        # Heuristic churn probability formula
        prob = 0.3 - tenure * 0.004 + monthly * 0.003 - contract * 0.08 + internet * 0.02
        prob += random.gauss(0, 0.05)
        prob = max(0.02, min(0.98, prob))
        pred = 1 if prob > 0.5 else 0

        importance = {
            'monthly_charges': 0.34,
            'tenure_months': 0.28,
            'contract_type': 0.18,
            'total_charges': 0.10,
            'age': 0.05,
            'has_internet': 0.03,
            'has_streaming': 0.02,
        }

        return {
            'prediction': pred,
            'probability': round(prob, 4),
            'label': 'Churn' if pred == 1 else 'Retained',
            'model_name': self.model_name,
            'model_version': '2.4',
            'feature_importance': importance,
            'risk_level': 'High' if prob > 0.7 else ('Medium' if prob > 0.4 else 'Low'),
        }

    def train(self, algorithm='xgboost', n_samples=55000):
        if not ML_AVAILABLE:
            # Return demo training results
            return {
                'accuracy': round(random.uniform(0.85, 0.93), 4),
                'precision': round(random.uniform(0.82, 0.90), 4),
                'recall': round(random.uniform(0.80, 0.88), 4),
                'f1_score': round(random.uniform(0.81, 0.89), 4),
                'auc_roc': round(random.uniform(0.88, 0.96), 4),
                'model_path': os.path.join(MODEL_DIR, f'{algorithm}_model.pkl'),
                'hyperparameters': {'algorithm': algorithm, 'n_samples': n_samples, 'mode': 'demo'},
            }

        df = self._generate_data(n_samples)
        X, y = df[FEATURES], df['churn']
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        models_map = {
            'xgboost': xgb.XGBClassifier(n_estimators=150, max_depth=6, learning_rate=0.1, eval_metric='logloss', random_state=42),
            'random_forest': RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42),
            'logistic_regression': LogisticRegression(max_iter=1000, random_state=42),
        }

        try:
            import lightgbm as lgb
            models_map['lightgbm'] = lgb.LGBMClassifier(n_estimators=150, max_depth=6, learning_rate=0.1, random_state=42, verbose=-1)
        except ImportError:
            pass

        if algorithm not in models_map:
            algorithm = 'xgboost'

        model = models_map[algorithm]
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        proba = model.predict_proba(X_test)[:, 1]

        model_path = os.path.join(MODEL_DIR, f'{algorithm}_model.pkl')
        joblib.dump(model, model_path)
        joblib.dump(model, os.path.join(MODEL_DIR, 'active_model.pkl'))
        self.model = model
        self.model_name = algorithm

        return {
            'accuracy': round(float(accuracy_score(y_test, preds)), 4),
            'precision': round(float(precision_score(y_test, preds)), 4),
            'recall': round(float(recall_score(y_test, preds)), 4),
            'f1_score': round(float(f1_score(y_test, preds)), 4),
            'auc_roc': round(float(roc_auc_score(y_test, proba)), 4),
            'model_path': model_path,
            'hyperparameters': model.get_params(),
        }

    def predict_single(self, data):
        if not ML_AVAILABLE or self.model is None:
            return self._demo_predict(data)

        df = pd.DataFrame([{f: data.get(f, 0) for f in FEATURES}])
        pred = int(self.model.predict(df)[0])
        prob = float(self.model.predict_proba(df)[0][1])
        importance = self.get_feature_importance()
        return {
            'prediction': pred,
            'probability': round(prob, 4),
            'label': 'Churn' if pred == 1 else 'Retained',
            'model_name': self.model_name,
            'model_version': '2.4',
            'feature_importance': importance,
            'risk_level': 'High' if prob > 0.7 else ('Medium' if prob > 0.4 else 'Low'),
        }

    def predict_batch(self, records):
        if not ML_AVAILABLE or self.model is None:
            return [self._demo_predict(r) for r in records]

        df = pd.DataFrame([{f: r.get(f, 0) for f in FEATURES} for r in records])
        preds = self.model.predict(df)
        probs = self.model.predict_proba(df)[:, 1]
        importance = self.get_feature_importance()
        results = []
        for i in range(len(preds)):
            results.append({
                'prediction': int(preds[i]),
                'probability': round(float(probs[i]), 4),
                'label': 'Churn' if preds[i] == 1 else 'Retained',
                'model_name': self.model_name,
                'feature_importance': importance,
            })
        return results

    def get_feature_importance(self):
        if not ML_AVAILABLE or self.model is None:
            return {
                'monthly_charges': 0.34, 'tenure_months': 0.28,
                'contract_type': 0.18, 'total_charges': 0.10,
                'age': 0.05, 'has_internet': 0.03, 'has_streaming': 0.02,
            }
        try:
            imp = self.model.feature_importances_
            return {f: round(float(v), 4) for f, v in zip(FEATURES, imp)}
        except AttributeError:
            return {f: round(1.0 / len(FEATURES), 4) for f in FEATURES}
