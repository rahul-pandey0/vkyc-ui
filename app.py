from flask import Flask, render_template, request, jsonify, redirect, url_for, flash
import os
import json
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'vkyc-secret-key-change-in-production'
app.config['UPLOAD_FOLDER'] = 'uploads'

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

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
    """
    Handle customer form submission.
    This functionality is UNCHANGED from your original version.
    """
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
    
    # Generate Session ID (Same as before)
    session_id = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    
    # Save customer data to JSON (Same as before)
    customer_file = os.path.join(app.config['UPLOAD_FOLDER'], f'customer_{session_id}.json')
    with open(customer_file, 'w') as f:
        # We initialize status as PENDING
        json.dump({"customer_info": customer_data, "status": "PENDING"}, f, indent=2)
    
    flash('Customer information saved successfully!')
    
    # --- CHANGE START ---
    #  we redirect to the Live Camera page
    return redirect(url_for('live_kyc_page', session_id=session_id))
    # --- CHANGE END ---

@app.route('/live-kyc')
def live_kyc_page():
    """
    NEW: Renders the Live KYC camera interface.
    Replaces the old '/upload' route.
    """
    session_id = request.args.get('session_id')
    if not session_id:
        return redirect(url_for('index'))
        
    # We pass the session_id and the AI Service URL to the template
    return render_template('live_kyc.html', session_id=session_id)

@app.route('/complete-kyc', methods=['POST'])
def complete_kyc():
    """
    NEW: Receives final data from the browser after AI processing is done.
    Updates the existing customer JSON file with the verification results.
    """
    data = request.json
    session_id = data.get('session_id')
    ai_result = data.get('ai_result')
    
    if not session_id or not ai_result:
        return jsonify({'status': 'error', 'message': 'Missing data'}), 400

    file_path = os.path.join(app.config['UPLOAD_FOLDER'], f'customer_{session_id}.json')
    
    if os.path.exists(file_path):
        with open(file_path, 'r+') as f:
            try:
                existing_data = json.load(f)
            except: 
                existing_data = {}
            
            # Merge the AI results with the Customer Info
            existing_data['verification_result'] = ai_result
            existing_data['status'] = 'COMPLETED'
            
            # Rewrite the file
            f.seek(0)
            json.dump(existing_data, f, indent=2)
            f.truncate()
            
    return jsonify({'status': 'success', 'redirect': url_for('results_page', filename=session_id)})

@app.route('/results/<filename>')
def results_page(filename):
    """
    Display VKYC verification results.
    Loads the JSON file so we can actually show the data in the template.
    """
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], f'customer_{filename}.json')
    data = {}
    
    if os.path.exists(file_path):
        with open(file_path, 'r') as f:
            data = json.load(f)
            
    return render_template('results.html', filename=filename, data=data)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)