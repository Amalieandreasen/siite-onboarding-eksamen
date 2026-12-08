import "express-session";

// udvider express-sessions type, så req.session.userID og role er kendt af TypeScript
declare module "express-session" {
  interface SessionData {
    userId: number;
    role: "employee" | "admin";
    departmentId: number;
    quiz?: { moduleId: number; questionIds: number[] };
  }
}
