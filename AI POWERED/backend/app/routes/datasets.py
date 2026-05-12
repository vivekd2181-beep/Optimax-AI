"""
Dataset Routes — upload, list, and manage customer datasets.
"""
import os
import json
import pandas as pd
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from ..extensions import db
from ..models import Dataset

datasets_bp = Blueprint('datasets', __name__)
ALLOWED_EXTENSIONS = {'csv', 'xlsx', 'json'}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@datasets_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload():
    user_id = get_jwt_identity()

    if 'file' not in request.files:
        return jsonify({'error': 'No file provided.'}), 400

    file = request.files['file']
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file. Allowed: CSV, XLSX, JSON.'}), 400

    filename = secure_filename(file.filename)
    upload_dir = current_app.config['UPLOAD_FOLDER']
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f"{user_id}_{filename}")
    file.save(file_path)

    # Analyze the file
    try:
        if filename.endswith('.csv'):
            df = pd.read_csv(file_path)
        elif filename.endswith('.xlsx'):
            df = pd.read_excel(file_path)
        else:
            df = pd.read_json(file_path)

        columns_info = [
            {'name': col, 'dtype': str(df[col].dtype), 'nulls': int(df[col].isnull().sum())}
            for col in df.columns
        ]

        dataset = Dataset(
            user_id=int(user_id),
            name=request.form.get('name', filename),
            filename=filename,
            file_path=file_path,
            row_count=len(df),
            column_count=len(df.columns),
            columns_info=json.dumps(columns_info),
            file_size_bytes=os.path.getsize(file_path),
            status='ready',
        )
        db.session.add(dataset)
        db.session.commit()

        return jsonify({
            'message': 'Dataset uploaded successfully.',
            'dataset': dataset.to_dict(),
        }), 201

    except Exception as e:
        return jsonify({'error': f'Failed to process file: {str(e)}'}), 400


@datasets_bp.route('/', methods=['GET'])
@jwt_required()
def list_datasets():
    user_id = get_jwt_identity()
    datasets = Dataset.query.filter_by(user_id=int(user_id)) \
        .order_by(Dataset.created_at.desc()).all()
    return jsonify({'datasets': [d.to_dict() for d in datasets]})


@datasets_bp.route('/<int:dataset_id>', methods=['GET'])
@jwt_required()
def get_dataset(dataset_id):
    user_id = get_jwt_identity()
    ds = Dataset.query.filter_by(id=dataset_id, user_id=int(user_id)).first()
    if not ds:
        return jsonify({'error': 'Dataset not found.'}), 404
    return jsonify({'dataset': ds.to_dict()})


@datasets_bp.route('/<int:dataset_id>', methods=['DELETE'])
@jwt_required()
def delete_dataset(dataset_id):
    user_id = get_jwt_identity()
    ds = Dataset.query.filter_by(id=dataset_id, user_id=int(user_id)).first()
    if not ds:
        return jsonify({'error': 'Dataset not found.'}), 404

    # Remove file
    if os.path.exists(ds.file_path):
        os.remove(ds.file_path)

    db.session.delete(ds)
    db.session.commit()
    return jsonify({'message': 'Dataset deleted.'})
