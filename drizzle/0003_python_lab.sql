CREATE TABLE lab_code (id INTEGER PRIMARY KEY, code TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE challenge_results (challenge_id TEXT PRIMARY KEY, done INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL);
