import { INITIAL_WISHES, WEDDING_DATA, type WishItem } from "../data/weddingData";
import {
  copyToClipboard,
  formatNowTimestamp,
  getGuestNameFromUrl,
} from "../utils/urlGuest";

const STORAGE_KEY = "laila_rahmad_wishes_v1";
const ITEMS_PER_PAGE = 4;

/** Sets dynamic --vh for mobile in-app browsers and prevents horizontal overflow. */
function initViewportHeight(): void {
  const updateVh = () => {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty("--vh", `${vh}px`);
  };
  updateVh();
  window.addEventListener("resize", updateVh);
}

/** Handles CoverGate lock, ?to= personalization, and background music playback. */
function initCoverAndAudio(guestName: string): void {
  const coverGate = document.getElementById("cover-gate");
  const coverGuestEl = document.getElementById("cover-guest-name");
  const openBtn = document.getElementById("open-invitation-btn");
  const floatingControls = document.getElementById("floating-controls");
  const audio = document.getElementById("bg-audio") as HTMLAudioElement | null;
  const musicBtn = document.getElementById("music-toggle-btn");
  const discIcon = document.getElementById("music-disc-icon");
  const playBadge = document.getElementById("music-play-badge");
  const pauseBadge = document.getElementById("music-pause-badge");

  if (coverGuestEl) {
    coverGuestEl.textContent = guestName;
  }

  document.body.style.overflow = "hidden";

  const syncMusicUi = (playing: boolean) => {
    discIcon?.classList.toggle("animate-slow-spin", playing);
    playBadge?.classList.toggle("hidden", playing);
    pauseBadge?.classList.toggle("hidden", !playing);
  };

  openBtn?.addEventListener("click", () => {
    if (coverGate) {
      coverGate.classList.add("-translate-y-full", "opacity-0", "pointer-events-none");
      coverGate.setAttribute("aria-hidden", "true");
    }
    document.body.style.overflow = "";
    floatingControls?.classList.remove("opacity-0");

    if (audio) {
      audio.volume = 0.55;
      audio
        .play()
        .then(() => syncMusicUi(true))
        .catch(() => syncMusicUi(false));
    }
  });

  musicBtn?.addEventListener("click", () => {
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => syncMusicUi(true))
        .catch(() => syncMusicUi(false));
    } else {
      audio.pause();
      syncMusicUi(false);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && audio && !audio.paused) {
      audio.pause();
      syncMusicUi(false);
    }
  });
}

/** Observes [data-reveal] elements, active nav pills, and lightweight scroll parallax. */
function initScrollAnimations(): void {
  const revealEls = document.querySelectorAll<HTMLElement>("[data-reveal]");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );

  for (const el of revealEls) {
    revealObserver.observe(el);
  }

  // Active nav highlight
  const sections = document.querySelectorAll<HTMLElement>("main section[id]");
  const navPills = document.querySelectorAll<HTMLElement>("[data-nav-target]");

  const navObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeId = entry.target.id;
        for (const pill of navPills) {
          const isMatch = pill.dataset.navTarget === activeId;
          pill.classList.toggle("bg-white/15", isMatch);
          pill.classList.toggle("text-white", isMatch);
        }
      }
    },
    { threshold: 0.35 }
  );

  for (const sec of sections) {
    navObserver.observe(sec);
  }

  // Subtle parallax for hero floral background
  const parallaxEls = document.querySelectorAll<HTMLElement>("[data-parallax]");
  if (parallaxEls.length > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          for (const el of parallaxEls) {
            const speed = Number(el.dataset.parallax ?? 0.12);
            el.style.transform = `translate3d(0, ${Math.min(scrollY * speed, 48)}px, 0) scale(1.04)`;
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  }
}

/** Updates countdown tiles every second with subtle digit-pop animation. */
function initCountdown(): void {
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minutesEl = document.getElementById("cd-minutes");
  const secondsEl = document.getElementById("cd-seconds");
  const targetLabelEl = document.getElementById("cd-target-label");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const updateDigit = (el: HTMLElement, nextVal: string) => {
    if (el.textContent === nextVal) return;
    el.textContent = nextVal;
    el.classList.remove("digit-pop");
    void el.offsetWidth; // trigger CSS keyframe restart
    el.classList.add("digit-pop");
  };

  const tick = () => {
    const now = Date.now();
    const akadMs = new Date(WEDDING_DATA.akadTargetIso).getTime();
    const resepsiMs = new Date(WEDDING_DATA.resepsiTargetIso).getTime();

    let targetMs = akadMs;
    let label = "Menuju Akad Nikah — 10 Desember 2026";

    if (now >= akadMs && now < resepsiMs) {
      targetMs = resepsiMs;
      label = "Menuju Resepsi — 15 Desember 2026";
    }

    const diff = targetMs - now;
    if (diff <= 0) {
      updateDigit(daysEl, "00");
      updateDigit(hoursEl, "00");
      updateDigit(minutesEl, "00");
      updateDigit(secondsEl, "00");
      if (targetLabelEl) targetLabelEl.textContent = "Hari Bahagia Telah Tiba";
      return;
    }

    if (targetLabelEl) targetLabelEl.textContent = label;
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    updateDigit(daysEl, String(d).padStart(2, "0"));
    updateDigit(hoursEl, String(h).padStart(2, "0"));
    updateDigit(minutesEl, String(m).padStart(2, "0"));
    updateDigit(secondsEl, String(s).padStart(2, "0"));
  };

  tick();
  window.setInterval(tick, 1000);
}

