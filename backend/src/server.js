import express from "express";
import trino from "./trino.js";

const app = express();
const port = 3001;

app.get("/api/test", async (req, res) => {
  try {
    const iter = await trino.query(
      "SELECT l.* FROM postgresql.devices.locations AS l",
    );

    const rows = [];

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
  } catch (error) {
    console.error("Trino query failed:", error);

    res.status(500).json({
      error: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
