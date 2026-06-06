from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

from routes.depression import depression_bp
from routes.resume import resume_bp
from routes.electives import electives_bp
from routes.chatbot import chatbot_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(depression_bp, url_prefix='/predict')
app.register_blueprint(resume_bp,     url_prefix='/predict')
app.register_blueprint(electives_bp,  url_prefix='/predict')
app.register_blueprint(chatbot_bp,    url_prefix='/chat')

@app.route('/health')
def health():
    return {'status': 'OK', 'service': 'ml-microservice'}

@app.errorhandler(Exception)
def handle_error(e):
    return {'error': str(e)}, 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
