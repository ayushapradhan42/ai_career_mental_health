from flask import Blueprint, request, jsonify
from services.chatbot_service import ChatbotService

chatbot_bp = Blueprint('chatbot', __name__)
service = ChatbotService()

@chatbot_bp.route('/message', methods=['POST'])
def chat_message():
    data = request.get_json()
    if not data or 'message' not in data:
        return jsonify({'error': 'message is required'}), 400

    result = service.respond(
        message=data['message'],
        history=data.get('history', []),
        user_name=data.get('userName', 'Student')
    )
    return jsonify(result)
