"""
Optimax AI - Application Factory
"""
import os
from flask import Flask
from flask_cors import CORS

from .extensions import db, jwt
from .config import config_by_name


def create_app(config_name='development'):
    app = Flask(__name__)
    app.config.from_object(config_by_name[config_name])

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Register blueprints
    from .routes.auth import auth_bp
    from .routes.predictions import predictions_bp
    from .routes.dashboard import dashboard_bp
    from .routes.ml_routes import ml_bp
    from .routes.datasets import datasets_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(predictions_bp, url_prefix='/api/predictions')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(ml_bp, url_prefix='/api/ml')
    app.register_blueprint(datasets_bp, url_prefix='/api/datasets')

    # Create tables
    with app.app_context():
        db.create_all()
        _seed_demo_data(app)

    # Global error handlers
    @app.errorhandler(404)
    def not_found(e):
        return {'error': 'Resource not found'}, 404

    @app.errorhandler(500)
    def server_error(e):
        return {'error': 'Internal server error'}, 500

    @app.route('/api/health')
    def health():
        return {'status': 'ok', 'platform': 'Optimax AI', 'version': '2.4.0'}

    return app


def _seed_demo_data(app):
    """Seed initial demo data if database is empty."""
    from .models import User
    if User.query.first() is None:
        demo_admin = User(
            username='admin',
            email='admin@optimaxai.io',
            role='admin'
        )
        demo_admin.set_password('admin123')

        demo_analyst = User(
            username='analyst',
            email='analyst@optimaxai.io',
            role='analyst'
        )
        demo_analyst.set_password('analyst123')

        db.session.add_all([demo_admin, demo_analyst])
        db.session.commit()
        print("[Optimax AI] Demo users seeded successfully.")
