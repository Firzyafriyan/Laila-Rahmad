import type { APIRoute } from "astro";
import {
  ensureSchema,
  getSql,
  isAdminAuthorized,
  isDatabaseConfigured,
  jsonResponse,
} from "../../../lib/db";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: "Akses ditolak." }, 401);
  }
  if (!isDatabaseConfigured()) {
    return jsonResponse({ configured: false, templates: {} });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT key, value
      FROM admin_settings
      WHERE key IN ('tpl_resepsi', 'tpl_akad_resepsi')
    `) as Array<{ key: string; value: string }>;

    const templates: Record<string, string> = {};
    for (const row of rows) {
      if (row.key === "tpl_resepsi") templates.resepsi = row.value;
      if (row.key === "tpl_akad_resepsi") templates.akad_resepsi = row.value;
    }

    return jsonResponse({ configured: true, templates });
  } catch (error) {
    console.error("GET /api/admin/templates error:", error);
    return jsonResponse({ error: "Gagal memuat template." }, 500);
  }
};

export const PUT: APIRoute = async ({ request }) => {
  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: "Akses ditolak." }, 401);
  }
  if (!isDatabaseConfigured()) {
    return jsonResponse({ error: "DATABASE_URL belum dikonfigurasi." }, 503);
  }

  try {
    const body = (await request.json()) as { mode?: string; value?: string };
    const key = body?.mode === "akad_resepsi" ? "tpl_akad_resepsi" : "tpl_resepsi";
    const value = String(body?.value ?? "");

    await ensureSchema();
    const sql = getSql();
    await sql`
      INSERT INTO admin_settings (key, value, updated_at)
      VALUES (${key}, ${value}, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
    return jsonResponse({ ok: true });
  } catch (error) {
    console.error("PUT /api/admin/templates error:", error);
    return jsonResponse({ error: "Gagal menyimpan template." }, 500);
  }
};
