import { DatabaseSync } from "node:sqlite"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"

const SESSION_COOKIE = "smas_session"
const SESSION_TTL_SECONDS = 8 * 60 * 60

declare global {
  var __smasAuthDb: DatabaseSync | undefined
}

function dbPath() {
  const configured = process.env.SMAS_SQLITE_PATH
  const resolved = configured
    ? path.resolve(configured)
    : path.resolve(process.cwd(), "data", "smas.sqlite")
  fs.mkdirSync(path.dirname(resolved), { recursive: true })
  return resolved
}

export function ensurePanelClicksTable(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS panel_clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_key TEXT NOT NULL,
      title TEXT NOT NULL,
      href TEXT NOT NULL,
      source_path TEXT,
      external INTEGER NOT NULL DEFAULT 1,
      clicked_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_panel_clicks_clicked_at ON panel_clicks(clicked_at);
    CREATE INDEX IF NOT EXISTS idx_panel_clicks_target ON panel_clicks(target_key);
  `)
  const cols = db.prepare("PRAGMA table_info(panel_clicks)").all() as Array<{ name: string }>
  if (!cols.some((c) => c.name === "source_path")) {
    db.exec("ALTER TABLE panel_clicks ADD COLUMN source_path TEXT")
  }
}

export function getAuthDb() {
  if (globalThis.__smasAuthDb) return globalThis.__smasAuthDb

  const db = new DatabaseSync(dbPath())
  db.exec("PRAGMA journal_mode = WAL;")
  db.exec("PRAGMA foreign_keys = ON;")
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      name TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS site_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_by TEXT,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id TEXT,
      actor_email TEXT,
      before_json TEXT,
      after_json TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS panel_clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_key TEXT NOT NULL,
      title TEXT NOT NULL,
      href TEXT NOT NULL,
      source_path TEXT,
      external INTEGER NOT NULL DEFAULT 1,
      clicked_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_panel_clicks_clicked_at ON panel_clicks(clicked_at);
    CREATE INDEX IF NOT EXISTS idx_panel_clicks_target ON panel_clicks(target_key);
  `)
  ensurePanelClicksTable(db)

  globalThis.__smasAuthDb = db
  return db
}

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex")
}

export function ensureUser(email: string, name?: string) {
  const db = getAuthDb()
  const normalizedEmail = email.trim().toLowerCase()
  const now = Math.floor(Date.now() / 1000)
  const bootstrap = (process.env.SMAS_BOOTSTRAP_ADMIN ?? "").trim().toLowerCase()

  db.prepare(
    "INSERT INTO users (email, name, role, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
  ).run(normalizedEmail, name ?? null, normalizedEmail === bootstrap ? "admin" : "user", now)

  if (normalizedEmail === bootstrap) {
    db.prepare("UPDATE users SET role = 'admin', active = 1 WHERE email = ?").run(normalizedEmail)
  }

  return db.prepare("SELECT id, email, name, role, active FROM users WHERE email = ?").get(normalizedEmail) as
    | { id: number; email: string; name: string | null; role: string; active: number }
    | undefined
}

export function createSession(userId: number) {
  const db = getAuthDb()
  const token = crypto.randomBytes(32).toString("base64url")
  const now = Math.floor(Date.now() / 1000)
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now)
  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
  ).run(hashToken(token), userId, now + SESSION_TTL_SECONDS, now)
  return { token, expiresIn: SESSION_TTL_SECONDS }
}

export function getSessionUser(token: string | undefined) {
  const db = getAuthDb()
  if (!token) return null
  const now = Math.floor(Date.now() / 1000)
  const row = db.prepare(`
    SELECT u.id, u.email, u.name, u.role, u.active
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at >= ?
  `).get(hashToken(token), now) as
    | { id: number; email: string; name: string | null; role: string; active: number }
    | undefined

  return row?.active ? row : null
}

export function revokeSession(token: string | undefined) {
  if (!token) return
  getAuthDb().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token))
}

export function getAllowedConfigEmails(): string[] {
  return (process.env.SMAS_CONFIG_EMAILS ?? "gdados.smas@prefeitura.rio")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

export function isConfigAdmin(user: { email: string } | null | undefined): boolean {
  if (!user?.email) return false
  return getAllowedConfigEmails().includes(user.email.trim().toLowerCase())
}

export { SESSION_COOKIE, SESSION_TTL_SECONDS }
