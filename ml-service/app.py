from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np

app = Flask(__name__)
CORS(app)

# Load rules — for /recommend route
with open('crop_rules.pkl', 'rb') as f:
    CROP_RULES = pickle.load(f)

with open('soil_map.pkl', 'rb') as f:
    soil_map = pickle.load(f)

# Load ML model — for /soil-advisor route
with open('crop_model.pkl', 'rb') as f:
    model = pickle.load(f)

with open('label_encoder.pkl', 'rb') as f:
    le = pickle.load(f)

# ── Score function for agronomic rules ──────────────────
def score_crop(crop, ph, N, P, K):
    rules = CROP_RULES[crop]
    score = 0

    ph_min, ph_max = rules['ph']
    if ph_min <= ph <= ph_max:
        score += 1
        center = (ph_min + ph_max) / 2
        score += 0.5 * (1 - abs(ph - center) / ((ph_max - ph_min) / 2))

    if rules['N'][0] <= N <= rules['N'][1]: score += 1
    if rules['P'][0] <= P <= rules['P'][1]: score += 1
    if rules['K'][0] <= K <= rules['K'][1]: score += 1

    return round((score / 4.5) * 100, 1)


# ── Route 1 — Dashboard PhAnalyzer (Agronomic rules) ────
@app.route('/recommend', methods=['POST'])
def recommend():
    try:
        data       = request.get_json()
        ph         = float(data.get('ph',          7.0))
        nitrogen   = float(data.get('nitrogen',    50))
        phosphorus = float(data.get('phosphorus',  30))
        potassium  = float(data.get('potassium',   150))

        results = []
        for crop in CROP_RULES:
            score          = score_crop(crop, ph, nitrogen, phosphorus, potassium)
            ph_min, ph_max = CROP_RULES[crop]['ph']
            ph_suitable    = ph_min <= ph <= ph_max

            results.append({
                'crop':        crop,
                'confidence':  score,
                'ph_suitable': ph_suitable,
                'ph_note':     f'Suitable for pH {ph}' if ph_suitable
                               else f'Not ideal for pH {ph}',
            })

        results.sort(key=lambda x: -x['confidence'])

        return jsonify({
            'success':         True,
            'recommendations': results[:4]
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ── Route 2 — Soil Advisor page (Random Forest ML) ──────
@app.route('/soil-advisor', methods=['POST'])
def soil_advisor():
    try:
        data        = request.get_json()
        soil_type   = data.get('soilType',     'Loamy')
        temperature = float(data.get('temperature', 28.0))
        humidity    = float(data.get('humidity',    55.0))
        moisture    = float(data.get('moisture',    45.0))

        soil_encoded = soil_map.get(soil_type, 1)

        nitrogen   = 25.0
        potassium  = 5.0
        phosphorus = 18.0

        input_data = np.array([[
            nitrogen, potassium, phosphorus,
            temperature, humidity, moisture,
            soil_encoded
        ]])

        probabilities = model.predict_proba(input_data)[0]
        top_indices   = np.argsort(probabilities)[::-1][:4]

        recommendations = []
        for idx in top_indices:
            crop_name  = le.classes_[idx]
            confidence = round(float(probabilities[idx]) * 100, 1)
            recommendations.append({
                'crop':       crop_name,
                'confidence': confidence,
                'soil_note':  f'Recommended for {soil_type} soil',
            })

        return jsonify({
            'success':         True,
            'recommendations': recommendations
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ── Health check ─────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': '✅ ML service running'})


# ── Run server ───────────────────────────────────────────
if __name__ == '__main__':
    app.run(port=8000, debug=True)