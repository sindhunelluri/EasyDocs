# EasyDocs Backend

Python + FastAPI + MongoDB backend. Django, Django REST Framework and PostgreSQL have been removed.

## Setup (Windows)

```powershell
cd EasyDocs_Backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Set `MONGODB_URI` in `.env` to your local MongoDB URI or MongoDB Atlas connection string. Set a private random `JWT_SECRET`.

Start the API:

```powershell
uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Swagger docs: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/health/

Uploaded documents are stored under `media/documents/` locally. For production, use private object storage and HTTPS.
