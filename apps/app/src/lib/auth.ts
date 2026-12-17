import { useQuery, useQueryClient } from "@tanstack/react-query";

export type User = { id: string; email?: string | null; firstName?: string | null };
/** Error codes from the server, plus "offline" when it can't be reached. */
export class AuthError extends Error {}

async function call(path: string, method = "GET", body?: object): Promise<User | null> {
  let res: Response;
  try {
    res = await fetch(`/api/auth/${path}`, { method, credentials: "same-origin", headers: method === "GET" ? {} : { "content-type": "application/json" }, body: method === "GET" ? undefined : JSON.stringify(body ?? {}) });
  } catch {
    throw new AuthError("offline");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AuthError(data.error ?? "server");
  return data.user ?? null;
}

const KEY = ["auth"];
export function useAuth() {
  const qc = useQueryClient();
  const { data: user = null } = useQuery({ queryKey: KEY, queryFn: () => call("user"), staleTime: 5 * 60_000 });
  const run = async (...args: Parameters<typeof call>) => {
    const next = await call(...args);
    await qc.cancelQueries({ queryKey: KEY });
    qc.setQueryData(KEY, next);
  };
  return {
    user,
    signIn: (email: string, password: string) => run("login", "POST", { email, password }),
    signUp: (name: string, email: string, password: string) => run("register", "POST", { name, email, password }),
    signOut: () => run("logout", "POST"),
    deleteAccount: () => run("account", "DELETE"),
  };
}

/** The sign-in page opens by itself only the first time. After that, people reach it from My Health. */
const SEEN = "healix.welcome.v1";
let seen = false;
export const welcomed = () => {
  try { return seen || !!localStorage.getItem(SEEN); } catch { return seen; }
};
export const setWelcomed = () => {
  seen = true;
  try { localStorage.setItem(SEEN, "1"); } catch { /* private browsing: remembered until the app is closed */ }
};
