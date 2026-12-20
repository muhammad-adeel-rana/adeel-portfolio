import { defineConfig } from "@playwright/test";
const port = Number(process.env.TEST_PORT || 3123);
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 1,
  use: {
    baseURL,
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run start -- -p " + port + " -H 127.0.0.1",
    url: baseURL,
    reuseExistingServer: false,
    env: {
      AI_PROVIDER: "local",
      GROQ_API_KEY: "",
      OPENAI_API_KEY: "",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      RESEND_API_KEY: "",
    },
  },
});
