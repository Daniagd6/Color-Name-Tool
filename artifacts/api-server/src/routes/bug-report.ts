import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.post("/bug-report", async (req, res) => {
  const { message } = req.body as { message?: string };
  if (!message || typeof message !== "string" || message.trim().length === 0) {
    res.status(400).json({ error: "message is required" });
    return;
  }
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    req.log.error("DISCORD_WEBHOOK_URL is not set");
    res.status(500).json({ error: "Webhook not configured" });
    return;
  }
  try {
    const body = JSON.stringify({
      embeds: [
        {
          title: "🐛 Bug Report — Meredian 3dx Color Name Tool",
          description: message.trim(),
          color: 0xd4a017,
          footer: { text: "Meredian 3dx • Bug Report" },
          timestamp: new Date().toISOString(),
        },
      ],
    });
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    if (!response.ok) {
      const text = await response.text();
      req.log.error({ status: response.status, body: text }, "Discord webhook error");
      res.status(502).json({ error: "Failed to send to Discord" });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    req.log.error(err, "Bug report fetch error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
