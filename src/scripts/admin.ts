import { copyToClipboard } from "../utils/urlGuest";

type TemplateMode = "resepsi" | "akad_resepsi";
type GuestFilter = "all" | "pending" | "sent";

interface SavedGuest {
  id: string;
  name: string;
  mode: TemplateMode;
  sent: boolean;
  createdAt: string;
}

const SESSION_PIN_KEY = "laila_rahmad_admin_pin_v1";

const DEFAULT_TEMPLATES: Record<TemplateMode, string> = {
  resepsi: `Assalamu'alaikum Wr. Wb.

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i *{nama}* untuk menghadiri acara resepsi pernikahan kami:

*Lailatul Fitria & Rahmad Dony Suliyanto*
Selasa, 15 Desember 2026, Pukul 08.00 WIB - Selesai
Kediaman Bapak Moh. Sholeh, Dsn. Kauman, Puger Kulon, Jember

Info lengkap & konfirmasi kehadiran dapat diakses melalui tautan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Wassalamu'alaikum Wr. Wb.`,
  akad_resepsi: `Assalamu'alaikum Wr. Wb.

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i *{nama}* untuk menghadiri rangkaian acara pernikahan kami:

*Lailatul Fitria & Rahmad Dony Suliyanto*
• Akad Nikah (Tamu Khusus Mempelai Pria): Kamis, 10 Desember 2026, Pukul 10.00 WIB - Selesai
• Resepsi: Selasa, 15 Desember 2026, Pukul 08.00 WIB - Selesai
Kediaman Bapak Moh. Sholeh, Dsn. Kauman, Puger Kulon, Puger, Jember

Info lengkap & konfirmasi kehadiran dapat diakses melalui tautan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Wassalamu'alaikum Wr. Wb.`,
};

function flashButtonLabel(el: HTMLElement, tempLabel: string, defaultLabel: string): void {
  el.textContent = tempLabel;
  window.setTimeout(() => {
    el.textContent = defaultLabel;
  }, 1800);
}

function parseGuestNames(rawText: string): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const line of rawText.split(/\r?\n/)) {
    const clean = line
      .trim()
      .replace(/^\d+[.)]\s*/, "")
      .replace(/[<>]/g, "")
      .slice(0, 80);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(clean);
  }
  return names;
}

