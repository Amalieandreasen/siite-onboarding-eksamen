// Unit tests af middlewaren requireAuth og requireAdmin.
// Funktionerne kaldes direkte med falske req, res og next, så der er ingen server og ingen database.
import { requireAuth, requireAdmin } from "../src/middleware/auth";

// Laver et falsk res-objekt, så vi kan se, hvilken status der blev sat
// jest.fn() er en falsk funktion, der husker, om og hvordan den blev kaldt.
// mockReturnValue(res) gør, at res.status(401).json(...) kan kædes som i Express
function mockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

// describe samler tests om det samme. it er en enkelt test.
// Hver test følger samme mønster: lav input, kald funktionen, tjek resultatet med expect
describe("requireAuth", () => {
  it("giver 401 uden login", () => {
    // En session uden userId svarer til en bruger, der ikke er logget ind
    const req: any = { session: {} };
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("slipper igennem med login", () => {
    const req: any = { session: { userId: 1, role: "employee" } };
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    // next() betyder, at middlewaren sender kaldet videre til routen
    expect(next).toHaveBeenCalled();
  });
});

// 401 = ikke logget ind. 403 = logget ind, men har ikke rettighed
describe("requireAdmin", () => {
  it("giver 401 uden login", () => {
    const req: any = { session: {} };
    const res = mockRes();
    const next = jest.fn();
    requireAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("giver 403 til medarbejder", () => {
    const req: any = { session: { userId: 2, role: "employee" } };
    const res = mockRes();
    const next = jest.fn();
    requireAdmin(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("slipper admin igennem", () => {
    const req: any = { session: { userId: 1, role: "admin" } };
    const res = mockRes();
    const next = jest.fn();
    requireAdmin(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});
