import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv, type Plugin } from "vite";

// Serves api/diagnose.ts during `npm run dev`, same handler Vercel runs in production
function devApi(): Plugin {
  return {
    name: "dev-api",
    configureServer(server) {
      server.middlewares.use("/api/diagnose", async (req, res) => {
        try {
          const mod = await server.ssrLoadModule("/api/diagnose.ts");
          const handler = mod[req.method ?? ""];
          if (typeof handler !== "function") {
            res.statusCode = 405;
            res.end();
            return;
          }

          req.setEncoding("utf8");
          let raw = "";
          for await (const chunk of req) raw += chunk;

          const hasBody = req.method !== "GET" && req.method !== "HEAD";
          const request = new Request("http://localhost/api/diagnose", {
            method: req.method,
            headers: {
              "content-type": req.headers["content-type"] ?? "application/json",
            },
            body: hasBody ? raw : undefined,
          });

          const response: Response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (err) {
          console.error(err);
          res.statusCode = 500;
          res.end("Dev API error");
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  process.env.GEMINI_API_KEY ??= env.GEMINI_API_KEY;

  return {
    plugins: [react(), tailwindcss(), devApi()],
  };
});
