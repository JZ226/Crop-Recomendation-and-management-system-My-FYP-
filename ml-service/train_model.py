import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import pickle
import numpy as np

print("🔄 Building crop recommendation system...")

# Since our dataset has overlapping features,
# we build a rule-based system using pH + N + P + K ranges
# This is more accurate for agriculture than ML on this dataset

CROP_RULES = {
    'Wheat':       {'ph': (6.0, 7.5), 'N': (60, 120), 'P': (20, 60),  'K': (150, 250)},
    'Maize':       {'ph': (5.5, 7.0), 'N': (70, 140), 'P': (30, 70),  'K': (150, 250)},
    'Rice':        {'ph': (5.0, 6.5), 'N': (80, 150), 'P': (20, 50),  'K': (100, 200)},
    'Cotton':      {'ph': (6.0, 8.0), 'N': (50, 120), 'P': (20, 50),  'K': (100, 200)},
    'Sugarcane':   {'ph': (6.0, 7.5), 'N': (100,200), 'P': (30, 80),  'K': (150, 300)},
    'Paddy':       {'ph': (5.0, 6.5), 'N': (80, 150), 'P': (20, 50),  'K': (100, 200)},
    'Barley':      {'ph': (6.0, 7.5), 'N': (50, 100), 'P': (20, 50),  'K': (100, 200)},
    'Millets':     {'ph': (5.5, 7.5), 'N': (40, 100), 'P': (15, 45),  'K': (100, 200)},
    'Pulses':      {'ph': (6.0, 7.5), 'N': (20, 60),  'P': (30, 70),  'K': (100, 200)},
    'Ground Nuts': {'ph': (5.5, 7.0), 'N': (20, 60),  'P': (40, 80),  'K': (100, 200)},
    'Oil seeds':   {'ph': (6.0, 7.5), 'N': (40, 100), 'P': (20, 60),  'K': (100, 200)},
    'Tobacco':     {'ph': (5.5, 7.5), 'N': (40, 100), 'P': (20, 60),  'K': (100, 200)},
}

def score_crop(crop, ph, N, P, K):
    rules  = CROP_RULES[crop]
    score  = 0
    total  = 4

    # pH score
    ph_min, ph_max = rules['ph']
    if ph_min <= ph <= ph_max:
        score += 1
        # bonus for being in center of range
        center = (ph_min + ph_max) / 2
        score += 0.5 * (1 - abs(ph - center) / ((ph_max - ph_min) / 2))

    # N score
    n_min, n_max = rules['N']
    if n_min <= N <= n_max:
        score += 1

    # P score
    p_min, p_max = rules['P']
    if p_min <= P <= p_max:
        score += 1

    # K score
    k_min, k_max = rules['K']
    if k_min <= K <= k_max:
        score += 1

    return round((score / (total + 0.5)) * 100, 1)

# Save crop rules
with open('crop_rules.pkl', 'wb') as f:
    pickle.dump(CROP_RULES, f)

soil_map = {'Sandy': 0, 'Loamy': 1, 'Black': 2, 'Red': 3, 'Clayey': 4}
with open('soil_map.pkl', 'wb') as f:
    pickle.dump(soil_map, f)

# Test it
print("\n🧪 Testing with pH=6.8, N=90, P=42, K=205:")
results = []
for crop in CROP_RULES:
    s = score_crop(crop, 6.8, 90, 42, 205)
    results.append((crop, s))

results.sort(key=lambda x: -x[1])
for crop, score in results:
    print(f"   {crop}: {score}%")

print("\n🧪 Testing with pH=5.5, N=40, P=20, K=150:")
results2 = []
for crop in CROP_RULES:
    s = score_crop(crop, 5.5, 40, 20, 150)
    results2.append((crop, s))
results2.sort(key=lambda x: -x[1])
for crop, score in results2:
    print(f"   {crop}: {score}%")

print("\n✅ crop_rules.pkl saved!")
print("✅ soil_map.pkl saved!")
print("🎉 Rule-based system ready!")