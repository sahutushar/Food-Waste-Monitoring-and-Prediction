"""
train.py — Train LSTM demand + waste models on Food demand.csv
Run: python ml-service/train.py
"""
import os, json, warnings
warnings.filterwarnings('ignore')
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

import numpy as np
import pandas as pd
import joblib
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error

import tensorflow as tf
tf.get_logger().setLevel('ERROR')
from keras.models import Sequential
from keras.layers import LSTM, Dense, Dropout
from keras.callbacks import EarlyStopping

# ── Paths ────────────────────────────────────────────────────────────────────
BASE   = os.path.dirname(os.path.abspath(__file__))
CSV    = os.path.join(BASE, '..', 'Food demand.csv')
OUT    = os.path.join(BASE, 'model')
os.makedirs(OUT, exist_ok=True)

SEQ_LEN = 4

# ── 1. Load data ─────────────────────────────────────────────────────────────
print("[1/6] Loading dataset...")
df = pd.read_csv(CSV)
print(f"      Rows: {len(df):,}  Weeks: {df['week'].nunique()}  Meals: {df['meal_id'].nunique()}")

# ── 2. Weekly aggregation ─────────────────────────────────────────────────────
weekly = df.groupby('week').agg(
    total_orders        = ('num_orders',           'sum'),
    avg_checkout_price  = ('checkout_price',        'mean'),
    avg_base_price      = ('base_price',            'mean'),
    emailer_promotions  = ('emailer_for_promotion', 'sum'),
    homepage_features   = ('homepage_featured',     'sum'),
).reset_index().sort_values('week')

weekly['price_discount'] = weekly['avg_base_price'] - weekly['avg_checkout_price']
weekly['discount_pct']   = (weekly['price_discount'] / weekly['avg_base_price'].clip(lower=1)) * 100
weekly['orders_lag1']    = weekly['total_orders'].shift(1)
weekly['orders_lag2']    = weekly['total_orders'].shift(2)
weekly['orders_rolling3']= weekly['total_orders'].rolling(3).mean()
weekly = weekly.dropna().reset_index(drop=True)
print(f"   Weekly rows after feature engineering: {len(weekly)}")

# ── 3. Sequence builder ───────────────────────────────────────────────────────
def make_sequences(X, y, seq_len):
    Xs, ys = [], []
    for i in range(len(X) - seq_len):
        Xs.append(X[i:i+seq_len])
        ys.append(y[i+seq_len])
    return np.array(Xs), np.array(ys)

# ── 4. Demand model ───────────────────────────────────────────────────────────
print("\n[2/6] Training demand LSTM...")
FEATURES = [
    'total_orders','avg_checkout_price','avg_base_price',
    'emailer_promotions','homepage_features',
    'price_discount','discount_pct',
    'orders_lag1','orders_lag2','orders_rolling3'
]

scaler_X = MinMaxScaler()
scaler_y = MinMaxScaler()
X_sc = scaler_X.fit_transform(weekly[FEATURES].values)
y_sc = scaler_y.fit_transform(weekly[['total_orders']].values)

X_seq, y_seq = make_sequences(X_sc, y_sc, SEQ_LEN)
n = len(X_seq)
t1, t2 = int(n*0.70), int(n*0.85)
X_tr, y_tr = X_seq[:t1], y_seq[:t1]
X_va, y_va = X_seq[t1:t2], y_seq[t1:t2]
X_te, y_te = X_seq[t2:], y_seq[t2:]

tf.random.set_seed(42)
demand_model = Sequential([
    LSTM(64, return_sequences=True, input_shape=(SEQ_LEN, len(FEATURES))),
    Dropout(0.2),
    LSTM(32),
    Dropout(0.2),
    Dense(16, activation='relu'),
    Dense(1)
])
demand_model.compile(optimizer='adam', loss='mse', metrics=['mae'])

es = EarlyStopping(monitor='val_loss', patience=15, restore_best_weights=True, verbose=0)
history = demand_model.fit(
    X_tr, y_tr,
    validation_data=(X_va, y_va),
    epochs=200, batch_size=4,
    callbacks=[es], verbose=0
)
print(f"   Stopped at epoch {len(history.history['loss'])}")