export function initAdminPage(): void {
  const pinGate = document.getElementById("admin-pin-gate");
  const workspace = document.getElementById("admin-workspace");
  const pinForm = document.getElementById("admin-pin-form") as HTMLFormElement | null;
  const pinInput = document.getElementById("admin-pin-input") as HTMLInputElement | null;
  const pinError = document.getElementById("admin-pin-error");
  const lockBtn = document.getElementById("admin-lock-btn");
  const dbWarning = document.getElementById("admin-db-warning");

  const baseUrlInput = document.getElementById("admin-base-url") as HTMLInputElement | null;
  const addForm = document.getElementById("admin-add-guest-form") as HTMLFormElement | null;
  const modeButtons = document.querySelectorAll<HTMLButtonElement>(".template-mode-btn");
  const templateInput = document.getElementById("admin-wa-template") as HTMLTextAreaElement | null;
  const resetTemplateBtn = document.getElementById("admin-reset-template-btn");
  const guestsInput = document.getElementById("admin-guests-input") as HTMLTextAreaElement | null;
  const addFeedbackEl = document.getElementById("admin-add-feedback");
  const searchInput = document.getElementById("admin-search-input") as HTMLInputElement | null;
  const filterButtons = document.querySelectorAll<HTMLButtonElement>(".guest-filter-btn");
  const resultsEl = document.getElementById("admin-results-list");
  const countBadge = document.getElementById("admin-guest-stats");
  const copyAllBtn = document.getElementById("admin-copy-all-btn");

  if (!pinGate || !workspace || !baseUrlInput || !templateInput || !guestsInput || !resultsEl) {
    return;
  }

  let activePin = "";
  let currentMode: TemplateMode = "resepsi";
  let currentFilter: GuestFilter = "all";
  let guests: SavedGuest[] = [];
  let isLoading = false;
  let templateSaveTimer: number | undefined;
  const templates: Record<TemplateMode, string> = { ...DEFAULT_TEMPLATES };

  const authHeaders = (): HeadersInit => ({
    "Content-Type": "application/json",
    "x-admin-pin": activePin,
  });

  const getCleanOrigin = (): string => {
    const raw = baseUrlInput.value.trim() || window.location.origin;
    return raw.replace(/\/+$/, "");
  };

  const buildGuestPayload = (guest: SavedGuest) => {
    const url = `${getCleanOrigin()}/?to=${encodeURIComponent(guest.name)}`;
    const tpl = templates[guest.mode] ?? DEFAULT_TEMPLATES.resepsi;
    const message = tpl.replaceAll("{nama}", guest.name).replaceAll("{link}", url);
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    return { url, message, waUrl };
  };

  const renderGuests = () => {
    const query = (searchInput?.value ?? "").trim().toLowerCase();
    const sentCount = guests.filter((g) => g.sent).length;

    if (countBadge) {
      countBadge.textContent = `${guests.length} Tamu • ${sentCount} Terkirim`;
    }

    const filtered = guests.filter((g) => {
      if (currentFilter === "pending" && g.sent) return false;
      if (currentFilter === "sent" && !g.sent) return false;
      if (query && !g.name.toLowerCase().includes(query)) return false;
      return true;
    });

    resultsEl.replaceChildren();

    if (isLoading) {
      const loadingEl = document.createElement("p");
      loadingEl.className =
        "rounded-2xl border border-[#5B82B2]/20 bg-[#F8FBFF] p-6 text-center text-xs text-[#526583]";
      loadingEl.textContent = "Memuat daftar tamu dari Neon...";
      resultsEl.appendChild(loadingEl);
      return;
    }

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className =
        "rounded-2xl border border-dashed border-[#5B82B2]/35 bg-[#F8FBFF] p-6 text-center text-xs text-[#526583]";
      empty.textContent =
        guests.length === 0
          ? "Belum ada data tamu di database. Tambahkan nama tamu di atas untuk membuat link."
          : "Tidak ada tamu yang cocok dengan pencarian atau filter.";
      resultsEl.appendChild(empty);
      return;
    }

    for (const guest of filtered) {
      const { url, message, waUrl } = buildGuestPayload(guest);

      const card = document.createElement("article");
      card.className = `rounded-2xl border p-4 transition ${
        guest.sent
          ? "border-emerald-300/70 bg-emerald-50/45"
          : "border-[#5B82B2]/25 bg-white"
      }`;

      const header = document.createElement("div");
      header.className = "flex flex-wrap items-start justify-between gap-2";

      const titleGroup = document.createElement("div");
      const nameEl = document.createElement("h3");
      nameEl.className = "text-sm font-bold text-[#13294B]";
      nameEl.textContent = guest.name;

      const metaLine = document.createElement("div");
      metaLine.className = "mt-1 flex flex-wrap items-center gap-1.5";

      const modeBadge = document.createElement("span");
      modeBadge.className =
        "rounded-full bg-[#E8F0F8] px-2 py-0.5 text-[10px] font-semibold text-[#2B4C7E]";
      modeBadge.textContent =
        guest.mode === "akad_resepsi" ? "Akad & Resepsi" : "Resepsi";

      const dateText = document.createElement("span");
      dateText.className = "text-[10px] text-[#6E819D]";
      dateText.textContent = guest.createdAt;

      metaLine.append(modeBadge, dateText);
      titleGroup.append(nameEl, metaLine);

      const statusWrap = document.createElement("div");
      statusWrap.className = "flex items-center gap-1.5";

      const sentBtn = document.createElement("button");
      sentBtn.type = "button";
      sentBtn.className = `cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
        guest.sent
          ? "bg-emerald-600 text-white hover:bg-emerald-700"
          : "border border-[#5B82B2]/30 bg-[#F8FBFF] text-[#526583] hover:border-[#2B4C7E]"
      }`;
      sentBtn.textContent = guest.sent ? "Sudah Dikirim" : "Belum Dikirim";
      sentBtn.addEventListener("click", () => {
        void toggleGuestSent(guest, !guest.sent);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className =
        "cursor-pointer rounded-full border border-rose-200 px-2.5 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50";
      deleteBtn.textContent = "Hapus";
      deleteBtn.addEventListener("click", () => {
        void deleteGuest(guest.id);
      });

      statusWrap.append(sentBtn, deleteBtn);
      header.append(titleGroup, statusWrap);

      const linkAnchor = document.createElement("a");
      linkAnchor.href = url;
      linkAnchor.target = "_blank";
      linkAnchor.rel = "noopener noreferrer";
      linkAnchor.className =
        "mt-2.5 block rounded-xl bg-[#F0F5FB] px-3 py-2 text-[11px] break-all text-[#2B4C7E] underline-offset-2 hover:bg-[#E4EEF9] hover:underline";
      linkAnchor.textContent = url;

      const actions = document.createElement("div");
      actions.className = "mt-3 flex flex-wrap gap-2";

      const sendWaLink = document.createElement("a");
      sendWaLink.href = waUrl;
      sendWaLink.target = "_blank";
      sendWaLink.rel = "noopener noreferrer";
      sendWaLink.className =
        "inline-flex items-center rounded-full bg-[#1E6B43] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#175535]";
      sendWaLink.textContent = "Kirim WhatsApp";
      sendWaLink.addEventListener("click", () => {
        if (!guest.sent) {
          void toggleGuestSent(guest, true);
        }
      });

      const copyUrlBtn = document.createElement("button");
      copyUrlBtn.type = "button";
      copyUrlBtn.className =
        "cursor-pointer rounded-full border border-[#2B4C7E]/30 bg-[#F5F8FC] px-3.5 py-1.5 text-xs font-semibold text-[#13294B] transition hover:bg-[#E8F0F8]";
      copyUrlBtn.textContent = "Salin Link";
      copyUrlBtn.addEventListener("click", async () => {
        if (await copyToClipboard(url)) {
          flashButtonLabel(copyUrlBtn, "Tersalin!", "Salin Link");
        }
      });

      const copyWaBtn = document.createElement("button");
      copyWaBtn.type = "button";
      copyWaBtn.className =
        "cursor-pointer rounded-full bg-[#13294B] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2B4C7E]";
      copyWaBtn.textContent = "Salin Teks WA";
      copyWaBtn.addEventListener("click", async () => {
        if (await copyToClipboard(message)) {
          flashButtonLabel(copyWaBtn, "Tersalin!", "Salin Teks WA");
        }
      });

      actions.append(sendWaLink, copyUrlBtn, copyWaBtn);
      card.append(header, linkAnchor, actions);
      resultsEl.appendChild(card);
    }
  };

  const toggleGuestSent = async (guest: SavedGuest, nextSent: boolean) => {
    const prev = guest.sent;
    guest.sent = nextSent;
    renderGuests();

    try {
      const res = await fetch("/api/guests", {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ id: guest.id, sent: nextSent }),
      });
      if (!res.ok) {
        guest.sent = prev;
        renderGuests();
      }
    } catch {
      guest.sent = prev;
      renderGuests();
    }
  };

  const deleteGuest = async (id: string) => {
    const prev = [...guests];
    guests = guests.filter((g) => g.id !== id);
    renderGuests();

    try {
      const res = await fetch(`/api/guests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-admin-pin": activePin },
      });
      if (!res.ok) {
        guests = prev;
        renderGuests();
      }
    } catch {
      guests = prev;
      renderGuests();
    }
  };

  const loadWorkspaceData = async () => {
    isLoading = true;
    renderGuests();

    try {
      const [guestsRes, tplRes] = await Promise.all([
        fetch("/api/guests", { headers: { "x-admin-pin": activePin } }),
        fetch("/api/admin/templates", { headers: { "x-admin-pin": activePin } }),
      ]);

      if (guestsRes.status === 401) {
        setUnlocked(false);
        return;
      }

      if (guestsRes.status === 503) {
        dbWarning?.classList.remove("hidden");
        guests = [];
      } else if (guestsRes.ok) {
        dbWarning?.classList.add("hidden");
        const data = (await guestsRes.json()) as { guests?: SavedGuest[] };
        guests = Array.isArray(data.guests) ? data.guests : [];
      }

      if (tplRes.ok) {
        const tplData = (await tplRes.json()) as {
          templates?: Partial<Record<TemplateMode, string>>;
        };
        if (tplData.templates?.resepsi) templates.resepsi = tplData.templates.resepsi;
        if (tplData.templates?.akad_resepsi) {
          templates.akad_resepsi = tplData.templates.akad_resepsi;
        }
        templateInput.value = templates[currentMode];
      }
    } catch {
      // keep empty list on transient error
    } finally {
      isLoading = false;
      renderGuests();
    }
  };

  const setUnlocked = (unlocked: boolean) => {
    pinGate.classList.toggle("hidden", unlocked);
    pinGate.classList.toggle("flex", !unlocked);
    workspace.classList.toggle("hidden", !unlocked);

    try {
      if (unlocked && activePin) {
        sessionStorage.setItem(SESSION_PIN_KEY, activePin);
      } else {
        sessionStorage.removeItem(SESSION_PIN_KEY);
        activePin = "";
      }
    } catch {
      // ignore session storage errors
    }

    if (unlocked) {
      void loadWorkspaceData();
    } else if (pinInput) {
      pinInput.value = "";
      pinInput.focus();
    }
  };

  const verifyPin = async (pin: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { ok?: boolean; databaseConfigured?: boolean };
      if (!data.ok) return false;
      dbWarning?.classList.toggle("hidden", Boolean(data.databaseConfigured));
      return true;
    } catch {
      return false;
    }
  };

  pinForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const entered = pinInput?.value.trim() ?? "";
    if (!entered) {
      pinError?.classList.remove("hidden");
      return;
    }

    const ok = await verifyPin(entered);
    if (ok) {
      activePin = entered;
      pinError?.classList.add("hidden");
      setUnlocked(true);
    } else {
      pinError?.classList.remove("hidden");
      pinInput?.focus();
    }
  });

  lockBtn?.addEventListener("click", () => setUnlocked(false));

  baseUrlInput.value = window.location.origin;
  templateInput.value = templates[currentMode];

  const syncModeButtons = () => {
    for (const btn of modeButtons) {
      const isSelected = btn.dataset.mode === currentMode;
      btn.className = `template-mode-btn cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition ${
        isSelected
          ? "border-[#13294B] bg-[#13294B] text-white shadow-xs"
          : "border-[#5B82B2]/30 bg-[#F8FBFF] text-[#526583] hover:border-[#2B4C7E]"
      }`;
    }
  };

  for (const btn of modeButtons) {
    btn.addEventListener("click", () => {
      currentMode = btn.dataset.mode === "akad_resepsi" ? "akad_resepsi" : "resepsi";
      templateInput.value = templates[currentMode];
      syncModeButtons();
    });
  }

  const persistTemplate = async (mode: TemplateMode, value: string) => {
    try {
      await fetch("/api/admin/templates", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ mode, value }),
      });
    } catch {
      // ignore if DB not configured yet
    }
  };

  templateInput.addEventListener("input", () => {
    templates[currentMode] = templateInput.value;
    window.clearTimeout(templateSaveTimer);
    templateSaveTimer = window.setTimeout(() => {
      void persistTemplate(currentMode, templates[currentMode]);
    }, 500);
  });

  resetTemplateBtn?.addEventListener("click", () => {
    templates[currentMode] = DEFAULT_TEMPLATES[currentMode];
    templateInput.value = templates[currentMode];
    void persistTemplate(currentMode, templates[currentMode]);
  });

  addForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const incomingNames = parseGuestNames(guestsInput.value);
    if (incomingNames.length === 0) {
      if (addFeedbackEl) addFeedbackEl.textContent = "Masukkan minimal 1 nama tamu.";
      return;
    }

    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ names: incomingNames, mode: currentMode }),
      });

      const data = (await res.json()) as {
        error?: string;
        insertedCount?: number;
        guests?: SavedGuest[];
      };

      if (!res.ok) {
        if (addFeedbackEl) {
          addFeedbackEl.textContent = data.error ?? "Gagal menyimpan tamu ke database.";
        }
        return;
      }

      if (Array.isArray(data.guests)) {
        guests = data.guests;
      }
      guestsInput.value = "";
      renderGuests();

      if (addFeedbackEl) {
        const count = data.insertedCount ?? 0;
        addFeedbackEl.textContent =
          count > 0
            ? `${count} tamu tersimpan ke database Neon.`
            : "Nama tamu tersebut sudah ada di daftar.";
        window.setTimeout(() => {
          if (addFeedbackEl) addFeedbackEl.textContent = "";
        }, 3000);
      }
    } catch {
      if (addFeedbackEl) {
        addFeedbackEl.textContent = "Koneksi ke server gagal. Coba lagi.";
      }
    }
  });

  for (const btn of filterButtons) {
    btn.addEventListener("click", () => {
      const next = btn.dataset.filter;
      currentFilter = next === "pending" || next === "sent" ? next : "all";
      for (const fBtn of filterButtons) {
        const active = fBtn.dataset.filter === currentFilter;
        fBtn.className = `guest-filter-btn cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
          active
            ? "bg-[#13294B] text-white"
            : "border border-[#5B82B2]/30 bg-[#F8FBFF] text-[#526583]"
        }`;
      }
      renderGuests();
    });
  }

  searchInput?.addEventListener("input", renderGuests);
  baseUrlInput.addEventListener("input", renderGuests);

  copyAllBtn?.addEventListener("click", async () => {
    if (guests.length === 0) return;
    const allLines = guests
      .map((g, idx) => `${idx + 1}. ${g.name} : ${buildGuestPayload(g).url}`)
      .join("\n");
    if (await copyToClipboard(allLines)) {
      flashButtonLabel(copyAllBtn, "Semua Tersalin!", "Salin Semua Link");
    }
  });

  let savedPin = "";
  try {
    savedPin = sessionStorage.getItem(SESSION_PIN_KEY) ?? "";
  } catch {
    savedPin = "";
  }

  if (savedPin) {
    void verifyPin(savedPin).then((ok) => {
      if (ok) {
        activePin = savedPin;
        setUnlocked(true);
      } else {
        setUnlocked(false);
      }
    });
  } else {
    setUnlocked(false);
  }
}
