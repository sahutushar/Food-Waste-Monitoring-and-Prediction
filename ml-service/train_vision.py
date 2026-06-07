"""
train_vision.py — Train MobileNetV2 food classifier on Food Classification dataset
Run: python ml-service/train_vision.py
"""
import os, json, warnings, sys
warnings.filterwarnings('ignore')
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

import numpy as np
import tensorflow as tf
tf.get_logger().setLevel('ERROR')

from keras.applications import MobileNetV2
from keras.layers import GlobalAveragePooling2D, Dense, Dropout, BatchNormalization
from keras.models import Model
from keras.optimizers import Adam
from keras.callbacks import EarlyStopping, ReduceLROnPlateau, ModelCheckpoint
from keras.preprocessing.image import ImageDataGenerator

BASE      = os.path.dirname(os.path.abspath(__file__))
DATA_DIR  = os.path.join(BASE, '..', 'Food Classification dataset')
OUT_DIR   = os.path.join(BASE, 'model')
os.makedirs(OUT_DIR, exist_ok=True)

IMG_SIZE  = 160        # MobileNetV2 works well at 160x160
BATCH     = 32
EPOCHS_FT = 10        # fine-tune head only
EPOCHS_UF = 5         # unfreeze top layers
SEED      = 42

# ── Waste level mapping ───────────────────────────────────────────────────────
# Based on typical food waste patterns per item type
WASTE_PROFILE = {
    'rice_based':   {'items': ['fried_rice','idli','masala_dosa'],          'level': 'High',   'pct': (25,45)},
    'curry':        {'items': ['chicken_curry','dal_makhani','kadai_paneer','chole_bhature','pav_bhaji'], 'level': 'High', 'pct': (20,40)},
    'bread_based':  {'items': ['butter_naan','chapati','kaathi_rolls'],      'level': 'Medium', 'pct': (10,25)},
    'snacks':       {'items': ['samosa','pakode','dhokla','momos','paani_puri','jalebi'], 'level': 'Medium', 'pct': (15,30)},
    'western_fast': {'items': ['pizza','burger','Fries','Hot Dog','Sandwich','Taco','Taquito','Crispy Chicken'], 'level': 'Medium', 'pct': (10,20)},
    'desserts':     {'items': ['cheesecake','ice_cream','kulfi','Donut','apple_pie'], 'level': 'Low', 'pct': (5,15)},
    'beverages':    {'items': ['chai'],                                      'level': 'Low',    'pct': (5,10)},
    'other':        {'items': ['omelette','sushi','Baked Potato'],           'level': 'Medium', 'pct': (10,20)},
}

def get_waste_profile(food_item: str) -> dict:
    item_lower = food_item.lower().replace(' ', '_')
    for profile, data in WASTE_PROFILE.items():
        for item in data['items']:
            if item.lower().replace(' ', '_') == item_lower:
                lo, hi = data['pct']
                return {
                    'wasteLevel': data['level'],
                    'wasteRange': f"{lo}-{hi}%",
                    'avgWastePct': (lo + hi) // 2,
                }
    return {'wasteLevel': 'Medium', 'wasteRange': '10-25%', 'avgWastePct': 17}

# ── 1. Data generators ────────────────────────────────────────────────────────
print("[1/5] Setting up data pipeline...")

train_gen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2,
    rotation_range=20,
    width_shift_range=0.15,
    height_shift_range=0.15,
    horizontal_flip=True,
    zoom_range=0.15,
    brightness_range=[0.8, 1.2],
    fill_mode='nearest',
)

val_gen = ImageDataGenerator(rescale=1./255, validation_split=0.2)

train_data = train_gen.flow_from_directory(
    DATA_DIR,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH,
    class_mode='categorical',
    subset='training',
    seed=SEED,
    shuffle=True,
)

val_data = val_gen.flow_from_directory(
    DATA_DIR,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH,
    class_mode='categorical',
    subset='validation',
    seed=SEED,
    shuffle=False,
)

NUM_CLASSES = train_data.num_classes
CLASS_NAMES = list(train_data.class_indices.keys())
print(f"   Classes: {NUM_CLASSES}  |  Train: {train_data.samples}  |  Val: {val_data.samples}")

# ── 2. Build model (MobileNetV2 + custom head) ────────────────────────────────
print("\n[2/5] Building MobileNetV2 model...")

base_model = MobileNetV2(
    input_shape=(IMG_SIZE, IMG_SIZE, 3),
    include_top=False,
    weights='imagenet',
)
base_model.trainable = False   # freeze base initially

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = BatchNormalization()(x)
x = Dense(256, activation='relu')(x)
x = Dropout(0.4)(x)
x = Dense(128, activation='relu')(x)
x = Dropout(0.3)(x)
outputs = Dense(NUM_CLASSES, activation='softmax')(x)

