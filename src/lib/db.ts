import { neon } from "@neondatabase/serverless";
import { INITIAL_ADMIN_GUESTS } from "../data/seedGuests";

const GUEST_SEED_KEY = "guests_seed_batch_1";

let schemaReadyPromise: Promise<void> | null = null;

function normalizeEnv(val: string | undefined): string | undefined {
  const trimmed = val?.trim();
  return trimmed ? trimmed : undefined;
}

export function getDatabaseUrl(): string | undefined {
  return (
    normalizeEnv(typeof process !== "undefined" ? process.env.DATABASE_URL : undefined) ??
    normalizeEnv(import.meta.env.DATABASE_URL)
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

export function getAdminPin(): string {
  return (
    normalizeEnv(typeof process !== "undefined" ? process.env.ADMIN_PIN : undefined) ??
    normalizeEnv(import.meta.env.ADMIN_PIN) ??
    normalizeEnv(typeof process !== "undefined" ? process.env.PUBLIC_ADMIN_PIN : undefined) ??
    normalizeEnv(import.meta.env.PUBLIC_ADMIN_PIN) ??
    "Aksara17"
  );
}

export function isAdminAuthorized(request: Request): boolean {
  const provided = request.headers.get("x-admin-pin")?.trim() ?? "";
  return provided.length > 0 && provided === getAdminPin();
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL belum dikonfigurasi.");
  }
  return neon(url);
}

export async function ensureSchema(): Promise<void> {
  if (!schemaReadyPromise) {
    const sql = getSql();
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS guests (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          mode TEXT NOT NULL DEFAULT 'resepsi',
          sent BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS guests_name_lower_idx
        ON guests (LOWER(name))
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS wishes (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          attendance TEXT NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS admin_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      const seededRows = (await sql`
        SELECT key FROM admin_settings WHERE key = ${GUEST_SEED_KEY} LIMIT 1
      `) as Array<{ key: string }>;
      if (seededRows.length === 0) {
        const ids = INITIAL_ADMIN_GUESTS.map((_, i) => `guest-seed-${i + 1}`);
        const names = [...INITIAL_ADMIN_GUESTS];
        const baseMs = Date.now() - INITIAL_ADMIN_GUESTS.length * 1000;
        const timestamps = INITIAL_ADMIN_GUESTS.map((_, i) =>
          new Date(baseMs + (INITIAL_ADMIN_GUESTS.length - i) * 1000).toISOString()
        );
        await sql`
          INSERT INTO guests (id, name, mode, sent, created_at)
          SELECT id, name, 'resepsi', FALSE, created_at
          FROM unnest(
            ${ids}::text[],
            ${names}::text[],
            ${timestamps}::timestamptz[]
          ) AS t(id, name, created_at)
          ON CONFLICT (LOWER(name)) DO NOTHING
        `;
        await sql`
          INSERT INTO admin_settings (key, value)
          VALUES (${GUEST_SEED_KEY}, 'done')
          ON CONFLICT (key) DO NOTHING
        `;
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export function formatJakartaTimestamp(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "00";

  return `${pick("day")}-${pick("month")}-${pick("year")} ${pick("hour")}:${pick("minute")}`;
}
