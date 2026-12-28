import { it, expect } from "vitest";
import { storageUrl } from "../../src/server/storage";
it("uses the Vercel Neon attachment with certificate verification", () => {
  const DATABASE_URL =
    "postgresql://example@ep-sample-pooler.region.aws.neon.tech/portfolio?sslmode=require&channel_binding=require";
  const url = new URL(storageUrl({ VERCEL: "1", DATABASE_URL })!);
  expect(url.searchParams.get("sslmode")).toBe("verify-full");
  expect(url.searchParams.get("channel_binding")).toBe("require");
  expect(storageUrl({ DATABASE_URL })).toBeUndefined();
  expect(
    storageUrl({
      VERCEL: "1",
      DATABASE_URL: "postgresql://localhost/unrelated",
    }),
  ).toBeUndefined();
  expect(
    storageUrl({ VERCEL: "1", DATABASE_URL, BOOK_PATH: ":memory:" }),
  ).toBeUndefined();
  expect(
    storageUrl({
      VERCEL: "1",
      DATABASE_URL,
      BOOK_DATABASE_URL: "postgresql://localhost/specific",
    }),
  ).toBe("postgresql://localhost/specific");
});