/** Controls Digital Gift accordion drawer and one-tap wallet copy buttons. */
function initDigitalGift(): void {
  const toggleBtn = document.getElementById("toggle-gift-btn");
  const toggleLabel = document.getElementById("toggle-gift-label");
  const toggleChevron = document.getElementById("toggle-gift-chevron");
  const drawer = document.getElementById("gift-drawer");

  toggleBtn?.addEventListener("click", () => {
    const isOpen = drawer?.classList.toggle("is-open") ?? false;
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    if (toggleLabel) {
      toggleLabel.textContent = isOpen ? "Tutup Amplop" : "Klik Disini";
    }
    toggleChevron?.classList.toggle("rotate-180", isOpen);
  });

  const copyBtns = document.querySelectorAll<HTMLButtonElement>(".copy-wallet-btn");
  for (const btn of copyBtns) {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copyValue ?? "";
      if (!value) return;
      const ok = await copyToClipboard(value);
      if (!ok) return;

      const defaultIcon = btn.querySelector(".copy-icon-default");
      const doneIcon = btn.querySelector(".copy-icon-done");
      defaultIcon?.classList.add("hidden");
      doneIcon?.classList.remove("hidden");
      doneIcon?.classList.add("inline-flex");

      window.setTimeout(() => {
        defaultIcon?.classList.remove("hidden");
        doneIcon?.classList.add("hidden");
        doneIcon?.classList.remove("inline-flex");
      }, 2200);
    });
  }
}

