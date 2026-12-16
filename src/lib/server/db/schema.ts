import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const clips = sqliteTable("clips", {
  id: text().notNull().primaryKey(),
  broadcaster_username: text().notNull(),
  created_at: integer().notNull().$defaultFn(() => Date.now()),
  published_at: integer().notNull(),
  created_by_username: text().notNull(),
  created_by_avatar: text().notNull(),
  game_name: text(),
  video_id: text().notNull(),
  url: text().notNull(),
  title: text().notNull().default("Twitch Clip")
});

export const clip_urls = sqliteTable("clip_urls", {
  id: text().notNull().primaryKey(),
  url: text().notNull()
})
