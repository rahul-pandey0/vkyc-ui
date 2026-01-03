// VKYC Platform JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    const tooltipList = tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Initialize popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    const popoverList = popoverTriggerList.map(function(popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });

    // Add fade-in animation to cards
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('fade-in');
    });
});

// Utility Functions
class VKYCUtils {
    
    // Format file size
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Format duration
    static formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    // Show notification
    static showNotification(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    // Validate video file
    static validateVideoFile(file) {
        const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/mkv', 'video/webm'];
        const maxSize = 100 * 1024 * 1024; // 100MB

        if (!allowedTypes.includes(file.type)) {
            return { valid: false, error: 'Invalid file type. Please select a video file.' };
        }

        if (file.size > maxSize) {
            return { valid: false, error: 'File size too large. Maximum size is 100MB.' };
        }

        return { valid: true };
    }

    // Create progress tracker
    static createProgressTracker(containerId, steps) {
        const container = document.getElementById(containerId);
        if (!container) return null;

        return {
            currentStep: 0,
            steps: steps,
            
            updateProgress(step, status = 'processing') {
                const stepElement = document.getElementById(`step-${step}`);
                if (stepElement) {
                    stepElement.className = `step ${status}`;
                    
                    const statusText = stepElement.querySelector('.status-text');
                    if (statusText) {
                        switch(status) {
                            case 'processing':
                                statusText.innerHTML = '<i class="fas fa-spinner fa-spin text-primary"></i> Processing...';
                                break;
                            case 'completed':
                                statusText.innerHTML = '<i class="fas fa-check text-success"></i> Complete';
                                break;
                            case 'failed':
                                statusText.innerHTML = '<i class="fas fa-times text-danger"></i> Failed';
                                break;
                        }
                    }
                }
            },

            nextStep() {
                if (this.currentStep < this.steps.length - 1) {
                    this.updateProgress(this.currentStep, 'completed');
                    this.currentStep++;
                    this.updateProgress(this.currentStep, 'processing');
                }
            },

            complete() {
                this.updateProgress(this.currentStep, 'completed');
            },

            fail(step = this.currentStep) {
                this.updateProgress(step, 'failed');
            }
        };
    }
}

// Video Upload Handler
class VideoUploadHandler {
    constructor(formId, inputId, dropAreaId) {
        this.form = document.getElementById(formId);
        this.input = document.getElementById(inputId);
        this.dropArea = document.getElementById(dropAreaId);
        
        this.init();
    }

    init() {
        if (this.input) {
            this.input.addEventListener('change', (e) => this.handleFileSelect(e));
        }

        if (this.dropArea) {
            this.setupDragAndDrop();
        }

        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            const validation = VKYCUtils.validateVideoFile(file);
            if (validation.valid) {
                this.displayFileInfo(file);
                this.enableSubmit();
            } else {
                VKYCUtils.showNotification(validation.error, 'danger');
                this.input.value = '';
            }
        }
    }

    setupDragAndDrop() {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.dropArea.addEventListener(eventName, this.preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            this.dropArea.addEventListener(eventName, () => this.highlight(), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.dropArea.addEventListener(eventName, () => this.unhighlight(), false);
        });

        this.dropArea.addEventListener('drop', (e) => this.handleDrop(e), false);
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    highlight() {
        this.dropArea.classList.add('dragover');
    }

    unhighlight() {
        this.dropArea.classList.remove('dragover');
    }

    handleDrop(e) {
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.input.files = files;
            this.handleFileSelect({ target: { files: files } });
        }
    }

    displayFileInfo(file) {
        const fileInfoDiv = document.getElementById('fileInfo');
        if (fileInfoDiv) {
            document.getElementById('fileName').textContent = file.name;
            document.getElementById('fileSize').textContent = VKYCUtils.formatFileSize(file.size);
            document.getElementById('fileType').textContent = file.type;
            fileInfoDiv.style.display = 'block';
        }
    }

    enableSubmit() {
        const submitBtn = document.getElementById('submitBtn');
        const consent = document.getElementById('consent');
        const terms = document.getElementById('terms');
        
        if (submitBtn && consent && terms) {
            submitBtn.disabled = !(this.input.files.length > 0 && consent.checked && terms.checked);
        }
    }

    handleSubmit(event) {
        const submitBtn = document.getElementById('submitBtn');
        const progressDiv = document.getElementById('uploadProgress');
        
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Uploading...';
        }
        
        if (progressDiv) {
            progressDiv.style.display = 'block';
            this.simulateProgress();
        }
    }

    simulateProgress() {
        const progressBar = document.querySelector('#uploadProgress .progress-bar');
        if (progressBar) {
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                }
                progressBar.style.width = progress + '%';
            }, 200);
        }
    }
}

// Processing Status Handler
class ProcessingStatusHandler {
    constructor(filename) {
        this.filename = filename;
        this.polling = false;
    }

    startPolling(interval = 2000) {
        if (this.polling) return;
        
        this.polling = true;
        this.pollInterval = setInterval(() => {
            this.checkStatus();
        }, interval);
    }

