from flask import Blueprint, request, jsonify
from services.resume_service import ResumeService

resume_bp = Blueprint('resume', __name__)
service = ResumeService()

@resume_bp.route('/resume', methods=['POST'])
def analyze_resume():
    data = request.get_json()
    if not data or 'content' not in data:
        return jsonify({'error': 'File content is required'}), 400

    result = service.analyze(
        content=data['content'],
        filename=data.get('filename', 'resume.pdf'),
        mimetype=data.get('mimetype', 'application/pdf')
    )
    return jsonify(result)
