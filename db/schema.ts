import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const clubDocuments = sqliteTable('club_documents', {
  owner: text('owner').primaryKey(),
  payload: text('payload').notNull(),
  revision: integer('revision').notNull(),
});
