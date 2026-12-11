const { request, connect, disconnect } = require("./helpers");

let app;
let previousClientUrl;

beforeAll(async () => {
  await connect("cors");
  previousClientUrl = process.env.CLIENT_URL;
  process.env.CLIENT_URL = "https://agro-link-nu.vercel.app/";
  const { createApp } = require("../src/app");
  app = createApp().app;
});

afterAll(async () => {
  if (previousClientUrl === undefined) {
    delete process.env.CLIENT_URL;
  } else {
    process.env.CLIENT_URL = previousClientUrl;
  }
  await disconnect();
});

describe("CORS configuration for Vercel + Render", () => {
  test("allows configured CLIENT_URL even when CLIENT_URL has a trailing slash", async () => {
    const res = await request(app)
      .options("/api/auth/login")
      .set("Origin", "https://agro-link-nu.vercel.app")
      .set("Access-Control-Request-Method", "POST");

    expect(res.statusCode).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe("https://agro-link-nu.vercel.app");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  test("allows Vercel deployment preview origins", async () => {
    const res = await request(app)
      .get("/api/health")
      .set("Origin", "https://agro-link-nu-git-main.vercel.app");

    expect(res.statusCode).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe("https://agro-link-nu-git-main.vercel.app");
  });
});
