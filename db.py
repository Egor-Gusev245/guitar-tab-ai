"""
Database module for Guitar AI Studio:
Users, Sessions, and Saved Songs / Tabs with SQLite.
"""

import sqlite3
import hashlib
import secrets
import json
from pathlib import Path
from typing import Optional, Dict, List, Any

DB_PATH = Path(__file__).resolve().parent / "studio.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Initializes tables if they do not exist."""
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                avatar_url TEXT NOT NULL DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS saved_songs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                filename TEXT NOT NULL,
                snippet_start REAL NOT NULL DEFAULT 0.0,
                snippet_end REAL NOT NULL DEFAULT 0.0,
                tab_text TEXT NOT NULL DEFAULT '',
                structured_tab_json TEXT NOT NULL DEFAULT '[]',
                notes_json TEXT NOT NULL DEFAULT '[]',
                chords_json TEXT NOT NULL DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()


# --- Password Hashing ---
def hash_password(password: str, salt: Optional[str] = None) -> tuple[str, str]:
    if not salt:
        salt = secrets.token_hex(16)
    hashed = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return hashed.hex(), salt


def verify_password(password: str, password_hash: str, salt: str) -> bool:
    check_hash, _ = hash_password(password, salt)
    return secrets.compare_digest(check_hash, password_hash)


# --- User & Auth Operations ---
def create_user(username: str, password: str, avatar_url: str = "") -> Dict[str, Any]:
    username = username.strip()
    if not username:
        raise ValueError("Имя пользователя не может быть пустым")
    if len(username) < 2:
        raise ValueError("Имя пользователя должно содержать минимум 2 символа")
    if len(password) < 4:
        raise ValueError("Пароль должен содержать минимум 4 символа")

    pwd_hash, salt = hash_password(password)
    if not avatar_url:
        avatar_url = "🎸"

    with get_connection() as conn:
        try:
            cur = conn.execute(
                "INSERT INTO users (username, password_hash, salt, avatar_url) VALUES (?, ?, ?, ?)",
                (username, pwd_hash, salt, avatar_url),
            )
            conn.commit()
            user_id = cur.lastrowid
            return {
                "id": user_id,
                "username": username,
                "avatar_url": avatar_url,
            }
        except sqlite3.IntegrityError:
            raise ValueError(f"Пользователь с именем '{username}' уже существует")


def authenticate_user(username: str, password: str) -> Optional[Dict[str, Any]]:
    username = username.strip()
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, username, password_hash, salt, avatar_url, created_at FROM users WHERE username = ?",
            (username,),
        ).fetchone()

        if not row:
            return None

        if not verify_password(password, row["password_hash"], row["salt"]):
            return None

        return {
            "id": row["id"],
            "username": row["username"],
            "avatar_url": row["avatar_url"],
            "created_at": row["created_at"],
        }


def create_session(user_id: int) -> str:
    token = secrets.token_hex(32)
    with get_connection() as conn:
        conn.execute("INSERT INTO sessions (token, user_id) VALUES (?, ?)", (token, user_id))
        conn.commit()
    return token


def get_user_by_token(token: str) -> Optional[Dict[str, Any]]:
    if not token:
        return None
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.username, u.avatar_url, u.created_at
            FROM sessions s
            JOIN users u ON s.user_id = u.id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()

        if row:
            return {
                "id": row["id"],
                "username": row["username"],
                "avatar_url": row["avatar_url"],
                "created_at": row["created_at"],
            }
        return None


def delete_session(token: str) -> bool:
    if not token:
        return False
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
        conn.commit()
        return cur.rowcount > 0


def update_user_avatar(user_id: int, avatar_url: str) -> bool:
    with get_connection() as conn:
        cur = conn.execute("UPDATE users SET avatar_url = ? WHERE id = ?", (avatar_url, user_id))
        conn.commit()
        return cur.rowcount > 0


# --- Saved Songs Operations ---
def save_song(
    user_id: int,
    title: str,
    filename: str,
    snippet_start: float,
    snippet_end: float,
    tab_text: str = "",
    structured_tab: Optional[list] = None,
    notes: Optional[list] = None,
    chords: Optional[list] = None,
) -> Dict[str, Any]:
    title = title.strip() or f"{filename} [{snippet_start:.1f}s – {snippet_end:.1f}s]"
    structured_tab_json = json.dumps(structured_tab or [], ensure_ascii=False)
    notes_json = json.dumps(notes or [], ensure_ascii=False)
    chords_json = json.dumps(chords or [], ensure_ascii=False)

    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO saved_songs (
                user_id, title, filename, snippet_start, snippet_end,
                tab_text, structured_tab_json, notes_json, chords_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                title,
                filename,
                float(snippet_start),
                float(snippet_end),
                tab_text,
                structured_tab_json,
                notes_json,
                chords_json,
            ),
        )
        conn.commit()
        song_id = cur.lastrowid
        return {
            "id": song_id,
            "user_id": user_id,
            "title": title,
            "filename": filename,
            "snippet_start": round(snippet_start, 2),
            "snippet_end": round(snippet_end, 2),
            "duration": round(snippet_end - snippet_start, 2),
            "has_tab": bool(tab_text or (structured_tab and len(structured_tab) > 0)),
        }


def get_user_saved_songs(user_id: int) -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, user_id, title, filename, snippet_start, snippet_end,
                   tab_text, structured_tab_json, notes_json, chords_json, created_at
            FROM saved_songs
            WHERE user_id = ?
            ORDER BY created_at DESC
            """,
            (user_id,),
        ).fetchall()

        results = []
        for r in rows:
            try:
                struct_tab = json.loads(r["structured_tab_json"])
            except Exception:
                struct_tab = []
            try:
                notes = json.loads(r["notes_json"])
            except Exception:
                notes = []
            try:
                chords = json.loads(r["chords_json"])
            except Exception:
                chords = []

            results.append({
                "id": r["id"],
                "user_id": r["user_id"],
                "title": r["title"],
                "filename": r["filename"],
                "snippet_start": r["snippet_start"],
                "snippet_end": r["snippet_end"],
                "duration": round(r["snippet_end"] - r["snippet_start"], 2),
                "tab_text": r["tab_text"],
                "structured_tab": struct_tab,
                "notes": notes,
                "chords": chords,
                "created_at": r["created_at"],
            })
        return results


def delete_saved_song(user_id: int, song_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute(
            "DELETE FROM saved_songs WHERE id = ? AND user_id = ?",
            (song_id, user_id),
        )
        conn.commit()
        return cur.rowcount > 0


# Initialize on import
init_db()
