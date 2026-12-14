DROP TABLE entry_details;
--> statement-breakpoint
DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE progress (lesson_id TEXT PRIMARY KEY, done INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE quiz_scores (chapter_id TEXT PRIMARY KEY, best INTEGER NOT NULL, total INTEGER NOT NULL, updated_at INTEGER NOT NULL);
