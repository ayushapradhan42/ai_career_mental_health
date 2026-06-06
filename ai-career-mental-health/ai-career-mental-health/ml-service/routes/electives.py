from flask import Blueprint, request, jsonify
from services.electives_service import ElectivesService

electives_bp = Blueprint('electives', __name__)
service = ElectivesService()

@electives_bp.route('/electives', methods=['POST'])
def recommend_electives():
    data = request.get_json()
    if not data or 'interests' not in data:
        return jsonify({'error': 'interests are required'}), 400

    result = service.recommend(
        interests=data['interests'],
        cgpa=data.get('cgpa', 0.0),
        completed_courses=data.get('completedCourses', []),
        electives=data.get('electives', [])
    )
    return jsonify(result)
