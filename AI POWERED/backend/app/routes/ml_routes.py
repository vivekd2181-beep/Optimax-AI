"""
ML Routes — model training, leaderboard, and experiment tracking.
"""
import json
import time
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..extensions import db
from ..models import MLModel, User
from ..ml.pipeline import MLPipeline

ml_bp = Blueprint('ml', __name__)
pipeline = MLPipeline()


@ml_bp.route('/train', methods=['POST'])
@jwt_required()
def train_model():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user or user.role not in ('admin', 'analyst'):
        return jsonify({'error': 'Insufficient permissions. Admin or Analyst required.'}), 403

    data = request.get_json() or {}
    algorithm = data.get('algorithm', 'xgboost')
    n_samples = data.get('n_samples', 55000)

    try:
        start = time.time()
        results = pipeline.train(algorithm=algorithm, n_samples=n_samples)
        duration = round(time.time() - start, 2)

        # Save model metadata
        model = MLModel(
            name=f"Churn-{algorithm.upper()}",
            algorithm=algorithm,
            version=f"v{MLModel.query.count() + 1}.0",
            file_path=results.get('model_path', ''),
            accuracy=results['accuracy'],
            precision=results['precision'],
            recall=results['recall'],
            f1_score=results['f1_score'],
            auc_roc=results.get('auc_roc'),
            hyperparameters=json.dumps(results.get('hyperparameters', {})),
            training_duration_sec=duration,
            is_active=True,
        )

        # Deactivate previous models of the same algorithm
        MLModel.query.filter_by(algorithm=algorithm, is_active=True).update({'is_active': False})
        db.session.add(model)
        db.session.commit()

        return jsonify({
            'success': True,
            'model': model.to_dict(),
            'training_duration_sec': duration,
            'metrics': {
                'accuracy': results['accuracy'],
                'precision': results['precision'],
                'recall': results['recall'],
                'f1_score': results['f1_score'],
                'auc_roc': results.get('auc_roc'),
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@ml_bp.route('/leaderboard', methods=['GET'])
@jwt_required()
def leaderboard():
    models = MLModel.query.order_by(MLModel.accuracy.desc()).all()

    if not models:
        # Return demo leaderboard data
        demo = [
            {'id': 1, 'name': 'Churn-XGBOOST', 'algorithm': 'xgboost', 'version': 'v1.0',
             'accuracy': 0.9124, 'precision': 0.8856, 'recall': 0.8734, 'f1_score': 0.8795,
             'auc_roc': 0.9456, 'is_active': True, 'training_duration_sec': 12.4,
             'created_at': None, 'hyperparameters': {}},
            {'id': 2, 'name': 'Churn-RF', 'algorithm': 'random_forest', 'version': 'v1.0',
             'accuracy': 0.8891, 'precision': 0.8623, 'recall': 0.8512, 'f1_score': 0.8567,
             'auc_roc': 0.9234, 'is_active': False, 'training_duration_sec': 8.2,
             'created_at': None, 'hyperparameters': {}},
            {'id': 3, 'name': 'Churn-LGBM', 'algorithm': 'lightgbm', 'version': 'v1.0',
             'accuracy': 0.9056, 'precision': 0.8789, 'recall': 0.8645, 'f1_score': 0.8716,
             'auc_roc': 0.9389, 'is_active': False, 'training_duration_sec': 6.1,
             'created_at': None, 'hyperparameters': {}},
            {'id': 4, 'name': 'Churn-LR', 'algorithm': 'logistic_regression', 'version': 'v1.0',
             'accuracy': 0.7234, 'precision': 0.7012, 'recall': 0.6834, 'f1_score': 0.6922,
             'auc_roc': 0.7856, 'is_active': False, 'training_duration_sec': 2.3,
             'created_at': None, 'hyperparameters': {}},
        ]
        return jsonify({'models': demo})

    return jsonify({'models': [m.to_dict() for m in models]})


@ml_bp.route('/models/<int:model_id>', methods=['GET'])
@jwt_required()
def get_model(model_id):
    model = MLModel.query.get(model_id)
    if not model:
        return jsonify({'error': 'Model not found.'}), 404
    return jsonify({'model': model.to_dict()})


@ml_bp.route('/feature-importance', methods=['GET'])
@jwt_required()
def feature_importance():
    """Return global feature importance from the active model."""
    importance = pipeline.get_feature_importance()
    return jsonify({'feature_importance': importance})
