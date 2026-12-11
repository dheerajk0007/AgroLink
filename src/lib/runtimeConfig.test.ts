import { describe, expect, it } from "vitest";
import { API_REQUEST_TIMEOUT_MS, resolveApiBaseUrl, resolveSocketBaseUrl } from "@/lib/runtimeConfig";

describe("runtimeConfig", () => {
  it("ignores placeholder backend URLs and resolves Render backend cleanly", () => {
    const placeholderEnv = {
      VITE_API_URL: "https://your-backend-domain.com/api",
      VITE_SERVER_URL: "https://agrolink-ssii.onrender.com",
    };

    expect(resolveApiBaseUrl(placeholderEnv)).toBe("https://agrolink-ssii.onrender.com/api");
    expect(resolveSocketBaseUrl(placeholderEnv)).toBe("https://agrolink-ssii.onrender.com");
  });

  it("normalizes explicit API and socket URLs regardless of /api suffix or trailing slash", () => {
    expect(resolveApiBaseUrl({ VITE_API_URL: "https://api.example.com/" })).toBe("https://api.example.com/api");
    expect(resolveApiBaseUrl({ VITE_API_URL: "https://api.example.com/api/" })).toBe("https://api.example.com/api");
    expect(resolveSocketBaseUrl({ VITE_API_URL: "https://api.example.com/api/" })).toBe("https://api.example.com");
  });

  it("allows enough timeout for Render cold-start wakeups", () => {
    expect(API_REQUEST_TIMEOUT_MS).toBeGreaterThanOrEqual(45000);
  });
});
