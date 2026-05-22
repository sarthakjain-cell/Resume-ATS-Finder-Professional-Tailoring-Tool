import os
from flask import Flask, jsonify
from flask_cors import CORS
from config.config import Config
from routes.analyze import analyze_bp

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# Ensure the upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Register endpoints
app.register_blueprint(analyze_bp, url_prefix='/api')

@app.errorhandler(413)
def request_entity_too_large(error):
    max_mb = app.config['MAX_CONTENT_LENGTH'] / (1024 * 1024)
    return jsonify({
        "error": f"File is too large. The maximum permitted size is {max_mb:.1f} MB."
    }), 413

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "API is running"}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=app.config['PORT'], debug=app.config['FLASK_DEBUG'])

