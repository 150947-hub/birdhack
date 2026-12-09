
const express = require("express");

const app = express();

const BIRDHACK_WORKER = "https://birdhack.150947.workers.dev";

app.use(async (req, res) => {
  try {
    const target = new URL(req.originalUrl, BIRDHACK_WORKER);

    const headers = {
      "content-type": req.headers["content-type"] || ""
    };

    // Forward Basic Authentication credentials to Cloudflare.
    if (req.headers.authorization) {
      headers.authorization = req.headers.authorization;
    }

    const response = await fetch(target, {
      method: req.method,
      headers,
      body: ["GET", "HEAD"].includes(req.method)
        ? undefined
        : req
    });

    res.status(response.status);

    response.headers.forEach((value, key) => {
      if (!["content-encoding", "transfer-encoding"].includes(key)) {
        res.setHeader(key, value);
      }
    });

    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error("BirdHack proxy error:", error);
    res.status(502).send("BirdHack proxy error");
  }
});

app.listen(process.env.PORT || 3000);
