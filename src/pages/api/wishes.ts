import type { APIRoute } from "astro";
import {
  ensureSchema,
  formatJakartaTimestamp,
  getSql,
  isDatabaseConfigured,
  jsonResponse,
} from "../../lib/db";

export const prerender = false;

type WishRow = {
  id: string;
  name: string;
  attendance: string;
  message: string;
  created_at: string;
};

function mapWishRow(row: WishRow) {
  return {
    id: row.id,
    name: row.name,
    attendance: row.attendance === "Tidak Hadir" ? "Tidak Hadir" : "Hadir",
    message: row.message,
    createdAt: formatJakartaTimestamp(row.created_at),
  };
}

export const GET: APIRoute = async () => {
  if (!isDatabaseConfigured()) {
    return jsonResponse({ configured: false, wishes: [] });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT id, name, attendance, message, created_at
      FROM wishes
      ORDER BY created_at DESC
    `) as WishRow[];
    return jsonResponse({ configured: true, wishes: rows.map(mapWishRow) });
  } catch (error) {
    console.error("GET /api/wishes error:", error);
    return jsonResponse({ error: "Gagal memuat ucapan." }, 500);
  }
};

export const POST: APIRoute = async ({ request }) => {
  if (!isDatabaseConfigured()) {
    return jsonResponse({ configured: false, error: "DATABASE_URL belum dikonfigurasi." }, 503);
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      attendance?: string;
      message?: string;
    };
    const cleanName = String(body?.name ?? "")
      .trim()
      .replace(/[<>]/g, "")
      .slice(0, 80);
    const cleanMessage = String(body?.message ?? "")
      .trim()
      .replace(/[<>]/g, "")
      .slice(0, 500);
    const attendance = body?.attendance === "Tidak Hadir" ? "Tidak Hadir" : "Hadir";

    if (!cleanName || !cleanMessage) {
      return jsonResponse({ error: "Nama dan ucapan wajib diisi." }, 400);
    }

    await ensureSchema();
    const sql = getSql();
    const id = `wish-${crypto.randomUUID()}`;
    const inserted = (await sql`
      INSERT INTO wishes (id, name, attendance, message)
      VALUES (${id}, ${cleanName}, ${attendance}, ${cleanMessage})
      RETURNING id, name, attendance, message, created_at
    `) as WishRow[];

    return jsonResponse({ configured: true, wish: mapWishRow(inserted[0]) }, 201);
  } catch (error) {
    console.error("POST /api/wishes error:", error);
    return jsonResponse({ error: "Gagal menyimpan ucapan." }, 500);
  }
};
