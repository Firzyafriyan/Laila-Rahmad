import type { EventItem } from "../data/weddingData";

/**
 * Extracts and cleans the `?to=` guest parameter from the current URL.
 */
export function getGuestNameFromUrl(): string {
  if (typeof window === "undefined") return "Tamu Undangan";
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("to")?.trim() ?? "";
  if (!raw) return "Tamu Undangan";
  // Strip any unexpected angle brackets just in case, keeping text readable
  return raw.replace(/[<>]/g, "").slice(0, 80) || "Tamu Undangan";
}

/**
 * Copies text to clipboard with fallback for restricted mobile webviews.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Builds a Google Calendar event creation URL for a wedding schedule item.
 */
export function buildGoogleCalendarUrl(event: EventItem): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.title} — Pernikahan Laila & Rahmad`,
    dates: `${event.calendarStartUtc}/${event.calendarEndUtc}`,
    details: event.calendarDetails,
    location: `${event.venue}, ${event.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Formats current local date/time in DD-MM-YYYY HH:mm for wish timestamps.
 */
export function formatNowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
}
