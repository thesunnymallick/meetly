// Production server: the built app from dist/, plus the call token endpoint.
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sirv from "sirv";
import { createTokenHandler } from "./token.js";

const envFile = fileURLToPath(new URL("../.env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const handleToken = createTokenHandler(process.env);
const serveApp = sirv(fileURLToPath(new URL("../dist", import.meta.url)), {
  single: true,
  setHeaders: (res, path) =>
    res.setHeader(
      "Cache-Control",
      path.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache"
    ),
});

const port = process.env.PORT || 3000;
createServer((req, res) => {
  if (req.url.split("?")[0] === "/api/token") return handleToken(req, res);
  return serveApp(req, res, () => {
    res.statusCode = 404;
    res.end("Not found");
  });
}).listen(port, () => console.log(`Meetly is running on port ${port}`));
