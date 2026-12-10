// Route-tests af CSRF-beskyttelsen.
// Supertest sender rigtige HTTP-kald ind i Express-appen uden at starte en server på en port,
// så kaldet går gennem al middleware som i virkeligheden.
import request from "supertest";
import { createApp } from "../src/app";

// Testene bruger en ugyldig email, så kaldet stopper ved valideringen
// og aldrig rører databasen eller sender mails.
const app = createApp();

describe("CSRF-header", () => {
  it("afviser POST uden header med 403", async () => {
    // await, fordi kaldet er asynkront. res er svaret fra serveren
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "ikke-en-email" }); // send = request body
    expect(res.status).toBe(403);
  });

  it("afviser POST med forkert værdi i headeren med 403", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "noget-andet") // set = sætter en header
      .send({ email: "ikke-en-email" });
    expect(res.status).toBe(403);
  });

  // 400 betyder, at CSRF-tjekket blev bestået, og zod afviste emailen.
  // Så ved vi, at kaldet kom forbi CSRF-middlewaren
  it("slipper POST med header igennem til validering (400)", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ email: "ikke-en-email" });
    expect(res.status).toBe(400);
  });

  // GET ændrer ikke data, så den behøver ikke CSRF-beskyttelse
  it("kræver ikke header på GET", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
  });
});
