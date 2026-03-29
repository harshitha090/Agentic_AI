import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "workflow.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS workflow_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            workflow_id TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            agent TEXT NOT NULL,
            action TEXT NOT NULL,
            reasoning TEXT NOT NULL,
            result TEXT NOT NULL
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS workflows (
            id TEXT PRIMARY KEY,
            item TEXT NOT NULL,
            budget REAL NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            failures TEXT DEFAULT '[]',
            recovery_actions TEXT DEFAULT '[]'
        )
    """)
    conn.commit()
    conn.close()
