from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
import os
from services.extractor import extract_text_from_pdf
from services.analyzer import analyze_resume

analyze_bp = Blueprint('analyze', __name__)

def allowed_file(filename):
    allowed_exts = current_app.config.get('ALLOWED_EXTENSIONS', {'pdf'})
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_exts

@analyze_bp.route('/analyze', methods=['POST'])
def analyze():
    # 1. Check if files parts exist
    if 'resume' not in request.files:
        return jsonify({"error": "No resume file was uploaded. Please provide a PDF resume."}), 400
    
    file = request.files['resume']
    job_description = request.form.get('job_description', '')
    
    # 2. Check if file is empty
    if file.filename == '':
        return jsonify({"error": "Selected resume file is empty."}), 400
        
    # 3. Check if job description is empty
    if not job_description.strip():
        return jsonify({"error": "Job description is empty. Please enter a job description to compare against."}), 400
        
    # 4. Check if file type is allowed
    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file format. Only PDF files are supported."}), 400
        
    if file:
        filename = secure_filename(file.filename)
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        try:
            # 5. Extract text from PDF
            resume_text = extract_text_from_pdf(filepath)
            
            # Double check if text extraction yielded results
            if not resume_text.strip():
                raise Exception("Failed to extract legible text from this PDF. Please verify it is not an image-only scan.")
            
            # 6. Analyze resume against JD
            analysis_result = analyze_resume(resume_text, job_description)
            
            # Clean up the uploaded file
            os.remove(filepath)
            
            return jsonify(analysis_result), 200
            
        except Exception as e:
            if os.path.exists(filepath):
                os.remove(filepath)
            return jsonify({"error": str(e)}), 500
            
    return jsonify({"error": "An unexpected error occurred during processing."}), 400

