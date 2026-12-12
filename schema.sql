CREATE TABLE IF NOT EXISTS certificates(
  id TEXT PRIMARY KEY, secret TEXT NOT NULL, name TEXT NOT NULL, amount REAL NOT NULL,
  currency TEXT DEFAULT '₹', tier TEXT DEFAULT 'normal', lang TEXT DEFAULT 'en', message TEXT,
  email TEXT, pass_hash TEXT, created_at INTEGER, claimed_at INTEGER);
CREATE TABLE IF NOT EXISTS messages(
  id INTEGER PRIMARY KEY AUTOINCREMENT, cert_id TEXT NOT NULL, sender TEXT NOT NULL,
  body TEXT, image_key TEXT, admin_seen INTEGER DEFAULT 0, created_at INTEGER);
CREATE INDEX IF NOT EXISTS idx_msg_cert ON messages(cert_id);
CREATE TABLE IF NOT EXISTS reset_requests(
  id INTEGER PRIMARY KEY AUTOINCREMENT, cert_id TEXT, status TEXT DEFAULT 'pending', created_at INTEGER);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, role TEXT, cert_id TEXT, expires INTEGER);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS files(key TEXT PRIMARY KEY, name TEXT, type TEXT, size INTEGER);
CREATE TABLE IF NOT EXISTS file_chunks(key TEXT, n INTEGER, data TEXT, PRIMARY KEY(key,n));
