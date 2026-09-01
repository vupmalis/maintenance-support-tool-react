import express, { type Request, type Response } from "express";
import trino from "./trino.ts";
import { retrieveVisTimelineData } from "./TimeLineUtils.ts";

const app = express();
const port = 3001;

app.get("/api/test", async (_req: Request, res: Response) => {
  try {
    const iter = await trino.query(
      "SELECT l.* FROM postgresql.devices.locations AS l",
    );

    const rows: unknown[] = [];

    for await (const result of iter) {
      console.log("Trino result:", result);

      if (result.data) {
        rows.push(...result.data);
      }

      if (result.error) {
        console.error("Trino error:", result.error);
      }
    }

    res.json(rows);
  } catch (error: unknown) {
    console.error("Trino query failed:", error);

    res.status(500).json({
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

app.get("/api/timeline", async (_req: Request, res: Response) => {
  try {
    const timelineData = await retrieveVisTimelineData();
    console.log("Timeline data retrieved:", timelineData);
    res.json(timelineData);
  } catch (error: unknown) {
    console.error("Timeline query failed:", error);

    res.status(500).json({
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});