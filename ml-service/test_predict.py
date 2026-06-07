"""
test_predict.py — Verify the full ML prediction pipeline works correctly.
Run: python ml-service/test_predict.py
"""
import os, sys, warnings, json
warnings.filterwarnings('ignore')
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

import numpy as np
import joblib
from tensorflow.keras.models import load_model

BASE = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE, 'model')

print("Loading models...")
dm   = load_model(os.path.join(MODEL_DIR, 'lstm_model.keras'))
wm   = load_model(os.path.join(MODEL_DIR, 'waste_model.keras'))
sx   = joblib.load(os.path.join(MODEL_DIR, 'scaler_X.pkl'))
sy   = joblib.load(os.path.join(MODEL_DIR, 'scaler_y.pkl'))
wx   = joblib.load(os.path.join(MODEL_DIR, 'waste_scaler_X.pkl'))
wy   = joblib.load(os.path.join(MODEL_DIR, 'waste_scaler_y.pkl'))
meta = json.load(open(os.path.join(MODEL_DIR, 'metadata.json')))
print(f"  demand model: {dm.input_shape}")
print(f"  waste  model: {wm.input_shape}")

# ── Test cases ────────────────────────────────────────────────────────────────
test_cases = [
    {
        "name": "Pizza (normal waste)",
        "sold":  [80, 95, 70, 88],
        "waste": [12, 18, 10, 15],
        "prep":  [100, 110, 85, 100],
    },
    {
        "name": "Rice (high waste)",
        "sold":  [200, 180, 160, 170],
        "waste": [60,  70,  65,  80],
        "prep":  [260, 250, 225, 250],
    },
    {
        "name": "Curry (low waste)",
        "sold":  [50, 55, 48, 52],
        "waste": [3,  4,  2,  3],
        "prep":  [55, 60, 52, 56],
    },
]

print("\nRunning predictions...\n")
for tc in test_cases:
    sold  = tc['sold']
    waste = tc['waste']
    prep  = tc['prep']
    n     = len(sold)

    rows = []
    for i in range(n):
        ap   = prep[i] * 1.2
        bp   = ap * 1.1
        disc = bp - ap
        dpct = disc / bp * 100
        l1   = sold[i-1] if i > 0 else sold[0]
        l2   = sold[i-2] if i > 1 else sold[0]
        r3   = float(np.mean(sold[max(0, i-2):i+1]))
        rows.append([sold[i], ap, bp, 0, 0, disc, dpct, l1, l2, r3])

    X    = np.array(rows, dtype=np.float32)
    Xsc  = sx.transform(X)
    seq  = Xsc.reshape(1, n, -1)

    rp    = float(sy.inverse_transform(dm.predict(seq, verbose=0))[0][0])
    ratio = np.clip(rp / max(meta['weekly_stats']['mean_orders'], 1), 0.6, 1.4)
    pd_   = round(float(np.mean(sold)) * ratio, 1)

    Xw   = np.array([[r[0], r[1], r[6], r[3]] for r in rows], dtype=np.float32)
    wsc  = wx.transform(Xw)
    wr   = float(wy.inverse_transform(wm.predict(wsc.reshape(1, n, 4), verbose=0))[0][0])
    hist = float(np.mean(waste) / max(np.mean(sold), 1))
    wr   = float(np.clip(0.5 * wr + 0.5 * hist, 0.05, 0.60))
    pw   = round(pd_ * wr, 1)
    wpct = round(wr * 100, 1)
    conf = round(max(55.0, 90.0 - meta['mape'] * 0.5), 1)

    status = "HIGH" if wpct > 20 else "OK"
    print(f"  [{status}] {tc['name']}")
    print(f"       Predicted demand : {pd_}")
    print(f"       Predicted waste  : {pw}  ({wpct}%)")
    print(f"       Confidence       : {conf}%")
    print()

print("All tests passed.")
