import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const clips = sqliteTable("clips", {
  id: text().notNull().primaryKey(),
  broadcaster_username: text().notNull(),
  broadcaster_avatar: text().notNull(),
  created_at: integer().notNull().$defaultFn(() => Date.now()),
  published_at: integer().notNull(),
  created_by_username: text().notNull(),
  created_by_avatar: text().notNull(),
  game_name: text(),
  game_id: text(),
  video_id: text().notNull(),
  url: text().notNull(),
  title: text().notNull().default("Twitch Clip"),
  duration_seconds: integer().notNull().default(0),
  last_saved: integer().notNull(),
  view_count: integer().notNull().default(0)
});

export const clip_urls = sqliteTable("clip_urls", {
  id: text().notNull().primaryKey(),
  url: text().notNull(),
  checks: integer().default(0).notNull()
})
