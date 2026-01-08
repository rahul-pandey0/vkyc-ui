# Use lightweight Python
FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Copy requirements (if you don't have one, we install manually below)
COPY requirements.txt .
# If you don't have requirements.txt, uncomment the next line:
# RUN pip install flask requests

RUN pip install -r requirements.txt

# Copy all files
COPY . .

# Expose Port 5000
EXPOSE 5000

# Run the app
CMD ["python", "app.py"]