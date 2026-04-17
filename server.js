const fs = require("fs");
const http = require("http");
const path = require("path");
const express = require("express");
const multer = require("multer");
const WebSocket = require("ws");

const app = express();
const port = process.env.PORT || 3000;
const publicDir = path.join(__dirname, "public");
const uploadsDir = path.join(publicDir, "uploads");
const galleryFile = path.join(publicDir, "gallery.json");
const viewerPassword = process.env.VIEWER_PASSWORD || "";
const adminPassword = process.env.ADMIN_PASSWORD || "";

fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadsDir);
  },
  filename: (_req, file, callback) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "-");
    callback(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 8 * 1024 * 1024
  },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype.startsWith("image/")) {
      callback(null, true);
      return;
    }

    callback(new Error("Only image files are allowed."));
  }
});

function unauthorized(res, realm, message) {
  res.set("WWW-Authenticate", `Basic realm="${realm}"`);
  res.status(401).send(message);
}

function getPasswordFromHeader(req) {
  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");

  if (scheme !== "Basic" || !encoded) {
    return null;
  }

  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separatorIndex = decoded.indexOf(":");
  return separatorIndex >= 0 ? decoded.slice(separatorIndex + 1) : "";
}

function requireViewerAuth(req, res, next) {
  if (!viewerPassword) {
    res.status(500).send("VIEWER_PASSWORD is not set on the server.");
    return;
  }

  const password = getPasswordFromHeader(req);

  if (password === null) {
    unauthorized(res, "Friends Gallery", "Viewer password required.");
    return;
  }

  if (password !== viewerPassword) {
    unauthorized(res, "Friends Gallery", "Incorrect viewer password.");
    return;
  }

  next();
}

function requireAdminAuth(req, res, next) {
  if (!adminPassword) {
    res.status(500).send("ADMIN_PASSWORD is not set on the server.");
    return;
  }

  const password = getPasswordFromHeader(req);

  if (password === null) {
    unauthorized(res, "Private Upload Area", "Admin password required.");
    return;
  }

  if (password !== adminPassword) {
    unauthorized(res, "Private Upload Area", "Incorrect admin password.");
    return;
  }

  next();
}

app.use(express.urlencoded({ extended: true }));

app.use("/admin.html", requireAdminAuth);
app.use("/admin.js", requireAdminAuth);
app.use("/api/photos", (req, res, next) => {
  if (req.method === "POST") {
    requireAdminAuth(req, res, next);
    return;
  }

  requireViewerAuth(req, res, next);
});
app.use((req, res, next) => {
  if (req.path === "/health") {
    next();
    return;
  }

  requireViewerAuth(req, res, next);
});

app.use(express.static(publicDir));

function readGallery() {
  try {
    const raw = fs.readFileSync(galleryFile, "utf8");
    return JSON.parse(raw);
  } catch (_error) {
    return [];
  }
}

function writeGallery(photos) {
  fs.writeFileSync(galleryFile, JSON.stringify(photos, null, 2) + "\n", "utf8");
}

app.get("/api/photos", (_req, res) => {
  res.json(readGallery());
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

function broadcast(payload) {
  const message = JSON.stringify(payload);

  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

app.post("/api/photos", upload.single("photo"), (req, res) => {
  const name = (req.body.name || "").trim();
  const caption = (req.body.caption || "").trim();

  if (!name) {
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }

    res.status(400).json({ error: "Name is required." });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: "Please choose an image file." });
    return;
  }

  const photos = readGallery();
  const photo = {
    id: `${Date.now()}`,
    name,
    caption,
    imageUrl: `/uploads/${req.file.filename}`
  };

  photos.unshift(photo);
  writeGallery(photos);

  broadcast({
    type: "gallery-updated",
    photos
  });

  res.status(201).json(photo);
});

app.use((error, _req, res, _next) => {
  res.status(400).json({
    error: error.message || "Something went wrong during upload."
  });
});

wss.on("connection", (socket) => {
  socket.send(
    JSON.stringify({
      type: "welcome",
      message: "Connected to the photo showcase server."
    })
  );

  socket.send(
    JSON.stringify({
      type: "gallery-updated",
      photos: readGallery()
    })
  );

  broadcast({
    type: "presence",
    count: wss.clients.size
  });

  socket.on("close", () => {
    broadcast({
      type: "presence",
      count: wss.clients.size
    });
  });
});

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
