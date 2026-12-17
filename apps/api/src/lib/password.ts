import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const COST: ScryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, COST, (err, key) => (err ? reject(err) : resolve(key))),
  );

/** Stored as "salt:hash", both in base64. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await derive(password, salt)).toString("base64")}`;
}

export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":").map((x) => Buffer.from(x, "base64"));
  return timingSafeEqual(await derive(password, salt), hash);
}
