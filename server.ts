import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const PORT = 3000;

async function startServer() {
  const app = express();

  // API Route - Fetch precious metal prices from Kitco API proxy
  app.get("/api/prices", async (req, res) => {
    try {
      const apikey = "9bnteWVi2kT13528d100c608fn0TlbC6";
      const url = `https://kds2.kitco.com/getPM?df=1&tf=1&symbol=AU,AG,PT&currency=USD&unit=OUNCE&tz=GMT&kgx=no&apikey=${apikey}&type=json`;
      
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Origin": "https://scrapit.prod.kitco.com",
          "Referer": "https://scrapit.prod.kitco.com/"
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch from Kitco: ${response.statusText}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error in /api/prices proxy route:", error);
      res.status(500).json({ error: error.message || "Failed parsing precious metal prices" });
    }
  });

  // Handle Vite Asset Serving for Single Page App
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
