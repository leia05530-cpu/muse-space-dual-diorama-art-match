DROP TABLE IF EXISTS entries;
--> statement-breakpoint
DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
CREATE TABLE profile (
  id INTEGER PRIMARY KEY,
  nickname TEXT NOT NULL DEFAULT '',
  char_a TEXT NOT NULL DEFAULT '阿葵',
  char_b TEXT NOT NULL DEFAULT '星遥',
  onboarded INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE char_stats (
  char_key TEXT PRIMARY KEY,
  affection INTEGER NOT NULL DEFAULT 10,
  mood INTEGER NOT NULL DEFAULT 70,
  energy INTEGER NOT NULL DEFAULT 70,
  visits INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE game_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  difficulty TEXT NOT NULL,
  moves INTEGER NOT NULL,
  seconds INTEGER NOT NULL,
  pairs INTEGER NOT NULL,
  is_sample INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE collection (
  painting_id TEXT PRIMARY KEY,
  is_sample INTEGER NOT NULL DEFAULT 0,
  unlocked_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room TEXT NOT NULL,
  role TEXT NOT NULL,
  text TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  is_sample INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE fortunes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  text TEXT NOT NULL,
  is_sample INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE quiz_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  correct INTEGER NOT NULL,
  total INTEGER NOT NULL,
  is_sample INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
