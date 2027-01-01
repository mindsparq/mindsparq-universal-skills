#!/usr/bin/env python3
"""
SAMAY Printing Press Starter CLI (Offline SQLite Sync + FTS5 Search)
Lightweight, zero-bloat template for Ubuntu 26.10 & Windows 11.
"""
import argparse
import json
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path("samay_library.db")

def init_db(conn: sqlite3.Connection) -> None:
    conn.execute("""
        CREATE TABLE IF NOT EXISTS items (
            id TEXT PRIMARY KEY,
            source TEXT NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            tags TEXT DEFAULT '',
            synced_at TEXT NOT NULL
        )
    """)
    conn.execute("""
        CREATE VIRTUAL TABLE IF NOT EXISTS items_fts
        USING fts5(id UNINDEXED, title, content, tags, content='items', content_rowid='rowid')
    """)
    conn.commit()

def add_item(conn: sqlite3.Connection, item_id: str, source: str, title: str, content: str, tags: str) -> None:
    now = datetime.now(timezone.utc).isoformat()
    conn.execute(
        """INSERT OR REPLACE INTO items (id, source, title, content, tags, synced_at)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (item_id, source, title, content, tags, now),
    )
    conn.execute("INSERT INTO items_fts(items_fts) VALUES('rebuild')")
    conn.commit()

def search_items(conn: sqlite3.Connection, query: str, as_json: bool = False) -> None:
    cur = conn.execute(
        """SELECT i.id, i.source, i.title, i.tags, i.synced_at
           FROM items_fts f
           JOIN items i ON f.id = i.id
           WHERE items_fts MATCH ?
           LIMIT 25""",
        (query,),
    )
    rows = [
        {"id": r[0], "source": r[1], "title": r[2], "tags": r[3], "synced_at": r[4]}
        for r in cur.fetchall()
    ]
    if as_json:
        print(json.dumps(rows, indent=2, ensure_ascii=False))
    else:
        for row in rows:
            print(f"[{row['source']}] {row['id']} — {row['title']} ({row['tags']})")

def main() -> int:
    parser = argparse.ArgumentParser(description="SAMAY Printing Press Offline CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_add = sub.add_parser("add", help="Add or update a record offline")
    p_add.add_argument("--id", required=True)
    p_add.add_argument("--source", required=True)
    p_add.add_argument("--title", required=True)
    p_add.add_argument("--content", required=True)
    p_add.add_argument("--tags", default="")

    p_search = sub.add_parser("search", help="Full-text offline search")
    p_search.add_argument("query")
    p_search.add_argument("--json", action="store_true")

    args = parser.parse_args()
    conn = sqlite3.connect(DB_PATH)
    init_db(conn)

    if args.cmd == "add":
        add_item(conn, args.id, args.source, args.title, args.content, args.tags)
        print(f"Saved: {args.id}")
    elif args.cmd == "search":
        search_items(conn, args.query, as_json=args.json)
    return 0

if __name__ == "__main__":
    sys.exit(main())
