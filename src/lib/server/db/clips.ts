import { eq } from "drizzle-orm";
import { db } from ".";
import { clip_urls, clips } from "./schema";

export const ensureClip = (id: string, data?: typeof clips.$inferInsert): typeof clips.$inferInsert | null => {
  const clip = db.select().from(clips).where(eq(clips.id, id)).get() || null;
  if (!clip && !data) return null;
  if (!clip && data) return db.insert(clips).values({ ...data, id }).returning().get();
  return clip || null;
};

export const updateClip = (id: string, data: Partial<typeof clips.$inferInsert>): typeof clips.$inferInsert | null => {
  const clip = ensureClip(id);
  if (!clip) return null;
  return db.update(clips).set(data).where(eq(clips.id, id)).returning().get() || null;
}

export const saveClipUrl = (id: string, url: string): typeof clip_urls.$inferInsert => {
  const existing = db.select().from(clip_urls).where(eq(clip_urls.id, id)).get() || null;
  if (existing) return db.update(clip_urls).set({ url }).where(eq(clip_urls.id, id)).returning().get();
  return db.insert(clip_urls).values({ id, url }).returning().get();
}

export const getClipUrl = (id: string): string | null => {
  let existing = db.select().from(clip_urls).where(eq(clip_urls.id, id)).get() || null;
  if (existing && (existing?.checks || 0) >= 3) {
    existing = db.delete(clip_urls).where(eq(clip_urls.id, existing.id)).returning().get() || null;
    return null;
  }
  if (existing) existing = db.update(clip_urls).set({ checks: existing.checks + 1 }).where(eq(clip_urls.id, existing.id)).returning().get() || null;
  return existing ? existing.url : null;
}
