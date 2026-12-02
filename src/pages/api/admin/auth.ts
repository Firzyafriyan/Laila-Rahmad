import type { APIRoute } from "astro";
import { getAdminPin, isDatabaseConfigured, jsonResponse } from "../../../lib/db";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as { pin?: string };
    const provided = String(body?.pin ?? "").trim();

    if (!provided || provided !== getAdminPin()) {
      return jsonResponse({ ok: false, error: "Sandi salah. Silakan coba lagi." }, 401);
    }

    return jsonResponse({
      ok: true,
      databaseConfigured: isDatabaseConfigured(),
    });
  } catch {
    return jsonResponse({ ok: false, error: "Permintaan tidak valid." }, 400);
  }
};
