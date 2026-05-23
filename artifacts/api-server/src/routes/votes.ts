import { Router, type IRouter } from "express";
import { db, votesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

async function ensureRow() {
  await db
    .insert(votesTable)
    .values({ id: 1, likes: 0, dislikes: 0 })
    .onConflictDoNothing();
}

router.get("/votes", async (req, res) => {
  try {
    await ensureRow();
    const [row] = await db.select().from(votesTable).where(eq(votesTable.id, 1));
    res.json({ likes: row.likes, dislikes: row.dislikes });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch votes" });
  }
});

router.post("/votes/:type", async (req, res) => {
  const { type } = req.params;
  if (type !== "like" && type !== "dislike") {
    res.status(400).json({ error: "type must be like or dislike" });
    return;
  }
  try {
    await ensureRow();
    const col = type === "like" ? votesTable.likes : votesTable.dislikes;
    await db
      .update(votesTable)
      .set({ [type === "like" ? "likes" : "dislikes"]: sql`${col} + 1` })
      .where(eq(votesTable.id, 1));
    const [row] = await db.select().from(votesTable).where(eq(votesTable.id, 1));
    res.json({ likes: row.likes, dislikes: row.dislikes });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update votes" });
  }
});

router.delete("/votes/:type", async (req, res) => {
  const { type } = req.params;
  if (type !== "like" && type !== "dislike") {
    res.status(400).json({ error: "type must be like or dislike" });
    return;
  }
  try {
    await ensureRow();
    const col = type === "like" ? votesTable.likes : votesTable.dislikes;
    await db
      .update(votesTable)
      .set({ [type === "like" ? "likes" : "dislikes"]: sql`GREATEST(${col} - 1, 0)` })
      .where(eq(votesTable.id, 1));
    const [row] = await db.select().from(votesTable).where(eq(votesTable.id, 1));
    res.json({ likes: row.likes, dislikes: row.dislikes });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update votes" });
  }
});

export default router;
