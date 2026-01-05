<script>
    // CONFIGURATION FROM PYTHON
    const AI_URL = "{{ ai_url }}"; 
    const TRANSACTION_ID = "{{ transaction_id }}";
    const API_KEY = "vkyc_secure_key_2026"; // Must match your AI app.py

    let sessionId = null;
    let isRunning = false;
    
    // DOM ELEMENTS
    const video = document.getElementById('video');
    const captureCanvas = document.getElementById('capture-canvas');
    const overlayCanvas = document.getElementById('overlay-canvas');
    const captureCtx = captureCanvas.getContext('2d');
    const overlayCtx = overlayCanvas.getContext('2d');
    const msgBox = document.getElementById('message-box');
    const startBtn = document.getElementById('start-btn');

    // 1. INITIALIZE CAMERA ON LOAD
    window.onload = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
            video.srcObject = stream;
            msgBox.className = "alert alert-info mt-3";
            msgBox.innerText = "Camera Active. Align face and click Start.";
        } catch (err) {
            msgBox.className = "alert alert-danger mt-3";
            msgBox.innerText = "Error: Camera access denied. Please check permissions.";
            startBtn.disabled = true;
        }
    };

    // 2. START SESSION (Connects to AI Service)
    async function startKYC() {
        startBtn.disabled = true;
        startBtn.innerText = "Connecting...";
        
        try {
            // Call AI Service to create a session
            const res = await fetch(`${AI_URL}/api/start`, {
                method: 'POST',
                headers: { 'X-API-KEY': API_KEY }
            });
            const data = await res.json();
            
            if (data.session_id) {
                sessionId = data.session_id;
                isRunning = true;
                startBtn.style.display = 'none'; // Hide button once started
                processLoop();
            } else {
                alert("Server Error: " + data.message);
                startBtn.disabled = false;
                startBtn.innerText = "Try Again";
            }
        } catch (e) {
            console.error(e);
            alert("Could not connect to AI Service. Make sure port 5001 is running.");
            startBtn.disabled = false;
            startBtn.innerText = "Start Verification";
        }
    }

    // 3. THE LOOP (Captures Frame -> Sends to AI -> Updates UI)
    async function processLoop() {
        if (!isRunning) return;

        // Draw video frame to hidden canvas to get image data
        captureCtx.drawImage(video, 0, 0, 640, 480);
        const imageBase64 = captureCanvas.toDataURL('image/jpeg', 0.8);

        try {
            const res = await fetch(`${AI_URL}/api/process`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-API-KEY': API_KEY },
                body: JSON.stringify({ session_id: sessionId, image: imageBase64 })
            });
            const feedback = await res.json();

            // UI UPDATES
            msgBox.innerText = feedback.message;
            
            // Draw Green Box if AI provides coordinates
            overlayCtx.clearRect(0, 0, 640, 480);
            if (feedback.box) {
                const [x, y, w, h] = feedback.box;
                overlayCtx.strokeStyle = "#00ff00";
                overlayCtx.lineWidth = 4;
                overlayCtx.strokeRect(x, y, w, h);
            }

            // HANDLE STOP OR CONTINUE
            if (feedback.action === "stop") {
                finishKYC();
            } else {
                // Loop again in 200ms (~5 FPS)
                setTimeout(processLoop, 200);
            }

        } catch (e) {
            console.error("Frame processing error:", e);
            isRunning = false;
            msgBox.innerText = "Connection lost. Please refresh.";
            msgBox.className = "alert alert-danger mt-3";
        }
    }

    // 4. FINISH (Get Results -> Save to DB -> Redirect)
    async function finishKYC() {
        isRunning = false;
        msgBox.className = "alert alert-success mt-3";
        msgBox.innerText = "Verification Complete! Saving results...";

        try {
            // A. Get Data from AI Service
            const res = await fetch(`${AI_URL}/api/result?session_id=${sessionId}`, {
                headers: { 'X-API-KEY': API_KEY }
            });
            const aiData = await res.json();

            // B. Send Data to UI Server (app.py)
            const saveRes = await fetch('/complete-kyc', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transaction_id: TRANSACTION_ID,
                    ai_result: aiData
                })
            });
            
            const saveResponse = await saveRes.json();
            
            // C. Redirect to Results Page
            if (saveResponse.status === 'success') {
                window.location.href = saveResponse.redirect;
            }
        } catch(e) {
            alert("Error saving results. Check console.");
        }
    }
</script>