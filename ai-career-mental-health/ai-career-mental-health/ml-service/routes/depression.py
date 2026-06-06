from flask import Blueprint, request, jsonify
from services.depression_service import DepressionService

depression_bp = Blueprint('depression', __name__)
service = DepressionService()

@depression_bp.route('/depression', methods=['POST'])
def predict_depression():
    data = request.get_json()
    if not data or 'responses' not in data:
        return jsonify({'error': 'responses array is required'}), 400

    responses = data['responses']
    assessment_type = data.get('type', 'depression')

    result = service.predict(responses, assessment_type)
    return jsonify(result)
