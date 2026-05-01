import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import youtubedl from "youtube-dl-exec";
import youtubeSearchApi from "youtube-search-api";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ======================== API ROUTES ========================
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/search", async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) return res.json([]);
      const result = await youtubeSearchApi.GetListByKeyword(query, false, 10, [{type: 'video'}]);
      const items = result.items.map((item: any) => ({
        id: item.id,
        title: item.title,
        thumbnail: item.thumbnail.thumbnails[item.thumbnail.thumbnails.length - 1]?.url || '',
        duration: item.length?.simpleText || '0:00',
        artist: item.channelTitle || 'Unknown Artist'
      }));
      res.json(items);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: String(error) });
    }
  });

  app.get("/api/metadata/:track_id", async (req, res) => {
    try {
      const trackId = req.params.track_id;
      const info = await youtubedl(`https://www.youtube.com/watch?v=${trackId}`, { 
        dumpJson: true,
        format: 'bestaudio/best',
        jsRuntimes: 'node',
        extractorArgs: 'youtube:player_client=ios,web;player_skip=webpage,meta'
      });
      res.json({
        title: info.title,
        artist: info.channel || "Unknown",
        duration: info.duration,
        artwork: info.thumbnail || ""
      });
    } catch (error) {
      res.status(404).json({ error: "Not found" });
    }
  });

  app.post("/api/play/:track_id", (req, res) => {
    res.json({ stream_url: `/api/stream/${req.params.track_id}`, track_id: req.params.track_id });
  });

  app.get("/api/stream/:track_id", (req, res) => {
    const dummyAudio = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
    try {
      const trackId = req.params.track_id;
      const stream = youtubedl.exec(`https://www.youtube.com/watch?v=${trackId}`, { 
        format: 'bestaudio[ext=m4a]/bestaudio[ext=mp4]/bestaudio/best', 
        o: '-', 
        jsRuntimes: 'node',
        extractorArgs: 'youtube:player_client=ios,web;player_skip=webpage,meta'
      });
      
      let hasData = false;
      if (stream.stdout) {
        stream.stdout.once('data', (chunk) => {
          hasData = true;
          res.setHeader("Content-Type", "audio/webm");
          res.write(chunk);
          stream.stdout!.pipe(res);
        });
      } else {
        if (!res.headersSent) res.redirect(302, dummyAudio);
      }

      stream.on('error', () => {
        if (!res.headersSent) res.redirect(302, dummyAudio);
      });
      
      stream.on('close', (code) => {
         if (!hasData && !res.headersSent) {
             res.redirect(302, dummyAudio);
         }
      })
    } catch (error) {
      if (!res.headersSent) {
        res.redirect(302, dummyAudio);
      }
    }
  });

  app.post("/api/download/:track_id", (req, res) => {
    try {
      const trackId = req.params.track_id;
      const stream = youtubedl.exec(`https://www.youtube.com/watch?v=${trackId}`, { 
        format: 'bestaudio[ext=m4a]/bestaudio[ext=mp4]/bestaudio/best', 
        o: '-', 
        jsRuntimes: 'node',
        extractorArgs: 'youtube:player_client=ios,web;player_skip=webpage,meta'
      });
      
      let hasData = false;
      if (stream.stdout) {
        stream.stdout.once('data', (chunk) => {
          hasData = true;
          res.setHeader('Content-Disposition', `attachment; filename="track_${trackId}.m4a"`);
          res.setHeader('Content-Type', 'audio/mp4');
          res.write(chunk);
          stream.stdout!.pipe(res);
        });
      } else {
        res.status(500).json({ error: "Download failed" });
      }
      
      stream.on('close', (code) => {
         if (!hasData && !res.headersSent) {
             res.status(500).json({ error: "Download failed" });
         }
      });
    } catch (error) {
      if (!res.headersSent) {
        res.status(500).json({ error: "Download failed" });
      }
    }
  });

  app.post("/api/mix", async (req, res) => {
    try {
      const { track_ids } = req.body;
      if (!track_ids || !track_ids.length) return res.status(400).json({ error: "No seed tracks" });

      const seed = track_ids[0];
      let artist = "music";
      try {
        const info = await youtubedl(`https://www.youtube.com/watch?v=${seed}`, { 
            dumpJson: true,
            format: 'bestaudio/best',
            jsRuntimes: 'node',
            extractorArgs: 'youtube:player_client=ios,web;player_skip=webpage,meta'
        });
        artist = info.channel || info.title.split('-')[0] || "music";
      } catch (err) {
        artist = "lofi hiphop"; // Fallback
      }

      const result = await youtubeSearchApi.GetListByKeyword(`${artist} similar music`, false, 10, [{type: 'video'}]);
      const items = result.items
          .filter((item: any) => item.id && !track_ids.includes(item.id))
          .map((item: any) => ({
            id: item.id,
            title: item.title,
            thumbnail: item.thumbnail.thumbnails[item.thumbnail.thumbnails.length - 1]?.url || '',
          }));
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Mix generation failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
