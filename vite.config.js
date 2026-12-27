import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { createTokenHandler } from "./server/token.js";

// Runs the call token endpoint inside `npm run dev`, so one command is enough.
const tokenApi = (env) => ({
  name: "meetly-token-api",
  configureServer(server) {
    server.middlewares.use("/api/token", createTokenHandler(env));
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tokenApi(loadEnv(mode, process.cwd(), ""))],
  server: {
    port: 3000,
  },
}));
