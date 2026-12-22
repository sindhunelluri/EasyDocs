# EasyDocs – Family Document Management System

EasyDocs is a full-stack document management application designed to help individuals and families securely organize, access, and manage their important documents in one place.

The platform provides a centralized space for managing personal documents and family-related information, making document organization simpler and more accessible.

## Key Features

- **User Authentication:** User registration and login with JWT-based authentication.
- **Dashboard:** Access important document and account information from one place.
- **Document Management:** Upload, view, download, and delete documents.
- **Family Management:** Create families, view family members, and manage invitations.
- **Document Sharing:** Access documents shared with family members.
- **Notifications:** Receive and manage application notifications.
- **Profile Management:** View and manage user profile information.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | MongoDB Atlas |
| Authentication | JWT |
| API Testing | Swagger UI |
| Version Control | Git and GitHub |

## Project Architecture

```text
EasyDocs/
│
├── EasyDocs_Frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── EasyDocs_Backend/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these instructions to run EasyDocs locally.

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sindhunelluri/EasyDocs.git
cd EasyDocs
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd EasyDocs_Backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

On Windows:

```powershell
venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Configure the environment variables using the provided `.env.example` file. Add your MongoDB Atlas connection details and other required configuration values to `.env`.

Start the backend server:

```bash
uvicorn app.main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd EasyDocs_Frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend environment file using `.env.example`.

Set the API base URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

## API Documentation

EasyDocs provides REST API endpoints for authentication, user profiles, family management, documents, and notifications.

Interactive API documentation is available through FastAPI Swagger UI:

`http://127.0.0.1:8000/docs`

## Database

EasyDocs uses MongoDB Atlas as its cloud database.

The application connects to the configured MongoDB database through environment variables. Database credentials should be kept private and must not be committed to GitHub.

## Future Enhancements

- Mobile application support.
- Multilingual user interface.
- Improved document expiry reminders.
- Enhanced family collaboration.
- Additional security and document protection features.

## Author

**Sindhu Nelluri**

B.Tech – Information Technology

GitHub: [@sindhunelluri](https://github.com/sindhunelluri)

---

*EasyDocs – Your family's important documents, organized in one place.*