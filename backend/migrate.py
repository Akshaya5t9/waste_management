# Run once: .venv/Scripts/python.exe migrate.py
import sqlite3

con = sqlite3.connect("waste.db")
cur = con.cursor()

# users
user_cols = [r[1] for r in cur.execute("PRAGMA table_info(users)").fetchall()]
for col, defval in [("is_admin","0"), ("is_active","1")]:
    if col not in user_cols:
        cur.execute(f"ALTER TABLE users ADD COLUMN {col} INTEGER NOT NULL DEFAULT {defval}")
        print(f"Added users.{col}")

# waste_listings
listing_cols = [r[1] for r in cur.execute("PRAGMA table_info(waste_listings)").fetchall()]
new_cols = [
    ("status",      "VARCHAR NOT NULL DEFAULT 'active'"),
    ("condition",   "VARCHAR"),
    ("price_type",  "VARCHAR"),
    ("price_value", "REAL"),
    ("extra_attrs", "TEXT"),
    ("image_url",   "VARCHAR"),
]
for col, definition in new_cols:
    if col not in listing_cols:
        cur.execute(f"ALTER TABLE waste_listings ADD COLUMN {col} {definition}")
        print(f"Added waste_listings.{col}")

# interests
cur.execute("""
    CREATE TABLE IF NOT EXISTS interests (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        message    TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        listing_id INTEGER NOT NULL REFERENCES waste_listings(id),
        buyer_id   INTEGER NOT NULL REFERENCES users(id)
    )
""")
print("interests table ready")

con.commit()
con.close()
print("Migration complete.")
