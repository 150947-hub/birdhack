
const express = require("express");

const app = express();

const BIRDHACK_WORKER = "https://birdhack.150947.workers.dev";

app.use(async (req, res) => {
  try {
    const target = new URL(req.originalUrl, BIRDHACK_WORKER);

    const headers = {
      "content-type": req.headers["content-type"] || ""
    };

    // Forward the admin session cookie to Cloudflare.
    if (req.headers.cookie) {
      headers.cookie = req.headers.cookie;
    }

    // Keep Authorization forwarding for compatibility.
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
      if (
        !["content-encoding", "transfer-encoding", "set-cookie"].includes(key)
      ) {
        res.setHeader(key, value);
      }
    });

    // Preserve Set-Cookie headers so the browser receives its session.
    const cookies = response.headers.getSetCookie
      ? response.headers.getSetCookie()
      : response.headers.get("set-cookie");

    if (cookies && cookies.length) {
      res.setHeader("Set-Cookie", cookies);
    }

    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error("BirdHack proxy error:", error);
    res.status(502).send("BirdHack proxy error");
  }
});

app.listen(process.env.PORT || 3000);
