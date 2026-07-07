# AI Database Chatbot

AI Database Chatbot is a full-stack application that lets authenticated users connect to a PostgreSQL database and ask natural-language questions about their data. The backend uses FastAPI, LangChain/LangGraph, and MCP-style database tools, while the frontend is built with React and Vite.

## Features

- JWT-based authentication with seeded users
- Role-aware chat access for database questions
- Dynamic PostgreSQL connection testing and storage per user
- Natural-language database assistant powered by LangChain tools
- Conversation tracking with reusable agent sessions
- React frontend for login, database connection, and chat

## Tech Stack

- Backend: FastAPI, SQLAlchemy, Pydantic, LangChain, LangGraph
- Frontend: React, Vite, Axios
- Database: PostgreSQL
- Auth: JWT, bcrypt/passlib

## Project Structure

```text
.
├── auth/                 # Authentication models, routes, dependencies, seed users
├── frontend/             # React + Vite frontend
├── logs/                 # Application logs
├── agent.py              # Database assistant agent
├── db_connection.py      # Runtime database connection helpers
├── main.py               # FastAPI application entry point
├── mcp_server.py         # Database tool server logic
├── requirements.txt      # Python dependencies
└── docker-compose.yml    # Docker compose setup
```

## Backend Setup

1. Create and activate a Python virtual environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Create a `.env` file with your local configuration.
4. Start the API:

```bash
uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000` by default.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://127.0.0.1:5173` by default.

## Useful Endpoints

- `GET /health` - check API and database status
- `POST /auth/login` - authenticate and get a JWT token
- `GET /auth/me` - view current authenticated user
- `POST /db/test` - test a database connection
- `POST /db/connect` - save an active database connection
- `POST /chat` - ask a database question

## Notes

- Do not commit real credentials or local `.env` files.
- Make sure PostgreSQL is running and reachable before connecting from the app.
- Seed users are created from the authentication seed logic in `auth/seed.py`.
