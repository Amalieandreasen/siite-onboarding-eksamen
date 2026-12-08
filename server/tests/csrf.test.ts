import request from "supertest";
import { createApp } from "../src/app";

// Testene bruger en ugyldig email, så kaldet stopper ved valideringen
// og aldrig rører databasen eller sender mails.
const app = createApp();

describe("CSRF-header", () => {
  it("afviser POST uden header med 403", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "ikke-en-email" });
    expect(res.status).toBe(403);
  });

  it("afviser POST med forkert værdi i headeren med 403", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "noget-andet")
      .send({ email: "ikke-en-email" });
    expect(res.status).toBe(403);
  });

  it("slipper POST med header igennem til validering (400)", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ email: "ikke-en-email" });
    expect(res.status).toBe(400);
  });

  it("kræver ikke header på GET", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
  });
});
