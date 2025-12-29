"""
ML Inference Service for InstaGuardian

This module provides toxicity analysis for comments using the trained model.
Uses TF-IDF + Logistic Regression (classical ML approach).

Severity Levels:
- HIGH: toxicity_score >= 0.75
- MEDIUM: 0.40 <= toxicity_score < 0.75
- LOW: toxicity_score < 0.40
"""

import joblib
import os
from pathlib import Path
from django.conf import settings

# Paths to model files
# Calculate path relative to project root (one level up from backend)
BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
ML_DIR = PROJECT_ROOT / 'ml' / 'models'
MODEL_PATH = ML_DIR / 'model.pkl'
VECTORIZER_PATH = ML_DIR / 'vectorizer.pkl'

# Global variables for loaded model
_model = None
_vectorizer = None


def load_model():
    """
    Load the trained model and vectorizer.
    Lazy loading - only loads when first needed.
    """
    global _model, _vectorizer
    
    if _model is None or _vectorizer is None:
        if not MODEL_PATH.exists() or not VECTORIZER_PATH.exists():
            raise FileNotFoundError(
                f"Model files not found. Please train the model first.\n"
                f"Expected: {MODEL_PATH}\n"
                f"Expected: {VECTORIZER_PATH}\n"
                f"Run: python ml/train_model.py"
            )
        
        print(f"Loading model from {MODEL_PATH}...")
        _model = joblib.load(MODEL_PATH)
        
        print(f"Loading vectorizer from {VECTORIZER_PATH}...")
        _vectorizer = joblib.load(VECTORIZER_PATH)
        
        print("Model and vectorizer loaded successfully!")
    
    return _model, _vectorizer


def analyze_comment_toxicity(comment_text):
    """
    Analyze a comment for toxicity using the trained ML model.
    
    Args:
        comment_text: The comment text to analyze
    
    Returns:
        dict: {
            'is_toxic': bool,
            'toxicity_score': float (0.0 to 1.0),
            'severity': 'LOW' | 'MEDIUM' | 'HIGH'
        }
    """
    if not comment_text or not comment_text.strip():
        return {
            'is_toxic': False,
            'toxicity_score': 0.0,
            'severity': 'LOW'
        }
    
    # Load model if not already loaded
    model, vectorizer = load_model()
    
    # Transform comment text using TF-IDF
    comment_tfidf = vectorizer.transform([comment_text])
    
    # Get probability of toxicity
    toxicity_probability = model.predict_proba(comment_tfidf)[0][1]
    
    # Determine if toxic (threshold: 0.5)
    is_toxic = toxicity_probability >= 0.5
    
    # Determine severity level
    if toxicity_probability >= 0.75:
        severity = 'HIGH'
    elif toxicity_probability >= 0.40:
        severity = 'MEDIUM'
    else:
        severity = 'LOW'
    
    return {
        'is_toxic': is_toxic,
        'toxicity_score': float(toxicity_probability),
        'severity': severity
    }

