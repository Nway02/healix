import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { db, userPasswordsTable, usersTable, type User } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { SignInBody, SignUpBody } from "@workspace/api-zod";
import { clearSession, createSession, getSessionId, setSessionCookie } from "../lib/auth";
import { checkPassword, hashPassword } from "../lib/password";

// Email and password accounts for the phone app. Errors are short codes, and the app shows them in the user's language.
const router: IRouter = Router();

const MAX_FAILS = 8;
const LOCK_MINUTES = 15;

/** JSON only. Another website can't send JSON here without permission, so it can't sign people in or out. */
function jsonOnly(req: Request, res: Response, next: NextFunction) {
  if (req.is("application/json")) next();
  else res.status(415).json({ error: "json_only" });
}

/** Slows down one address sending many requests. Counts are per server copy, so account locking below does the main work. */
const hits = new Map<string, { n: number; until: number }>();
function slowDown(req: Request, res: Response, next: NextFunction) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const key = req.ip ?? "?";
  const h = hits.get(key);
  const cur = h && h.until > now ? h : { n: 0, until: now + 10 * 60_000 };
  cur.n++;
  hits.set(key, cur);
  if (cur.n > 40) res.status(429).json({ error: "too_many" });
  else next();
}

async function startSession(res: Response, u: User) {
  const user = { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, profileImageUrl: u.profileImageUrl, profileSetupComplete: u.profileSetupComplete };
  setSessionCookie(res, await createSession({ user, access_token: "" }));
  return { user };
}

router.post("/auth/register", jsonOnly, slowDown, async (req, res) => {
  const input = SignUpBody.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: "invalid" });
    return;
  }
  const { name, email, password } = input.data;
  const hash = await hashPassword(password);
  const user = await db.transaction(async (tx) => {
    const [created] = await tx.insert(usersTable).values({ email, firstName: name }).onConflictDoNothing({ target: usersTable.email }).returning();
    if (created) await tx.insert(userPasswordsTable).values({ userId: created.id, hash });
    return created;
  });
  if (!user) {
    res.status(409).json({ error: "email_used" });
    return;
  }
  res.status(201).json(await startSession(res, user));
});

// A real hash of a random password, so an unknown email takes as long to reject as a wrong password
const decoy = hashPassword(crypto.randomUUID());

router.post("/auth/login", jsonOnly, slowDown, async (req, res) => {
  const input = SignInBody.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: "invalid" });
    return;
  }
  const { email, password } = input.data;
  const [row] = await db
    .select({ user: usersTable, login: userPasswordsTable })
    .from(usersTable)
    .innerJoin(userPasswordsTable, eq(userPasswordsTable.userId, usersTable.id))
    .where(eq(usersTable.email, email));

  if (row?.login.lockedUntil && row.login.lockedUntil > new Date()) {
    res.status(429).json({ error: "too_many" });
    return;
  }
  const ok = await checkPassword(password, row?.login.hash ?? (await decoy));
  if (!row || !ok) {
    if (row) {
      const fails = sql`${userPasswordsTable.failedAttempts} + 1`;
      await db
        .update(userPasswordsTable)
        .set({
          failedAttempts: sql`CASE WHEN ${fails} >= ${MAX_FAILS} THEN 0 ELSE ${fails} END`,
          lockedUntil: sql`CASE WHEN ${fails} >= ${MAX_FAILS} THEN now() + make_interval(mins => ${LOCK_MINUTES}) ELSE NULL END`,
        })
        .where(eq(userPasswordsTable.userId, row.user.id));
    }
    res.status(401).json({ error: "wrong" });
    return;
  }
  if (row.login.failedAttempts) await db.update(userPasswordsTable).set({ failedAttempts: 0, lockedUntil: null }).where(eq(userPasswordsTable.userId, row.user.id));
  res.json(await startSession(res, row.user));
});

router.post("/auth/logout", jsonOnly, async (req, res) => {
  await clearSession(res, getSessionId(req));
  res.json({ user: null });
});

/** Deletes the account and signs it out on every device. */
router.delete("/auth/account", jsonOnly, async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "signed_out" });
    return;
  }
  const { id } = req.user;
  await db.execute(sql`DELETE FROM sessions WHERE sess->'user'->>'id' = ${id}`);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  await clearSession(res);
  res.json({ user: null });
});

export default router;
