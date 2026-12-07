
const express = require("express");

const app = express();

const BIRDHACK_WORKER = "https://YOUR-BIRDHACK-WORKER.workers.dev";

app.use(async (req, res) => {
  try {
    const target = new URL(req.originalUrl, BIRDHACK_WORKER);

    const response = await fetch(target, {
      method: req.method,
      headers: {
        "content-type": req.headers["content-type"] || ""
      },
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
    res.status(502).send("BirdHack proxy error");
  }
});

app.listen(process.env.PORT || 3000);
