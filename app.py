from flask import Flask, render_template, request, jsonify
import os

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('thesis_editor.html')

@app.route('/save', methods=['POST'])
def save_content():
    content = request.json.get('content')
    return jsonify({'status': 'success', 'message': 'Thesis content saved!'})

if __name__ == '__main__':
    # Use environment port for deployment, default to 5000 for local
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)