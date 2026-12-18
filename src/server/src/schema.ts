import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey(),
  nickname: text("nickname").notNull().default(""),
  charA: text("char_a").notNull().default("阿葵"),
  charB: text("char_b").notNull().default("星遥"),
  onboarded: integer("onboarded").notNull().default(0),
});

export const charStats = sqliteTable("char_stats", {
  charKey: text("char_key").primaryKey(),
  affection: integer("affection").notNull().default(10),
  mood: integer("mood").notNull().default(70),
  energy: integer("energy").notNull().default(70),
  visits: integer("visits").notNull().default(0),
});

export const gameRecords = sqliteTable("game_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  difficulty: text("difficulty").notNull(),
  moves: integer("moves").notNull(),
  seconds: integer("seconds").notNull(),
  pairs: integer("pairs").notNull(),
  isSample: integer("is_sample").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const collection = sqliteTable("collection", {
  paintingId: text("painting_id").primaryKey(),
  isSample: integer("is_sample").notNull().default(0),
  unlockedAt: integer("unlocked_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  room: text("room").notNull(),
  role: text("role").notNull(),
  text: text("text").notNull(),
  topic: text("topic").notNull().default(""),
  isSample: integer("is_sample").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const fortunes = sqliteTable("fortunes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  text: text("text").notNull(),
  isSample: integer("is_sample").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const quizResults = sqliteTable("quiz_results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  correct: integer("correct").notNull(),
  total: integer("total").notNull(),
  isSample: integer("is_sample").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
