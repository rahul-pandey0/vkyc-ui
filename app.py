from flask import Flask, render_template, request, jsonify, redirect, url_for, flash, session
import os
from werkzeug.utils import secure_filename
from datetime import datetime
import json

app = Flask(__name__)
app.config['SECRET_KEY'] = 'vkyc-secret-key-change-in-production'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB max file size

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def index():
    """Main dashboard for VKYC application"""
    return render_template('index.html')

@app.route('/customer')
def customer_form():
    """Customer information form page"""
    return render_template('customer.html')

@app.route('/customer', methods=['POST'])
def submit_customer():
    """Handle customer form submission"""
    customer_data = {
        'first_name': request.form.get('first_name'),
        'last_name': request.form.get('last_name'),
        'email': request.form.get('email'),
        'phone': request.form.get('phone'),
        'date_of_birth': request.form.get('date_of_birth'),
        'nationality': request.form.get('nationality'),
        'id_type': request.form.get('id_type'),
        'id_number': request.form.get('id_number'),
        'address': request.form.get('address'),
        'city': request.form.get('city'),
        'postal_code': request.form.get('postal_code'),
        'country': request.form.get('country'),
        'purpose': request.form.get('purpose'),
        'submission_time': datetime.now().isoformat()
    }
    
    # Save customer data to session or database
    session_id = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    customer_file = os.path.join(app.config['UPLOAD_FOLDER'], f'customer_{session_id}.json')
    with open(customer_file, 'w') as f:
        json.dump(customer_data, f, indent=2)
    
    flash('Customer information saved successfully!')
    return redirect(url_for('upload_page', session_id=session_id))

@app.route('/upload')
def upload_page():
    """Video upload page"""
    session_id = request.args.get('session_id', '')
    return render_template('upload.html', session_id=session_id)

@app.route('/upload', methods=['POST'])
def upload_video():
    """Handle video upload and basic validation"""
    if 'video' not in request.files:
        flash('No video file selected')
        return redirect(request.url)
    
    file = request.files['video']
    session_id = request.form.get('session_id', '')
    
    if file.filename == '':
        flash('No file selected')
        return redirect(request.url)
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Store basic file info (your processing logic will go here)
        video_info = {
            'filename': filename,
            'filepath': filepath,
            'file_size': os.path.getsize(filepath),
            'upload_time': datetime.now().isoformat(),
            'status': 'uploaded',
            'session_id': session_id
        }
        
        # Load customer data if session exists
        if session_id:
            customer_file = os.path.join(app.config['UPLOAD_FOLDER'], f'customer_{session_id}.json')
            if os.path.exists(customer_file):
                with open(customer_file, 'r') as f:
                    customer_data = json.load(f)
                    video_info['customer_data'] = customer_data
        
        # Save metadata for later use
        metadata_file = filepath + '.meta.json'
        with open(metadata_file, 'w') as f:
            json.dump(video_info, f)
        
        flash('Video uploaded successfully!')
        return redirect(url_for('verify_video', filename=filename))
    
    flash('Invalid file type. Please upload a video file.')
    return redirect(request.url)

@app.route('/verify/<filename>')
def verify_video(filename):
    """Video verification and processing page"""
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    if not os.path.exists(filepath):
        flash('Video file not found')
        return redirect(url_for('upload_page'))
    
    return render_template('verify.html', filename=filename)

@app.route('/process/<filename>')
def process_video(filename):
    """Placeholder for video processing - integrate your VKYC logic here"""
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    if not os.path.exists(filepath):
        return jsonify({'error': 'Video file not found'}), 404
    
    # Load metadata
    metadata_file = filepath + '.meta.json'
    video_info = {}
    if os.path.exists(metadata_file):
        with open(metadata_file, 'r') as f:
            video_info = json.load(f)
    
    # Mock results - replace this with your actual VKYC processing
    results = {
        'filename': filename,
        'processed_at': datetime.now().isoformat(),
        'status': 'processing',
        'progress': 0,
        'message': 'Processing started. Integrate your VKYC logic here.',
        'file_info': video_info
    }
    
    return jsonify(results)

@app.route('/results/<filename>')
def results_page(filename):
    """Display VKYC verification results"""
    return render_template('results.html', filename=filename)
    """
    PLACEHOLDER FUNCTION - Replace with your VKYC processing logic
    
    This function should:
    1. Analyze the video file at filepath
    2. Perform face detection, liveness check, document verification
    3. Return structured results as shown below
    
    Expected return format:
    """
    results = {
        'filename': os.path.basename(filepath),
        'processed_at': datetime.now().isoformat(),
        'checks': {
            'video_quality': False,
            'face_detected': False, 
            'liveness_detected': False,
            'document_present': False,
            'audio_quality': False
        },
        'confidence_scores': {
            'face_detection': 0.0,
            'liveness_check': 0.0,
            'document_verification': 0.0,
            'overall': 0.0
        },
        'extracted_data': {
            'detected_faces': [],
            'document_data': {},
            'audio_transcript': ""
        },
        'summary': 'VKYC processing placeholder - implement your logic here'
    }
    
    return results

@app.route('/api/status/<filename>')
def get_status(filename):
    """Get processing status of a video file"""
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    if not os.path.exists(filepath):
        return jsonify({'error': 'File not found'}), 404
    
    return jsonify({
        'status': 'ready',
        'filename': filename,
        'file_size': os.path.getsize(filepath)
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)