# AI CV Analyzer

Projet composé de :
- `backend/` : API Python FastAPI, extraction PDF/DOCX et point d'intégration du modèle ML.
- `mobile/` : application Android/iOS en React Native avec Expo et TypeScript.

## Ordre de démarrage
1. Lancer le backend depuis `backend/` (voir `backend/README.md`).
2. Lancer un Android Emulator depuis Android Studio.
3. Lancer Expo depuis `mobile/` (voir `mobile/README.md`).

**Modèle ML :** placez `cvmatch_pipeline.py` et `cvmatch_best_model.joblib` dans `backend/`. Adaptez ensuite `backend/app/services/nlp_analyzer.py` au format réel d'entrée et de sortie du modèle. Ces fichiers ne sont pas inclus dans l'archive car ils doivent être vos propres fichiers entraînés.