/** Loads, submits, and paginates RSVP & wishes safely using DOM APIs. */
function initRsvp(guestName: string): void {
  const form = document.getElementById("rsvp-form") as HTMLFormElement | null;
  const nameInput = document.getElementById("rsvp-name") as HTMLInputElement | null;
  const messageInput = document.getElementById("rsvp-message") as HTMLTextAreaElement | null;
  const attendanceBtns = document.querySelectorAll<HTMLButtonElement>(".attendance-btn");
  const errorEl = document.getElementById("rsvp-error");
  const successEl = document.getElementById("rsvp-success");
  const listEl = document.getElementById("wishes-list");
  const hadirEl = document.getElementById("hadir-count");
  const tidakHadirEl = document.getElementById("tidak-hadir-count");
  const paginationEl = document.getElementById("wishes-pagination");
  const prevBtn = document.getElementById("wishes-prev") as HTMLButtonElement | null;
  const nextBtn = document.getElementById("wishes-next") as HTMLButtonElement | null;
  const pageLabelEl = document.getElementById("wishes-page-label");

  if (!form || !nameInput || !messageInput || !listEl) return;

  if (guestName !== "Tamu Undangan") {
    nameInput.value = guestName;
  }

  let selectedAttendance: "Hadir" | "Tidak Hadir" = "Hadir";
  let currentPage = 1;

  let wishes: WishItem[] = [...INITIAL_WISHES];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as WishItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        wishes = parsed;
      }
    }
  } catch {
    // ignore storage read errors
  }

  const syncAttendanceButtons = () => {
    for (const btn of attendanceBtns) {
      const isSelected = btn.dataset.attendance === selectedAttendance;
      btn.className = `attendance-btn cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition ${
        isSelected
          ? "border-[#13294B] bg-[#13294B] text-white shadow-xs"
          : "border-[#5B82B2]/30 bg-[#F8FBFF] text-[#526583] hover:border-[#2B4C7E]"
      }`;
    }
  };

  for (const btn of attendanceBtns) {
    btn.addEventListener("click", () => {
      selectedAttendance =
        btn.dataset.attendance === "Tidak Hadir" ? "Tidak Hadir" : "Hadir";
      syncAttendanceButtons();
    });
  }

  const createWishCard = (wish: WishItem): HTMLElement => {
    const article = document.createElement("article");
    article.className =
      "rounded-2xl border border-[#5B82B2]/20 bg-white p-4 shadow-xs transition-all duration-300";

    const topRow = document.createElement("div");
    topRow.className = "flex items-start justify-between gap-2";

    const meta = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.className = "text-sm font-bold text-[#13294B]";
    h3.textContent = wish.name;

    const timeP = document.createElement("p");
    timeP.className = "mt-0.5 text-[11px] text-[#6E819D]";
    timeP.textContent = wish.createdAt;

    meta.append(h3, timeP);

    const badge = document.createElement("span");
    badge.className = `inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
      wish.attendance === "Hadir"
        ? "bg-[#E7F0FA] text-[#1D4E89]"
        : "bg-[#F1F5F9] text-[#526583]"
    }`;
    badge.textContent = wish.attendance;

    topRow.append(meta, badge);

    const body = document.createElement("p");
    body.className = "mt-2.5 text-xs leading-relaxed text-[#33486B]";
    body.textContent = wish.message;

    article.append(topRow, body);
    return article;
  };

  const renderWishes = () => {
    const totalPages = Math.max(1, Math.ceil(wishes.length / ITEMS_PER_PAGE));
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    if (hadirEl) {
      hadirEl.textContent = String(
        wishes.filter((w) => w.attendance === "Hadir").length
      );
    }
    if (tidakHadirEl) {
      tidakHadirEl.textContent = String(
        wishes.filter((w) => w.attendance === "Tidak Hadir").length
      );
    }

    listEl.replaceChildren();
    const slice = wishes.slice(
      (currentPage - 1) * ITEMS_PER_PAGE,
      currentPage * ITEMS_PER_PAGE
    );
    for (const item of slice) {
      listEl.appendChild(createWishCard(item));
    }

    if (paginationEl) {
      paginationEl.classList.toggle("hidden", totalPages <= 1);
      paginationEl.classList.toggle("flex", totalPages > 1);
    }
    if (pageLabelEl) {
      pageLabelEl.textContent = `${currentPage} / ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
  };

  prevBtn?.addEventListener("click", () => {
    currentPage = Math.max(1, currentPage - 1);
    renderWishes();
  });

  nextBtn?.addEventListener("click", () => {
    const totalPages = Math.max(1, Math.ceil(wishes.length / ITEMS_PER_PAGE));
    currentPage = Math.min(totalPages, currentPage + 1);
    renderWishes();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const cleanName = nameInput.value.trim();
    const cleanMessage = messageInput.value.trim();

    if (!cleanName || !cleanMessage) {
      errorEl?.classList.remove("hidden");
      return;
    }

    errorEl?.classList.add("hidden");
    const newWish: WishItem = {
      id: `wish-${Date.now()}`,
      name: cleanName,
      attendance: selectedAttendance,
      message: cleanMessage,
      createdAt: formatNowTimestamp(),
    };

    wishes = [newWish, ...wishes];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // ignore quota errors
    }

    messageInput.value = "";
    currentPage = 1;
    renderWishes();

    successEl?.classList.remove("hidden");
    window.setTimeout(() => successEl?.classList.add("hidden"), 3000);
  });

  renderWishes();
}

/** Handles the Guest Link Generator modal in the footer. */
function initGuestLinkModal(): void {
  const modal = document.getElementById("guest-link-modal");
  const openBtn = document.getElementById("open-link-modal-btn");
  const closeBtn = document.getElementById("close-link-modal-btn");
  const input = document.getElementById("guest-link-input") as HTMLInputElement | null;
  const preview = document.getElementById("guest-link-preview");
  const copyUrlBtn = document.getElementById("copy-guest-url-btn");
  const copyUrlLabel = document.getElementById("copy-guest-url-label");
  const copyWaBtn = document.getElementById("copy-guest-wa-btn");
  const copyWaLabel = document.getElementById("copy-guest-wa-label");

  if (!modal || !input || !preview) return;

  const buildLinks = () => {
    const clean = input.value.trim() || "Tamu Undangan";
    const url = `${window.location.origin}/?to=${encodeURIComponent(clean)}`;
    const waText = `Assalamu'alaikum Wr. Wb.\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i *${clean}* untuk menghadiri acara pernikahan kami:\n\n*Lailatul Fitria & Rahmad Dony Suliyanto*\n\nInfo lengkap & konfirmasi kehadiran dapat diakses melalui tautan berikut:\n${url}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nWassalamu'alaikum Wr. Wb.`;
    return { url, waText };
  };

  const updatePreview = () => {
    preview.textContent = buildLinks().url;
  };

  openBtn?.addEventListener("click", () => {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    modal.setAttribute("aria-hidden", "false");
    updatePreview();
  });

  closeBtn?.addEventListener("click", () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    modal.setAttribute("aria-hidden", "true");
  });

  input.addEventListener("input", updatePreview);

  copyUrlBtn?.addEventListener("click", async () => {
    const ok = await copyToClipboard(buildLinks().url);
    if (ok && copyUrlLabel) {
      copyUrlLabel.textContent = "Link Tersalin";
      window.setTimeout(() => {
        copyUrlLabel.textContent = "Salin Link";
      }, 2000);
    }
  });

  copyWaBtn?.addEventListener("click", async () => {
    const ok = await copyToClipboard(buildLinks().waText);
    if (ok && copyWaLabel) {
      copyWaLabel.textContent = "Teks Tersalin";
      window.setTimeout(() => {
        copyWaLabel.textContent = "Salin Teks WA";
      }, 2000);
    }
  });
}

export function initInvitation(): void {
  const guestName = getGuestNameFromUrl();
  initViewportHeight();
  initCoverAndAudio(guestName);
  initScrollAnimations();
  initCountdown();
  initDigitalGift();
  initRsvp(guestName);
  initGuestLinkModal();
}
