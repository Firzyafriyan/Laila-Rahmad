import type { APIRoute } from "astro";
import {
  ensureSchema,
  formatJakartaTimestamp,
  getSql,
  isAdminAuthorized,
  isDatabaseConfigured,
  jsonResponse,
} from "../../lib/db";

export const prerender = false;

type GuestRow = {
  id: string;
  name: string;
  mode: string;
  sent: boolean;
  created_at: string;
};

function mapGuestRow(row: GuestRow) {
  return {
    id: row.id,
    name: row.name,
    mode: row.mode === "akad_resepsi" ? "akad_resepsi" : "resepsi",
    sent: Boolean(row.sent),
    createdAt: formatJakartaTimestamp(row.created_at),
  };
}

export const GET: APIRoute = async ({ request }) => {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: "Akses ditolak." }, 401);
  }
  if (!isDatabaseConfigured()) {
    return jsonResponse(
      { error: "DATABASE_URL belum dikonfigurasi.", configured: false, guests: [] },
      503
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT id, name, mode, sent, created_at
      FROM guests
      ORDER BY created_at DESC
    `) as GuestRow[];
    return jsonResponse({ configured: true, guests: rows.map(mapGuestRow) });
  } catch (error) {
    console.error("GET /api/guests error:", error);
    return jsonResponse({ error: "Gagal mengambil data tamu dari database." }, 500);
  }
};

export const POST: APIRoute = async ({ request }) => {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: "Akses ditolak." }, 401);
  }
  if (!isDatabaseConfigured()) {
    return jsonResponse({ error: "DATABASE_URL belum dikonfigurasi." }, 503);
  }

  try {
    const body = (await request.json()) as { names?: unknown; mode?: string };
    const mode = body?.mode === "akad_resepsi" ? "akad_resepsi" : "resepsi";
    const rawNames = Array.isArray(body?.names) ? body.names : [];

    const seen = new Set<string>();
    const cleanNames: string[] = [];
    for (const item of rawNames) {
      const clean = String(item ?? "")
        .trim()
        .replace(/[<>]/g, "")
        .slice(0, 80);
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      cleanNames.push(clean);
    }

    if (cleanNames.length === 0) {
      return jsonResponse({ error: "Masukkan minimal 1 nama tamu." }, 400);
    }

    await ensureSchema();
    const sql = getSql();
    let insertedCount = 0;

    for (const name of cleanNames) {
      const id = `guest-${crypto.randomUUID()}`;
      const inserted = (await sql`
        INSERT INTO guests (id, name, mode, sent)
        VALUES (${id}, ${name}, ${mode}, FALSE)
        ON CONFLICT (LOWER(name)) DO NOTHING
        RETURNING id
      `) as Array<{ id: string }>;
      if (inserted.length > 0) {
        insertedCount += 1;
      }
    }

    const rows = (await sql`
      SELECT id, name, mode, sent, created_at
      FROM guests
      ORDER BY created_at DESC
    `) as GuestRow[];

    return jsonResponse({
      insertedCount,
      guests: rows.map(mapGuestRow),
    });
  } catch (error) {
    console.error("POST /api/guests error:", error);
    return jsonResponse({ error: "Gagal menyimpan tamu ke database." }, 500);
  }
};

export const PATCH: APIRoute = async ({ request }) => {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: "Akses ditolak." }, 401);
  }
  if (!isDatabaseConfigured()) {
    return jsonResponse({ error: "DATABASE_URL belum dikonfigurasi." }, 503);
  }

  try {
    const body = (await request.json()) as { id?: string; sent?: boolean };
    const id = String(body?.id ?? "").trim();
    if (!id || typeof body?.sent !== "boolean") {
      return jsonResponse({ error: "Parameter id dan sent wajib diisi." }, 400);
    }

    await ensureSchema();
    const sql = getSql();
    const updated = (await sql`
      UPDATE guests
      SET sent = ${body.sent}
      WHERE id = ${id}
      RETURNING id, name, mode, sent, created_at
    `) as GuestRow[];

    if (updated.length === 0) {
      return jsonResponse({ error: "Data tamu tidak ditemukan." }, 404);
    }

    return jsonResponse({ guest: mapGuestRow(updated[0]) });
  } catch (error) {
    console.error("PATCH /api/guests error:", error);
    return jsonResponse({ error: "Gagal memperbarui status tamu." }, 500);
  }
};

export const DELETE: APIRoute = async ({ request, url }) => {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: "Akses ditolak." }, 401);
  }
  if (!isDatabaseConfigured()) {
    return jsonResponse({ error: "DATABASE_URL belum dikonfigurasi." }, 503);
  }

  try {
    const id = url.searchParams.get("id")?.trim() ?? "";
    if (!id) {
      return jsonResponse({ error: "Parameter id wajib diisi." }, 400);
    }

    await ensureSchema();
    const sql = getSql();
    await sql`DELETE FROM guests WHERE id = ${id}`;
    return jsonResponse({ ok: true });
  } catch (error) {
    console.error("DELETE /api/guests error:", error);
    return jsonResponse({ error: "Gagal menghapus tamu." }, 500);
  }
};
