import { createServer } from "node:http";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createWriteStream, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const projects = [
  {
    slug: "cactus-garden",
    url: "/viewer/?content=/models/cactus-garden/scene.sog&settings=/models/cactus-garden/settings.json&nofx=1&noui=1&budget=700000",
    output: path.join(publicDir, "models", "cactus-garden", "poster.png")
  },
  {
    slug: "dorfplatz-interlaken",
    url: "/viewer/?content=/models/dorfplatz-interlaken/scene.sog&settings=/models/dorfplatz-interlaken/settings.json&nofx=1&noui=1&budget=700000",
    output: path.join(publicDir, "models", "dorfplatz-interlaken", "poster.png")
  },
  {
    slug: "inside-seem-kirke-denmark",
    url: "/viewer/?content=/models/inside-seem-kirke-denmark/scene.sog&settings=/models/inside-seem-kirke-denmark/settings.json&nofx=1&noui=1&budget=700000",
    output: path.join(publicDir, "models", "inside-seem-kirke-denmark", "poster.png")
  },
  {
    slug: "smart-room-colmap-lfs",
    url: "/viewer/?content=/models/smart-room-colmap-lfs/scene.sog&settings=/models/smart-room-colmap-lfs/settings.json&nofx=1&noui=1&budget=700000",
    output: path.join(publicDir, "models", "smart-room-colmap-lfs", "poster.png")
  }
];

const contentTypes = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".sog": "application/octet-stream",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const servePublic = async () => {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      const pathname = decodeURIComponent(url.pathname);
      const relativePath =
        pathname === "/viewer" || pathname === "/viewer/"
          ? path.join("viewer", "index.html")
          : pathname.replace(/^\/+/, "");
      const filePath = path.resolve(publicDir, relativePath);

      if (!filePath.startsWith(publicDir)) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
      }

      const data = await readFile(filePath);
      response.writeHead(200, {
        "Content-Type": contentTypes[path.extname(filePath)] ?? "application/octet-stream",
        "Cache-Control": "no-cache"
      });
      response.end(data);
    } catch (error) {
      response.writeHead(404);
      response.end("Not found");
    }
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return server;
};

const requestJson = async (url, options = {}) => {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${url}`);
  }
  return response.json();
};

const sendCdp = (socket, method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++sendCdp.id;

    const handleMessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== id) {
        return;
      }

      socket.removeEventListener("message", handleMessage);
      if (message.error) {
        reject(new Error(`${method} failed: ${message.error.message}`));
        return;
      }

      resolve(message.result);
    };

    socket.addEventListener("message", handleMessage);
    socket.send(JSON.stringify({ id, method, params }));
  });
sendCdp.id = 0;

const launchBrowser = async () => {
  if (!existsSync(edgePath)) {
    throw new Error(`Microsoft Edge was not found at ${edgePath}`);
  }

  const profileDir = path.join(tmpdir(), `berl-view-edge-${Date.now()}`);
  const debugPort = 9300 + Math.floor(Math.random() * 400);
  await mkdir(profileDir, { recursive: true });

  const browser = spawn(edgePath, [
    "--headless=new",
    "--disable-gpu-sandbox",
    "--enable-webgl",
    "--hide-scrollbars",
    "--mute-audio",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profileDir}`,
    "about:blank"
  ]);

  browser.stderr.pipe(createWriteStream(path.join(profileDir, "edge.stderr.log")));

  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      await requestJson(`http://127.0.0.1:${debugPort}/json/version`);
      return { browser, debugPort, profileDir };
    } catch {
      await sleep(250);
    }
  }

  browser.kill("SIGKILL");
  throw new Error("Timed out waiting for Edge remote debugging.");
};

const capturePoster = async ({ baseUrl, debugPort, project }) => {
  const target = await requestJson(
    `http://127.0.0.1:${debugPort}/json/new?${encodeURIComponent(`${baseUrl}${project.url}`)}`,
    { method: "PUT" }
  );
  const socket = new WebSocket(target.webSocketDebuggerUrl);

  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  await sendCdp(socket, "Page.enable");
  await sendCdp(socket, "Runtime.enable");
  await sendCdp(socket, "Emulation.setDeviceMetricsOverride", {
    width: 1600,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await sendCdp(socket, "Page.navigate", { url: `${baseUrl}${project.url}` });

  await sleep(22000);
  await sendCdp(socket, "Runtime.evaluate", {
    expression: `
      document.getElementById('loadingWrap')?.remove();
      document.getElementById('controlsWrap')?.remove();
      document.getElementById('infoPanel')?.remove();
      document.getElementById('settingsPanel')?.remove();
      document.documentElement.style.setProperty('--canvas-opacity', '1');
      document.body.style.background = '#050505';
      true;
    `
  });
  await sleep(1200);

  const screenshot = await sendCdp(socket, "Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false
  });

  await writeFile(project.output, Buffer.from(screenshot.data, "base64"));
  socket.close();
};

const server = await servePublic();
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;
const { browser, debugPort, profileDir } = await launchBrowser();
let runError = null;

try {
  for (const project of projects) {
    console.log(`Generating ${project.slug} poster...`);
    await capturePoster({ baseUrl, debugPort, project });
    console.log(`Saved ${path.relative(rootDir, project.output)}`);
  }
} catch (error) {
  runError = error;
} finally {
  server.close();
  browser.kill("SIGKILL");
  await sleep(1000);
  await rm(profileDir, { recursive: true, force: true }).catch(() => undefined);
}

if (runError) {
  throw runError;
}
