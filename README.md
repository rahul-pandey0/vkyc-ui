# VKYC UI - Video Know Your Customer Interface

A Flask-based web interface for Video Know Your Customer (VKYC) verification. This UI provides a complete workflow for video upload, processing status tracking, and results display - ready to integrate with your VKYC processing backend.

## Features

- **Modern Responsive UI** - Built with Bootstrap 5 and custom styling
- **Video Upload Interface** - Drag & drop support with file validation
- **Processing Status Tracking** - Real-time status updates during verification
- **Results Dashboard** - Detailed verification results with confidence scores
- **Mobile Friendly** - Fully responsive design for all devices

## Project Structure

```
VKYCUI/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── static/
│   ├── css/
│   │   └── style.css     # Custom styles
│   └── js/
│       └── main.js       # JavaScript functionality
├── templates/
│   ├── base.html         # Base template
│   ├── index.html        # Dashboard/homepage
│   ├── upload.html       # Video upload page
│   ├── verify.html       # Processing status page
│   └── results.html      # Results display page
└── uploads/              # Video file storage (created automatically)
```

## Quick Start

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Application**
   ```bash
   python app.py
   ```

3. **Open Browser**
   Navigate to `http://localhost:5000`

## Integration Points

### Video Processing Hook
Replace the placeholder function in `app.py`:

```python
def analyze_video_for_kyc(filepath):
    # Replace this with your VKYC processing logic
    # Return structured results as shown in the function
    pass
```

### API Endpoints for Integration

- `POST /upload` - Handle video file uploads
- `GET /process/<filename>` - Get processing status/results
- `GET /api/status/<filename>` - Check file processing status

### Expected Result Format

Your VKYC processing should return results in this format:

```python
{
    'filename': 'video.mp4',
    'processed_at': '2026-01-03T12:00:00',
    'checks': {
        'video_quality': True,
        'face_detected': True, 
        'liveness_detected': True,
        'document_present': True,
        'audio_quality': False
    },
    'confidence_scores': {
        'face_detection': 95.0,
        'liveness_check': 88.0,
        'document_verification': 92.0,
        'overall': 87.0
    },
    'summary': 'VKYC verification completed successfully'
}
```

## Customization

### Styling
- Edit `static/css/style.css` for custom branding
- Modify color variables in CSS `:root` section
- Update logos and icons in templates

### Workflow
- Add/remove verification steps in `verify.html`
- Customize result display in `results.html`
- Modify upload requirements in `upload.html`

### Configuration
- Update `app.py` configuration for production
- Modify file size limits and allowed formats
- Configure upload directory and security settings

## Production Deployment

1. **Set Environment Variables**
   ```bash
   export FLASK_ENV=production
   export SECRET_KEY=your-secure-secret-key
   ```

2. **Use Production WSGI Server**
   ```bash
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```

3. **Configure Reverse Proxy** (nginx example)
   ```nginx
   location / {
       proxy_pass http://localhost:5000;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
   }
   ```

## Security Considerations

- Implement proper file validation and sanitization
- Add authentication and authorization
- Use HTTPS in production
- Implement rate limiting for uploads
- Validate file types server-side
- Scan uploaded files for malware

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## License

This project is provided as-is for integration with your VKYC processing system.