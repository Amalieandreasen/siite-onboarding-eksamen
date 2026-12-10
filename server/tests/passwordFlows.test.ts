import request from "supertest";
import { createApp } from "../src/app";
import { sendMail } from "../src/services/mailService";
import {
  consumePasswordToken,
  createPasswordToken,
} from "../src/services/tokenService";
import {
  activateUser,
  deleteUserSessions,
  findUserByEmail,
  findUserById,
  setPassword,
} from "../src/services/userService";
import type { UserRow } from "../src/types/user";

// Services mockes, så testene ikke rører databasen eller sender rigtige mails.
// Testene tjekker routens logik: validering, statuskoder og hvilke funktioner der kaldes.
// jest.mock udskifter alle funktioner i filen med falske jest.fn()-funktioner
// i hver test bestemmer vi selv, hvad de falske funktioner svarer
// clearMocks: true i jest.config nulstiller dem før hver test
// så et kald i en test ikke tæller med i den næste
jest.mock("../src/services/mailService");
jest.mock("../src/services/tokenService");
jest.mock("../src/services/userService");

const app = createApp();

// Gyldigt token-format: 64 hex-tegn (32 tilfældige bytes)
const VALID_TOKEN = "a".repeat(64);
const VALID_PASSWORD = "et-langt-password-123";

// Fiktiv testbruger
const activeUser: UserRow = {
  id: 1,
  name: "Test Testesen",
  email: "test@example.com",
  password_hash: "hash",
  role: "employee",
  department_id: 1,
  language: "en",
  status: "active",
};

// forgot-password sender mailen uden at vente på den, så vi venter én runde,
// før vi tjekker, om sendMail blev kaldt
// vent et øjeblik før du tjekker sendMail
const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

describe("POST /api/auth/forgot-password", () => {
  it("sender mail med link til en aktiv bruger", async () => {
    // lad som om databasen finder brugeren og laver et token.
    // mockResolvedValue, fordi funktionerne er async og returnerer et Promise
    jest.mocked(findUserByEmail).mockResolvedValue(activeUser);
    jest.mocked(createPasswordToken).mockResolvedValue(VALID_TOKEN);

    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ email: activeUser.email });
    await flushPromises();

    expect(res.status).toBe(204);
    expect(createPasswordToken).toHaveBeenCalledWith(activeUser.id, "reset");
    expect(sendMail).toHaveBeenCalledTimes(1);
    // mock.calls[0][0] = første argument i første kald, altså mail-objektet
    const mail = jest.mocked(sendMail).mock.calls[0][0];
    expect(mail.to).toBe(activeUser.email);
    expect(mail.text).toContain(`/reset-password?token=${VALID_TOKEN}`);
  });

  it("svarer 204 uden mail, når emailen ikke findes", async () => {
    jest.mocked(findUserByEmail).mockResolvedValue(null);

    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ email: "findes.ikke@example.com" });
    await flushPromises();

    // Samme svar som ovenfor, så man ikke kan se, om emailen findes
    expect(res.status).toBe(204);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("sender ikke mail til en offboardet bruger", async () => {
    jest
      .mocked(findUserByEmail)
      .mockResolvedValue({ ...activeUser, status: "offboarded" });

    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ email: activeUser.email });
    await flushPromises();

    expect(res.status).toBe(204);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("giver 400 ved ugyldig email", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ email: "ikke-en-email" });

    expect(res.status).toBe(400);
    expect(findUserByEmail).not.toHaveBeenCalled();
  });
});

describe("POST /api/auth/reset-password", () => {
  it("sætter nyt password og logger brugeren ud overalt", async () => {
    jest.mocked(consumePasswordToken).mockResolvedValue(activeUser.id);
    jest.mocked(findUserById).mockResolvedValue(activeUser);

    const res = await request(app)
      .post("/api/auth/reset-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: VALID_TOKEN, password: VALID_PASSWORD });

    expect(res.status).toBe(204);
    // Tjekker at routen gjorde de rigtige ting i rigtig rækkefølge:
    // brugte tokenet, satte nyt password og loggede brugeren ud overalt
    expect(consumePasswordToken).toHaveBeenCalledWith(VALID_TOKEN, "reset");
    expect(setPassword).toHaveBeenCalledWith(activeUser.id, VALID_PASSWORD);
    expect(deleteUserSessions).toHaveBeenCalledWith(activeUser.id);
  });

  it("giver 400 ved ugyldigt eller udløbet token", async () => {
    jest.mocked(consumePasswordToken).mockResolvedValue(null);

    const res = await request(app)
      .post("/api/auth/reset-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: VALID_TOKEN, password: VALID_PASSWORD });

    expect(res.status).toBe(400);
    expect(setPassword).not.toHaveBeenCalled();
  });

  it("giver 400, hvis brugeren er offboardet", async () => {
    jest.mocked(consumePasswordToken).mockResolvedValue(activeUser.id);
    jest
      .mocked(findUserById)
      .mockResolvedValue({ ...activeUser, status: "offboarded" });

    const res = await request(app)
      .post("/api/auth/reset-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: VALID_TOKEN, password: VALID_PASSWORD });

    expect(res.status).toBe(400);
    expect(setPassword).not.toHaveBeenCalled();
  });

  it("afviser password under 15 tegn uden at bruge tokenet", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: VALID_TOKEN, password: "for-kort" });

    expect(res.status).toBe(400);
    expect(consumePasswordToken).not.toHaveBeenCalled();
  });

  it("afviser token i forkert format", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: "abc", password: VALID_PASSWORD });

    expect(res.status).toBe(400);
    expect(consumePasswordToken).not.toHaveBeenCalled();
  });
});

// Samme mønster som reset-password, men tokenet er af typen "invitation",
// og kontoen aktiveres i stedet for at få nyt password
describe("POST /api/auth/accept-invitation", () => {
  it("aktiverer kontoen med gyldigt token", async () => {
    jest.mocked(consumePasswordToken).mockResolvedValue(activeUser.id);
    jest.mocked(activateUser).mockResolvedValue(true);

    const res = await request(app)
      .post("/api/auth/accept-invitation")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: VALID_TOKEN, password: VALID_PASSWORD });

    expect(res.status).toBe(204);
    expect(consumePasswordToken).toHaveBeenCalledWith(
      VALID_TOKEN,
      "invitation",
    );
    expect(activateUser).toHaveBeenCalledWith(activeUser.id, VALID_PASSWORD);
  });

  it("giver 400 ved ugyldigt eller udløbet token", async () => {
    jest.mocked(consumePasswordToken).mockResolvedValue(null);

    const res = await request(app)
      .post("/api/auth/accept-invitation")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: VALID_TOKEN, password: VALID_PASSWORD });

    expect(res.status).toBe(400);
    expect(activateUser).not.toHaveBeenCalled();
  });

  it("giver 400, hvis kontoen allerede er aktiveret", async () => {
    jest.mocked(consumePasswordToken).mockResolvedValue(activeUser.id);
    // activateUser virker kun på status 'invited'
    jest.mocked(activateUser).mockResolvedValue(false);

    const res = await request(app)
      .post("/api/auth/accept-invitation")
      .set("X-Requested-With", "XMLHttpRequest")
      .send({ token: VALID_TOKEN, password: VALID_PASSWORD });

    expect(res.status).toBe(400);
  });
});
