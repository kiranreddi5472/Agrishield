import os
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
import joblib
import random

# Create directory if it doesn't exist
os.makedirs('ml_models/saved_models', exist_ok=True)

print("Generating Realistic Synthetic Agricultural Data...")

# 1. Crop Recommendation (Classification)
crops = [
    {'name': 'rice', 'N': (60, 90), 'P': (35, 60), 'K': (35, 45), 'temp': (20, 27), 'hum': (80, 85), 'ph': (5.5, 7.5), 'rain': (200, 300)},
    {'name': 'wheat', 'N': (40, 60), 'P': (40, 60), 'K': (20, 30), 'temp': (15, 25), 'hum': (50, 65), 'ph': (6.0, 7.5), 'rain': (50, 100)},
    {'name': 'cotton', 'N': (30, 50), 'P': (30, 45), 'K': (35, 45), 'temp': (22, 32), 'hum': (70, 85), 'ph': (5.5, 7.5), 'rain': (60, 110)},
    {'name': 'maize', 'N': (60, 100), 'P': (35, 60), 'K': (15, 25), 'temp': (18, 27), 'hum': (55, 75), 'ph': (5.5, 7.5), 'rain': (60, 100)},
    {'name': 'sugarcane', 'N': (90, 120), 'P': (40, 60), 'K': (40, 50), 'temp': (25, 35), 'hum': (70, 90), 'ph': (6.5, 7.5), 'rain': (150, 250)},
]

X_crop, y_crop = [], []
for crop in crops:
    for _ in range(200):
        X_crop.append([
            random.uniform(*crop['N']), random.uniform(*crop['P']), random.uniform(*crop['K']),
            random.uniform(*crop['temp']), random.uniform(*crop['hum']), random.uniform(*crop['ph']), random.uniform(*crop['rain']),
        ])
        y_crop.append(crop['name'])

print("Training Crop Recommendation Model...")
crop_model = RandomForestClassifier(n_estimators=50, random_state=42)
crop_model.fit(X_crop, y_crop)
joblib.dump(crop_model, 'ml_models/saved_models/crop_recommendation.pkl')

print("Training Yield Prediction Model...")
X_yield, y_yield = [], []
for _ in range(1000):
    area, soil, rain = random.uniform(1.0, 50.0), random.choice([0, 1, 2]), random.uniform(50, 300)
    base_yield = area * random.uniform(2.0, 4.0)
    if soil == 0: base_yield *= 1.2
    if soil == 1: base_yield *= 0.8
    if 100 <= rain <= 200: base_yield *= 1.1
    else: base_yield *= 0.9
    X_yield.append([area, soil, rain])
    y_yield.append(base_yield)

yield_model = RandomForestRegressor(n_estimators=50, random_state=42)
yield_model.fit(X_yield, y_yield)
joblib.dump(yield_model, 'ml_models/saved_models/yield_prediction.pkl')

print("Training Crop Price Prediction Model...")
X_price, y_price = [], []
for _ in range(1000):
    crop, market, month = random.choice([0, 1, 2, 3, 4]), random.choice([0, 1, 2]), random.randint(1, 12)
    base_price = 1000 + (crop * 500)
    if 6 <= month <= 9: base_price *= 0.9
    if 10 <= month <= 12: base_price *= 1.1
    base_price += market * 100 + random.uniform(-100, 100)
    X_price.append([crop, market, month])
    y_price.append(base_price)

price_model = RandomForestRegressor(n_estimators=50, random_state=42)
price_model.fit(X_price, y_price)
joblib.dump(price_model, 'ml_models/saved_models/price_prediction.pkl')

print("Training Fertilizer Recommendation Model...")
X_fert, y_fert = [], []
for _ in range(1000):
    N, P, K, crop = random.uniform(0, 100), random.uniform(0, 100), random.uniform(0, 100), random.choice([0, 1, 2, 3, 4])
    if N < 20: fert = "Urea"
    elif P < 20: fert = "DAP"
    elif K < 20: fert = "MOP"
    elif N > 40 and P > 40 and K > 40: fert = "10-26-26"
    elif N > 30 and P > 30 and K < 20: fert = "20-20-0-13"
    else: fert = "SSP"
    X_fert.append([N, P, K, crop])
    y_fert.append(fert)

fert_model = RandomForestClassifier(n_estimators=50, random_state=42)
fert_model.fit(X_fert, y_fert)
joblib.dump(fert_model, 'ml_models/saved_models/fertilizer_recommendation.pkl')

print("Training Disease Detection Model...")
X_disease, y_disease = [], []
for _ in range(1000):
    disease = random.choice([0, 1, 2, 3])
    if disease == 0: r, g, b = random.uniform(20, 50), random.uniform(100, 150), random.uniform(20, 50)
    elif disease == 1: r, g, b = random.uniform(60, 90), random.uniform(80, 110), random.uniform(30, 60)
    elif disease == 2: r, g, b = random.uniform(100, 140), random.uniform(100, 130), random.uniform(40, 70)
    else: r, g, b = random.uniform(120, 160), random.uniform(140, 180), random.uniform(80, 110)
    X_disease.append([r, g, b])
    y_disease.append(disease)

disease_model = RandomForestClassifier(n_estimators=50, random_state=42)
disease_model.fit(X_disease, y_disease)
joblib.dump(disease_model, 'ml_models/saved_models/disease_detection.pkl')

print("All ML models successfully trained using generated realistic datasets!")