model = Model(inputs=base_model.input, outputs=outputs)
model.compile(
    optimizer=Adam(learning_rate=1e-3),
    loss='categorical_crossentropy',
    metrics=['accuracy', 'top_k_categorical_accuracy'],
)
print(f"   Total params: {model.count_params():,}")
print(f"   Trainable params (head only): {sum(v.numpy().size for v in model.trainable_variables):,}")

# ── 3. Phase 1 — Train head only ──────────────────────────────────────────────
print(f"\n[3/5] Phase 1: Training head ({EPOCHS_FT} epochs)...")

ckpt_path = os.path.join(OUT_DIR, 'vision_best.keras')
callbacks_p1 = [
    EarlyStopping(monitor='val_accuracy', patience=4, restore_best_weights=True, verbose=1),
    ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=2, verbose=1),
    ModelCheckpoint(ckpt_path, monitor='val_accuracy', save_best_only=True, verbose=0),
]

h1 = model.fit(
    train_data,
    validation_data=val_data,
    epochs=EPOCHS_FT,
    callbacks=callbacks_p1,
    verbose=1,
)

p1_acc = max(h1.history['val_accuracy'])
print(f"   Phase 1 best val accuracy: {p1_acc*100:.2f}%")

# ── 4. Phase 2 — Fine-tune top layers ────────────────────────────────────────
print(f"\n[4/5] Phase 2: Fine-tuning top layers ({EPOCHS_UF} epochs)...")

# Unfreeze top 30 layers of MobileNetV2
for layer in base_model.layers[-30:]:
    layer.trainable = True

model.compile(
    optimizer=Adam(learning_rate=1e-4),   # lower LR for fine-tuning
    loss='categorical_crossentropy',
    metrics=['accuracy', 'top_k_categorical_accuracy'],
)

callbacks_p2 = [
    EarlyStopping(monitor='val_accuracy', patience=3, restore_best_weights=True, verbose=1),
    ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=2, verbose=1),
    ModelCheckpoint(ckpt_path, monitor='val_accuracy', save_best_only=True, verbose=0),
]

h2 = model.fit(
    train_data,
    validation_data=val_data,
    epochs=EPOCHS_UF,
    callbacks=callbacks_p2,
    verbose=1,
)

p2_acc = max(h2.history['val_accuracy'])
final_acc = max(p1_acc, p2_acc)
print(f"   Phase 2 best val accuracy: {p2_acc*100:.2f}%")
print(f"   Overall best val accuracy: {final_acc*100:.2f}%")

# ── 5. Evaluate & save ────────────────────────────────────────────────────────
print("\n[5/5] Evaluating and saving...")

# Load best checkpoint
from keras.models import load_model as km
best_model = km(ckpt_path)

val_data.reset()
results = best_model.evaluate(val_data, verbose=0)
final_loss     = results[0]
final_acc_eval = results[1]
top5_acc       = results[2]

print(f"   Final val accuracy  : {final_acc_eval*100:.2f}%")
print(f"   Top-5 accuracy      : {top5_acc*100:.2f}%")
print(f"   Val loss            : {final_loss:.4f}")

# Save final model
final_path = os.path.join(OUT_DIR, 'vision_model.keras')
best_model.save(final_path)

# Build waste profile map for all classes
waste_map = {cls: get_waste_profile(cls) for cls in CLASS_NAMES}

# Save metadata
meta = {
    'model':        'MobileNetV2 + custom head',
    'img_size':     IMG_SIZE,
    'num_classes':  NUM_CLASSES,
    'class_names':  CLASS_NAMES,
    'val_accuracy': round(float(final_acc_eval), 4),
    'top5_accuracy':round(float(top5_acc), 4),
    'val_loss':     round(float(final_loss), 4),
    'waste_map':    waste_map,
}
with open(os.path.join(OUT_DIR, 'vision_metadata.json'), 'w') as f:
    json.dump(meta, f, indent=2)

print("\nSaved artifacts:")
for fname in ['vision_model.keras', 'vision_best.keras', 'vision_metadata.json']:
    p = os.path.join(OUT_DIR, fname)
    if os.path.exists(p):
        print(f"   {fname:<30} {os.path.getsize(p)/1024/1024:.1f} MB")

print(f"\nDone. Accuracy: {final_acc_eval*100:.2f}%  Top-5: {top5_acc*100:.2f}%")
print("Start ML service: uvicorn main:app --reload --port 8000")
