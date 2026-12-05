# AI CV Analyzer

This project consists of:

- `backend/`: Python FastAPI API, PDF/DOCX text extraction and the ML model (`cvmatch_best_model.joblib`).
- `mobile/`: Android/iOS mobile application built with React Native, Expo, and TypeScript.

## Startup Instructions

1. Start the backend from `backend/` (**Python 3.12/3.13**, see `backend/README.md`).
   Check http://127.0.0.1:8000/health -> `"model_loaded": true`.
2. Launch an Android Emulator using Android Studio.
3. Start Expo from `mobile/` (see `mobile/README.md`).
