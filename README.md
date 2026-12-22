# EasyDocs

EasyDocs is now configured with the requested stack:

- Frontend: React + Vite
- Backend: Python + FastAPI
- Database: MongoDB

Django, Django REST Framework and PostgreSQL have been removed from the application source and dependencies.

## Run locally

### 1. Start MongoDB
Run MongoDB locally, or use a MongoDB Atlas connection string in `EasyDocs_Backend/.env`.

### 2. Start the backend (Terminal 1)

```powershell
cd EasyDocs_Backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Edit `EasyDocs_Backend/.env` and set `MONGODB_URI` and a strong `JWT_SECRET`.

### 3. Start the frontend (Terminal 2)

```powershell
cd EasyDocs_Frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally http://localhost:5173).

API documentation: http://127.0.0.1:8000/docs
Health check: http://127.0.0.1:8000/api/health/

See each folder's README for details.
