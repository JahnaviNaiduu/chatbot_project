import logging
import threading
from typing import Dict, Optional, List
from urllib.parse import quote_plus
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.orm import sessionmaker
from models import Base

logger = logging.getLogger(__name__)

_engines: Dict[str, dict] = {}
_lock = threading.Lock()

# Connection pool settings
POOL_SIZE = 5
MAX_OVERFLOW = 10
POOL_TIMEOUT = 30
CONNECT_TIMEOUT = 10


def build_url(host: str, port: int, database: str, username: str, password: str) -> str:
    """Build a PostgreSQL connection URL with proper password encoding."""
    encoded_password = quote_plus(password)
    return f"postgresql://{username}:{encoded_password}@{host}:{port}/{database}"


def test_connection(host: str, port: int, database: str, username: str, password: str) -> dict:
    """Test database connectivity without storing the connection."""
    url = build_url(host, port, database, username, password)
    try:
        engine = create_engine(
            url,
            pool_pre_ping=True,
            connect_args={"connect_timeout": CONNECT_TIMEOUT},
        )
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        engine.dispose()
        return {"success": True, "message": "Connection successful"}
    except Exception as e:
        logger.warning(f"DB connection test failed: {e}")
        return {"success": False, "error": _friendly_error(str(e))}


def store_connection(
    user_key: str,
    host: str,
    port: int,
    database: str,
    username: str,
    password: str,
) -> dict:
    """Create and store a persistent engine for a user."""
    with _lock:
        # Dispose existing connection if any
        existing = _engines.get(user_key)
        if existing:
            try:
                existing["engine"].dispose()
            except Exception:
                pass

        url = build_url(host, port, database, username, password)
        try:
            engine = create_engine(
                url,
                pool_pre_ping=True,
                pool_size=POOL_SIZE,
                max_overflow=MAX_OVERFLOW,
                pool_timeout=POOL_TIMEOUT,
                connect_args={"connect_timeout": CONNECT_TIMEOUT},
            )
            # Verify connectivity
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))

            # Create ORM tables (Student, Teacher, Course) if they don't exist
            Base.metadata.create_all(bind=engine)

            SessionLocal = sessionmaker(bind=engine)

            _engines[user_key] = {
                "engine": engine,
                "SessionLocal": SessionLocal,
                "host": host,
                "port": port,
                "database": database,
                "username": username,
            }
            logger.info(f"User '{user_key}' connected to {host}:{port}/{database}")
            return {"success": True, "database": database, "host": host, "port": port}
        except Exception as e:
            logger.warning(f"Connection failed for user '{user_key}': {e}")
            return {"success": False, "error": _friendly_error(str(e))}


def get_connection(user_key: str) -> Optional[dict]:
    """Get stored connection info for a user."""
    with _lock:
        return _engines.get(user_key)


def remove_connection(user_key: str) -> bool:
    """Dispose and remove a user's stored connection."""
    with _lock:
        entry = _engines.pop(user_key, None)
        if entry:
            try:
                entry["engine"].dispose()
            except Exception:
                pass
            logger.info(f"Disconnected user '{user_key}'")
            return True
        return False


def get_session(user_key: str):
    """Get a new SQLAlchemy session for a user's stored connection."""
    with _lock:
        entry = _engines.get(user_key)
        if not entry:
            return None
        return entry["SessionLocal"]()


def get_session_factory(user_key: str):
    """Get the session factory (SessionLocal) for a user's stored connection."""
    with _lock:
        entry = _engines.get(user_key)
        if not entry:
            return None
        return entry["SessionLocal"]


def get_active_connections() -> list:
    """List all active connections (without sensitive data)."""
    with _lock:
        return [
            {
                "user_key": key,
                "host": info["host"],
                "port": info["port"],
                "database": info["database"],
                "username": info["username"],
            }
            for key, info in _engines.items()
        ]


def get_tables(user_key: str) -> Optional[List[dict]]:
    """List all tables and their columns for a user's connected database."""
    with _lock:
        entry = _engines.get(user_key)
        if not entry:
            return None

    try:
        engine = entry["engine"]
        inspector = inspect(engine)
        tables = []
        for table_name in inspector.get_table_names():
            columns = []
            for col in inspector.get_columns(table_name):
                columns.append({
                    "name": col["name"],
                    "type": str(col["type"]),
                    "nullable": col.get("nullable", True),
                })
            tables.append({
                "name": table_name,
                "columns": columns,
                "column_count": len(columns),
            })
        return tables
    except Exception as e:
        logger.error(f"Failed to inspect tables for '{user_key}': {e}")
        return None


def verify_connection_alive(user_key: str) -> bool:
    """Check if a stored connection is still alive."""
    with _lock:
        entry = _engines.get(user_key)
        if not entry:
            return False

    try:
        with entry["engine"].connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception:
        return False


def _friendly_error(error_str: str) -> str:
    """Convert technical DB errors to user-friendly messages."""
    lower = error_str.lower()
    if "could not connect" in lower or "connection refused" in lower:
        return "Cannot reach the database server. Check host and port."
    if "password authentication failed" in lower:
        return "Invalid username or password."
    if "database" in lower and "does not exist" in lower:
        return "The specified database does not exist."
    if "timeout" in lower:
        return "Connection timed out. Check that the server is reachable."
    if "name resolution" in lower or "name or service not known" in lower:
        return "Cannot resolve hostname. Check the host value."
    return error_str
