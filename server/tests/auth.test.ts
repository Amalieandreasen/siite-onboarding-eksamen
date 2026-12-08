import { requireAuth, requireAdmin } from "../src/middleware/auth";

// Laver et falsk res-objekt, så vi kan se, hvilken status der blev sat
function mockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("requireAuth", () => {
  it("giver 401 uden login", () => {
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
    expect(next).toHaveBeenCalled();
  });
});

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
