type StorageEnvironment = {
  [name: string]: string | undefined;
  BOOK_DATABASE_URL?: string;
  BOOK_PATH?: string;
  DATABASE_URL?: string;
  VERCEL?: string;
};

// Only opt into a generic DATABASE_URL for a Neon attachment on Vercel.
// A dedicated project URL always takes precedence over marketplace defaults.
export function storageUrl(env: StorageEnvironment) {
  if (env.BOOK_PATH === ":memory:") return;
  const raw = env.BOOK_DATABASE_URL || (env.VERCEL === "1" && env.DATABASE_URL);
  if (!raw) return;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw Error("Invalid guestbook database configuration");
  }
  if (!["postgresql:", "postgres:"].includes(url.protocol))
    throw Error("PostgreSQL is required");
  if (url.hostname.toLowerCase().endsWith(".neon.tech")) {
    url.searchParams.set("sslmode", "verify-full");
    return url.href;
  }
  return env.BOOK_DATABASE_URL;
}