    stopPolling() {
        if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.polling = false;
        }
    }

    async checkStatus() {
        try {
            const response = await fetch(`/api/status/${this.filename}`);
            const data = await response.json();
            
            this.updateStatusDisplay(data);
            
            if (data.status === 'completed' || data.status === 'failed') {
                this.stopPolling();
            }
        } catch (error) {
            console.error('Error checking status:', error);
            VKYCUtils.showNotification('Error checking processing status', 'danger');
        }
    }

    updateStatusDisplay(data) {
        const statusMessage = document.getElementById('statusMessage');
        const progressBar = document.getElementById('progressBar');
        
        if (statusMessage) {
            statusMessage.textContent = data.message || 'Processing...';
        }
        
        if (progressBar && data.progress !== undefined) {
            progressBar.style.width = data.progress + '%';
        }
    }
}

// Results Display Handler
class ResultsDisplayHandler {
    constructor(filename) {
        this.filename = filename;
    }

    async loadResults() {
        try {
            const response = await fetch(`/process/${this.filename}`);
            const data = await response.json();
            
            this.displayResults(data);
        } catch (error) {
            console.error('Error loading results:', error);
            VKYCUtils.showNotification('Error loading verification results', 'danger');
        }
    }

    displayResults(data) {
        this.updateOverallStatus(data);
        this.updateCheckResults(data.checks || {});
        this.updateConfidenceScores(data.confidence_scores || {});
        this.updateMetadata(data);
    }

    updateOverallStatus(data) {
        const statusDiv = document.getElementById('overallStatus');
        if (!statusDiv) return;

        const passed = this.calculatePassRate(data.checks || {});
        const statusClass = passed >= 80 ? 'success' : passed >= 60 ? 'warning' : 'danger';
        const statusIcon = passed >= 80 ? 'check-circle' : passed >= 60 ? 'exclamation-triangle' : 'times-circle';
        const statusText = passed >= 80 ? 'Verification Successful' : passed >= 60 ? 'Requires Review' : 'Verification Failed';

        statusDiv.className = `alert alert-${statusClass} text-center`;
        statusDiv.innerHTML = `
            <i class="fas fa-${statusIcon} fa-3x mb-3"></i>
            <h4 class="mb-2">${statusText}</h4>
            <p class="mb-0">${data.summary || 'Processing complete'}</p>
        `;
    }

    updateCheckResults(checks) {
        Object.entries(checks).forEach(([check, passed]) => {
            const checkElement = document.querySelector(`[data-check="${check}"]`);
            if (checkElement) {
                const badge = checkElement.querySelector('.badge');
                if (badge) {
                    badge.className = `badge ${passed ? 'bg-success' : 'bg-danger'}`;
                    badge.innerHTML = passed ? '<i class="fas fa-check me-1"></i>Passed' : '<i class="fas fa-times me-1"></i>Failed';
                }
            }
        });
    }

    updateConfidenceScores(scores) {
        Object.entries(scores).forEach(([metric, score]) => {
            const progressBar = document.querySelector(`[data-metric="${metric}"] .progress-bar`);
            const scoreText = document.querySelector(`[data-metric="${metric}"] .score-text`);
            
            if (progressBar) {
                progressBar.style.width = score + '%';
                progressBar.className = `progress-bar ${this.getScoreClass(score)}`;
            }
            
            if (scoreText) {
                scoreText.textContent = Math.round(score) + '%';
            }
        });
    }

    updateMetadata(data) {
        const metadataElements = {
            processingTime: data.processing_time || 'N/A',
            analysisDate: new Date(data.processed_at || Date.now()).toLocaleString(),
            videoDuration: data.duration ? VKYCUtils.formatDuration(data.duration) : 'N/A'
        };

        Object.entries(metadataElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }

    calculatePassRate(checks) {
        const total = Object.keys(checks).length;
        const passed = Object.values(checks).filter(Boolean).length;
        return total > 0 ? (passed / total) * 100 : 0;
    }

    getScoreClass(score) {
        if (score >= 80) return 'bg-success';
        if (score >= 60) return 'bg-warning';
        return 'bg-danger';
    }
}

// Initialize handlers when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize upload handler if on upload page
    if (document.getElementById('uploadForm')) {
        new VideoUploadHandler('uploadForm', 'video', 'uploadArea');
    }

    // Initialize processing handler if on verify page
    const startProcessingBtn = document.getElementById('startProcessing');
    if (startProcessingBtn) {
        const filename = window.location.pathname.split('/').pop();
        const processingHandler = new ProcessingStatusHandler(filename);
        
        startProcessingBtn.addEventListener('click', () => {
            processingHandler.startPolling();
        });
    }

    // Initialize results handler if on results page
    if (document.getElementById('overallStatus')) {
        const filename = window.location.pathname.split('/').pop();
        const resultsHandler = new ResultsDisplayHandler(filename);
        resultsHandler.loadResults();
    }
});

// Export for global access
window.VKYCUtils = VKYCUtils;
window.VideoUploadHandler = VideoUploadHandler;
window.ProcessingStatusHandler = ProcessingStatusHandler;
window.ResultsDisplayHandler = ResultsDisplayHandler;