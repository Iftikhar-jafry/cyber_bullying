from flask import Flask, render_template
from flask_cors import CORS
from routes.predict import predict_bp
import os

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all domains

# Register routes
app.register_blueprint(predict_bp)

# Serve the home page (web app)
@app.route('/')
def home():
    return render_template('cyberbullying.html')

if __name__ == '__main__':
    PORT = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=PORT, debug=True)
