import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const serveViewerIndex = (rootDir, outputDir = "public") => ({
  name: "serve-viewer-index",
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const pathname = request.url?.split("?")[0];

      const isViewerDocument =
        pathname === "/viewer" ||
        pathname === "/viewer/" ||
        (pathname?.startsWith("/viewer/") && !path.extname(pathname));

      if (!isViewerDocument) {
        next();
        return;
      }

      const html = readFileSync(path.resolve(rootDir, "public", "viewer", "index.html"), "utf8");
      response.setHeader("Content-Type", "text/html");
      response.end(html);
    });
  },
  configurePreviewServer(server) {
    server.middlewares.use((request, response, next) => {
      const pathname = request.url?.split("?")[0];

      const isViewerDocument =
        pathname === "/viewer" ||
        pathname === "/viewer/" ||
        (pathname?.startsWith("/viewer/") && !path.extname(pathname));

      if (!isViewerDocument) {
        next();
        return;
      }

      const html = readFileSync(path.resolve(rootDir, outputDir, "viewer", "index.html"), "utf8");
      response.setHeader("Content-Type", "text/html");
      response.end(html);
    });
  }
});

export default defineConfig({
  plugins: [serveViewerIndex(__dirname, "dist"), react(), tailwindcss()],
  resolve: {
    preserveSymlinks: true,
    alias: {
      "@": path.resolve(__dirname)
    }
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html")
      }
    }
  }
});
