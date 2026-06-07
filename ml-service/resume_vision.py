"""
resume_vision.py — Resume CV training from vision_best.keras checkpoint
Run: python ml-service/resume_vision.py
"""
import os, json, warnings
warnings.filterwarnings('ignore')
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

import numpy as np
import tensorflow as tf
tf.get_logger().setLevel('ERROR')

from keras.models import load_model
from keras.optimizers import Adam
from keras.callbacks import EarlyStopping, ReduceLROnPlateau, ModelCheckpoint
from keras.preprocessing.image import ImageDataGenerator

BASE     = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE, '..', 'Food Classification dataset')
OUT_DIR  = os.path.join(BASE, 'model')
CKPT     = os.path.join(OUT_DIR, 'vision_best.keras')

IMG_SIZE = 160
BATCH    = 32
SEED     = 42

WASTE_PROFILE = {
    'fried_rice':     ('High',   30, 45),
    'idli':           ('High',   25, 40),
    'masala_dosa':    ('High',   25, 40),
    'chicken_curry':  ('High',   20, 40),
    'dal_makhani':    ('High',   20, 38),
    'kadai_paneer':   ('High',   20, 35),
    'chole_bhature':  ('High',   22, 38),
    'pav_bhaji':      ('High',   20, 35),
    'butter_naan':    ('Medium', 10, 25),
    'chapati':        ('Medium', 10, 22),
    'kaathi_rolls':   ('Medium', 12, 25),
    'samosa':         ('Medium', 15, 28),
    'pakode':         ('Medium', 15, 30),
    'dhokla':         ('Medium', 12, 25),
    'momos':          ('Medium', 15, 28),
    'paani_puri':     ('Medium', 18, 32),
    'jalebi':         ('Medium', 15, 28),
    'pizza':          ('Medium', 10, 22),
    'burger':         ('Medium', 10, 20),
    'Fries':          ('Medium', 12, 22),
    'Hot Dog':        ('Medium', 10, 20),
    'Sandwich':       ('Medium', 8,  18),
    'Taco':           ('Medium', 10, 20),
    'Taquito':        ('Medium', 10, 20),
    'Crispy Chicken': ('Medium', 12, 22),
    'Baked Potato':   ('Medium', 10, 20),
    'cheesecake':     ('Low',    5,  15),
    'ice_cream':      ('Low',    5,  12),
    'kulfi':          ('Low',    5,  12),
    'Donut':          ('Low',    5,  15),
    'apple_pie':      ('Low',    5,  15),
    'chai':           ('Low',    5,  10),
    'omelette':       ('Medium', 10, 20),
    'sushi':          ('Low',    8,  18),
}

RECOMMENDATIONS = {
    'High':   'High waste risk. Prepare in smaller batches and monitor closely. Consider reducing prep by 25-35%.',
    'Medium': 'Moderate waste risk. Track daily consumption and adjust prep quantities by 10-20%.',
    'Low':    'Low waste risk. Current preparation levels are acceptable. Maintain and monitor.',
}

def get_waste_info(class_name: str) -> dict:
    data = WASTE_PROFILE.get(class_name, ('Medium', 10, 25))
    level, lo, hi = data
    return {
        'wasteLevel':   level,
        'wasteRange':   f'{lo}-{hi}%',
        'avgWastePct':  (lo + hi) // 2,
        'recommendation': RECOMMENDATIONS[level],
    }

# ── Data ──────────────────────────────────────────────────────────────────────
print("[1/4] Setting up data pipeline...")

val_gen = ImageDataGenerator(rescale=1./255, validation_split=0.2)
train_gen = ImageDataGenerator(
    rescale=1./255, validation_split=0.2,
    rotation_range=20, width_shift_range=0.15,
    height_shift_range=0.15, horizontal_flip=True,
    zoom_range=0.15, brightness_range=[0.8, 1.2],
)

train_data = train_gen.flow_from_directory(
    DATA_DIR, target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH, class_mode='categorical',
    subset='training', seed=SEED, shuffle=True,
)
val_data = val_gen.flow_from_directory(
    DATA_DIR, target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH, class_mode='categorical',
    subset='validation', seed=SEED, shuffle=False,
)

CLASS_NAMES = list(train_data.class_indices.keys())
NUM_CLASSES = len(CLASS_NAMES)
print(f"   Classes: {NUM_CLASSES}  Train: {train_data.samples}  Val: {val_data.samples}")

# ── Load checkpoint ───────────────────────────────────────────────────────────
print(f"\n[2/4] Loading checkpoint: {CKPT}")
model = load_model(CKPT)

# Quick eval of checkpoint
val_data.reset()
r0 = model.evaluate(val_data, verbose=0)
print(f"   Checkpoint accuracy: {r0[1]*100:.2f}%  Top-5: {r0[2]*100:.2f}%")

# ── Fine-tune top 30 layers ───────────────────────────────────────────────────
print("\n[3/4] Fine-tuning top 30 layers (5 epochs max)...")

# Unfreeze top 30 layers of MobileNetV2 (find it by name)
for layer in model.layers:
    if 'mobilenetv2' in layer.name.lower():
        for sub in layer.layers[-30:]:
            sub.trainable = True
        break

model.compile(
    optimizer=Adam(learning_rate=5e-5),
    loss='categorical_crossentropy',
    metrics=['accuracy', 'top_k_categorical_accuracy'],
)

final_ckpt = os.path.join(OUT_DIR, 'vision_model.keras')
callbacks = [
    EarlyStopping(monitor='val_accuracy', patience=3, restore_best_weights=True, verbose=1),
    ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=2, min_lr=1e-6, verbose=1),
    ModelCheckpoint(final_ckpt, monitor='val_accuracy', save_best_only=True, verbose=1),
]

history = model.fit(
    train_data,
    validation_data=val_data,
    epochs=5,
    callbacks=callbacks,
    verbose=1,
)

# ── Evaluate & save metadata ──────────────────────────────────────────────────
print("\n[4/4] Evaluating best model and saving metadata...")

best = load_model(final_ckpt)
val_data.reset()
results = best.evaluate(val_data, verbose=0)
val_loss = results[0]
val_acc  = results[1]
top5_acc = results[2]

print(f"   Final val accuracy : {val_acc*100:.2f}%")
print(f"   Top-5 accuracy     : {top5_acc*100:.2f}%")
print(f"   Val loss           : {val_loss:.4f}")

# Build waste map for all classes
waste_map = {cls: get_waste_info(cls) for cls in CLASS_NAMES}

meta = {
    'model':         'MobileNetV2 transfer learning',
    'img_size':      IMG_SIZE,
    'num_classes':   NUM_CLASSES,
    'class_names':   CLASS_NAMES,
    'val_accuracy':  round(float(val_acc),  4),
    'top5_accuracy': round(float(top5_acc), 4),
    'val_loss':      round(float(val_loss), 4),
    'waste_map':     waste_map,
}
with open(os.path.join(OUT_DIR, 'vision_metadata.json'), 'w') as f:
    json.dump(meta, f, indent=2)

print("\nSaved artifacts:")
for fname in os.listdir(OUT_DIR):
    kb = os.path.getsize(os.path.join(OUT_DIR, fname)) / 1024
    print(f"   {fname:<35} {kb:>8.1f} KB")

print(f"\nDone. Accuracy={val_acc*100:.2f}%  Top-5={top5_acc*100:.2f}%")
