import { pgTable, integer } from "drizzle-orm/pg-core";

export const votesTable = pgTable("votes", {
  id: integer("id").primaryKey().default(1),
  likes: integer("likes").notNull().default(0),
  dislikes: integer("dislikes").notNull().default(0),
});

export type Votes = typeof votesTable.$inferSelect;
