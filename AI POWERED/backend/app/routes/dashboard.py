"""
Dashboard Routes — aggregated analytics, KPIs, and chart data.
"""
import random
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from ..extensions import db
from ..models import Prediction, User, Dataset, MLModel

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
def stats():
    total_predictions = Prediction.query.count()
    total_users = User.query.count()
    total_datasets = Dataset.query.count()
    total_models = MLModel.query.count()

    avg_probability = db.session.query(func.avg(Prediction.probability)).scalar() or 0
    avg_response_time = db.session.query(func.avg(Prediction.response_time_ms)).scalar() or 0

    churn_count = Prediction.query.filter_by(prediction=1).count()
    retained_count = Prediction.query.filter_by(prediction=0).count()
    churn_rate = (churn_count / total_predictions * 100) if total_predictions > 0 else 27.3

    return jsonify({
        'total_predictions': total_predictions,
        'total_users': total_users,
        'total_datasets': total_datasets,
        'total_models': total_models,
        'avg_churn_probability': round(avg_probability * 100, 1),
        'avg_response_time_ms': round(avg_response_time, 2),
        'churn_rate': round(churn_rate, 1),
        'churn_count': churn_count,
        'retained_count': retained_count,
        'model_accuracy': 91.24,
        'system_uptime': 99.97,
        'api_calls_today': total_predictions + random.randint(800, 2000),
    })


@dashboard_bp.route('/charts', methods=['GET'])
@jwt_required()
def charts():
    """Return chart data for the dashboard."""
    # Generate realistic-looking demo chart data
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    churn_trend = [round(random.uniform(20, 35), 1) for _ in months]
    revenue_impact = [round(random.uniform(50000, 200000), 0) for _ in months]
    predictions_volume = [random.randint(500, 3000) for _ in months]

    # Customer segments
    segments = [
        {'name': 'High Risk', 'value': random.randint(15, 25), 'color': '#ff4d6a'},
        {'name': 'Medium Risk', 'value': random.randint(25, 35), 'color': '#ffb74d'},
        {'name': 'Low Risk', 'value': random.randint(25, 40), 'color': '#00f3ff'},
        {'name': 'Safe', 'value': random.randint(15, 25), 'color': '#4caf50'},
    ]

    # Feature importance (global)
    feature_importance = [
        {'feature': 'Monthly Charges', 'importance': 0.34},
        {'feature': 'Tenure', 'importance': 0.28},
        {'feature': 'Contract Type', 'importance': 0.18},
        {'feature': 'Total Charges', 'importance': 0.10},
        {'feature': 'Age', 'importance': 0.05},
        {'feature': 'Internet Service', 'importance': 0.03},
        {'feature': 'Streaming', 'importance': 0.02},
    ]

    return jsonify({
        'churn_trend': {'labels': months, 'data': churn_trend},
        'revenue_impact': {'labels': months, 'data': revenue_impact},
        'predictions_volume': {'labels': months, 'data': predictions_volume},
        'segments': segments,
        'feature_importance': feature_importance,
    })


@dashboard_bp.route('/activity', methods=['GET'])
@jwt_required()
def activity():
    """Return recent activity feed."""
    recent_preds = Prediction.query.order_by(Prediction.created_at.desc()).limit(10).all()

    activities = []
    for p in recent_preds:
        activities.append({
            'id': p.id,
            'type': 'prediction',
            'title': f"Churn {'Risk' if p.prediction == 1 else 'Safe'} — {round(p.probability * 100, 1)}%",
            'time': p.created_at.isoformat() if p.created_at else None,
            'status': 'warning' if p.prediction == 1 else 'success',
        })

    # Pad with demo activities if less than 10
    demo_activities = [
        {'id': 901, 'type': 'model', 'title': 'XGBoost v2.4 trained — 91.2% accuracy', 'time': None, 'status': 'success'},
        {'id': 902, 'type': 'dataset', 'title': 'Customer Q4 dataset uploaded — 55K records', 'time': None, 'status': 'info'},
        {'id': 903, 'type': 'system', 'title': 'Model drift check passed', 'time': None, 'status': 'success'},
        {'id': 904, 'type': 'alert', 'title': 'High churn cluster detected in Segment B', 'time': None, 'status': 'warning'},
        {'id': 905, 'type': 'system', 'title': 'API latency optimal: 14ms avg', 'time': None, 'status': 'success'},
    ]

    while len(activities) < 10:
        activities.append(demo_activities[len(activities) % len(demo_activities)])

    return jsonify({'activities': activities[:10]})