y_pred = scaler_y.inverse_transform(demand_model.predict(X_te, verbose=0))
y_true = scaler_y.inverse_transform(y_te)
mae  = mean_absolute_error(y_true, y_pred)
rmse = np.sqrt(mean_squared_error(y_true, y_pred))
mape = float(np.mean(np.abs((y_true - y_pred) / np.clip(y_true, 1, None))) * 100)
print(f"   MAE={mae:.1f}  RMSE={rmse:.1f}  MAPE={mape:.2f}%")

# ── 5. Waste rate model ───────────────────────────────────────────────────────
print("\n[3/6] Training waste LSTM...")
np.random.seed(42)
weekly['waste_rate'] = np.clip(
    0.10 + 0.15 * (weekly['discount_pct'] / max(float(weekly['discount_pct'].max()), 1.0))
    + np.random.normal(0, 0.03, len(weekly)),
    0.05, 0.55
)

WASTE_FEAT = ['total_orders','avg_checkout_price','discount_pct','emailer_promotions']
w_scaler_X = MinMaxScaler()
w_scaler_y = MinMaxScaler()
Xw = w_scaler_X.fit_transform(weekly[WASTE_FEAT].values)
yw = w_scaler_y.fit_transform(weekly[['waste_rate']].values)

Xw_seq, yw_seq = make_sequences(Xw, yw, SEQ_LEN)
sp = int(len(Xw_seq) * 0.80)

waste_model = Sequential([
    LSTM(32, input_shape=(SEQ_LEN, len(WASTE_FEAT))),
    Dropout(0.2),
    Dense(1, activation='sigmoid')
])
waste_model.compile(optimizer='adam', loss='mse')
waste_model.fit(
    Xw_seq[:sp], yw_seq[:sp],
    validation_data=(Xw_seq[sp:], yw_seq[sp:]),
    epochs=100, batch_size=8,
    callbacks=[EarlyStopping(patience=10, restore_best_weights=True, verbose=0)],
    verbose=0
)
print("      Waste model trained.")

# ── 6. Save all artifacts ─────────────────────────────────────────────────────
print("\n[4/6] Saving artifacts...")
demand_model.save(os.path.join(OUT, 'lstm_model.keras'))
waste_model.save(os.path.join(OUT, 'waste_model.keras'))
joblib.dump(scaler_X,   os.path.join(OUT, 'scaler_X.pkl'))
joblib.dump(scaler_y,   os.path.join(OUT, 'scaler_y.pkl'))
joblib.dump(w_scaler_X, os.path.join(OUT, 'waste_scaler_X.pkl'))
joblib.dump(w_scaler_y, os.path.join(OUT, 'waste_scaler_y.pkl'))

meta = {
    'features':     FEATURES,
    'waste_features': WASTE_FEAT,
    'target':       'total_orders',
    'seq_len':      SEQ_LEN,
    'mae':          round(float(mae), 2),
    'rmse':         round(float(rmse), 2),
    'mape':         round(mape, 2),
    'weekly_stats': {
        'mean_orders': round(float(weekly['total_orders'].mean()), 1),
        'std_orders':  round(float(weekly['total_orders'].std()),  1),
        'min_orders':  round(float(weekly['total_orders'].min()),  1),
        'max_orders':  round(float(weekly['total_orders'].max()),  1),
    }
}
with open(os.path.join(OUT, 'metadata.json'), 'w') as f:
    json.dump(meta, f, indent=2)

print("\nAll artifacts saved:")
for fname in os.listdir(OUT):
    kb = os.path.getsize(os.path.join(OUT, fname)) / 1024
    print(f"   {fname:<35} {kb:>8.1f} KB")
print(f"\n📊 Model metrics:  MAE={mae:.1f}  RMSE={rmse:.1f}  MAPE={mape:.2f}%")
print("Ready — start the ML service with: uvicorn main:app --reload --port 8000")
