# Nested Tags Tree — AIMonk Full Stack Assignment

A full-stack web application featuring a recursive **Nested Tags Tree** UI built with **React + Vite**, a **FastAPI** backend, and a **MySQL** database.

---

## 🏗️ Project Structure

```
python assignment/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx        # Main app component
│   │   ├── App.css        # All styles
│   │   ├── TagView.jsx    # Recursive tag component
│   │   ├── api.js         # Axios API client
│   │   └── main.jsx       # Entry point
│   └── package.json
└── backend/           # FastAPI Python backend
    ├── main.py        # FastAPI routes
    ├── database.py    # SQLAlchemy models
    ├── schemas.py     # Pydantic schemas
    ├── config.py      # Configuration
    └── requirements.txt
```

---

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- Python 3.10+
- MySQL running locally

### 1. MySQL Setup
```sql
CREATE DATABASE tags_tree_db;
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

---

## 📡 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/trees` | Fetch all tree records |
| POST | `/api/trees` | Create a new tree |
| PUT | `/api/trees/{id}` | Update an existing tree |
| DELETE | `/api/trees/{id}` | Delete a tree |

---

## ✨ Features

- **Recursive TagView component** — renders nested tag trees of any depth
- **Collapsible tags** — click `v`/`>` to collapse/expand any node
- **Editable data fields** — text inputs bound to internal tree state
- **Add Child** — converts a data leaf into a children node
- **Rename tags** — click the blue name header, type, press Enter
- **Export button** — serializes to clean JSON and saves to DB via PUT
- **MySQL persistence** — all trees are stored and fetched on load
- **Multiple trees** — each saved tree shown separately on the page

---

## 🎨 Design

- Dark mode with glassmorphism accents
- Inter + JetBrains Mono typography
- Smooth micro-animations
- Responsive layout
