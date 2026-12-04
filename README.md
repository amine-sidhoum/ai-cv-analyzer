# AI CV Analyzer

This project consists of:

- `backend/`: Python FastAPI API, PDF/DOCX text extraction, and an integration point for the Machine Learning model.
- `mobile/`: Android/iOS mobile application built with React Native, Expo, and TypeScript.

## Startup Instructions

1. Start the backend from the `backend/` directory (see `backend/README.md`).
2. Launch an Android Emulator using Android Studio.
3. Start Expo from the `mobile/` directory (see `mobile/README.md`).

**ML Model:** Place `cvmatch_pipeline.py` and `cvmatch_best_model.joblib` inside `backend/`. Then, adapt `backend/app/services/nlp_analyzer.py` to match the model's actual input and output formats.

These files are not included in the archive because they must be your own trained model files.