import { WEDDING_DATA, type WishItem } from "../data/weddingData";
import {
  copyToClipboard,
  formatNowTimestamp,
  getGuestNameFromUrl,
} from "../utils/urlGuest";

const STORAGE_KEY = "laila_rahmad_wishes_v1";
const ITEMS_PER_PAGE = 4;

let globalsBound = false;
let shouldPlayAudio = false;
let countdownIntervalId: number | undefined;

function getAudioElement(): HTMLAudioElement | null {
  return document.getElementById("bg-audio") as HTMLAudioElement | null;
}

function stopAudio(): void {
  const audio = getAudioElement();
  if (audio && !audio.paused) {
    audio.pause();
  }
}

function playAudioIfAllowed(): void {
  const audio = getAudioElement();
  if (shouldPlayAudio && audio && audio.paused && !document.hidden) {
    audio.volume = 0.55;
    audio.play().catch(() => {});
  }
}

/** Binds global viewport height and audio pause/resume listeners once across transitions. */
function ensureGlobalListeners(): void {
  if (globalsBound) return;
  globalsBound = true;

  const updateVh = () => {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty("--vh", `${vh}px`);
  };
  updateVh();
  window.addEventListener("resize", updateVh);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAudio();
    } else {
      playAudioIfAllowed();
    }
  });

  window.addEventListener("pagehide", stopAudio);
  window.addEventListener("beforeunload", stopAudio);
  window.addEventListener("blur", stopAudio);
  window.addEventListener("pageshow", playAudioIfAllowed);
  window.addEventListener("focus", playAudioIfAllowed);

  document.addEventListener("astro:before-swap", () => {
    if (countdownIntervalId !== undefined) {
      window.clearInterval(countdownIntervalId);
      countdownIntervalId = undefined;
    }
  });
}

/** Smoothly scrolls to a target element with cubic ease-in-out at 60fps+. */
function smoothScrollTo(target: HTMLElement, duration = 900, onComplete?: () => void): void {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targetTop = Math.max(
    0,
    target.getBoundingClientRect().top + window.scrollY - 24
  );

  if (prefersReduced) {
    window.scrollTo({ top: targetTop, behavior: "instant" });
    onComplete?.();
    return;
  }

  const startY = window.scrollY;
  const distance = targetTop - startY;
  const startTime = performance.now();

  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);
    window.scrollTo({ top: startY + distance * eased, behavior: "instant" });

    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      onComplete?.();
    }
  };

  window.requestAnimationFrame(step);
}

/** Observes [data-reveal] elements, active nav pills, smooth anchor jumps, and lightweight scroll parallax. */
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
    { threshold: 0.08, rootMargin: "0px 0px -16px 0px" }
  );

  for (const el of revealEls) {
    revealObserver.observe(el);
  }

  // Active nav highlight & silky smooth scroll for bottom nav links
  const sections = document.querySelectorAll<HTMLElement>("main section[id]");
  const navPills = document.querySelectorAll<HTMLAnchorElement>("[data-nav-target]");

  for (const pill of navPills) {
    pill.addEventListener("click", (e) => {
      const targetId = pill.dataset.navTarget;
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      e.preventDefault();
      smoothScrollTo(targetEl, 850);
    });
  }

  const navObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeId = entry.target.id;
        for (const pill of navPills) {
          const isMatch = pill.dataset.navTarget === activeId;
          pill.classList.toggle("text-white", isMatch);
          pill.classList.toggle("font-semibold", isMatch);
          pill.classList.toggle("text-[#DCE8F5]/80", !isMatch);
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

/** Updates countdown tiles every second and smoothly scrolls to the target event card on click. */
function initCountdown(): void {
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minutesEl = document.getElementById("cd-minutes");
  const secondsEl = document.getElementById("cd-seconds");
  const targetLabelEl = document.getElementById("cd-target-label");
  const jumpLinks = document.querySelectorAll<HTMLAnchorElement>("[data-countdown-jump]");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  let activeTargetId = "acara-akad";

  for (const link of jumpLinks) {
    link.addEventListener("click", (e) => {
      const targetEl = document.getElementById(activeTargetId) ?? document.getElementById("acara");
      if (!targetEl) return;
      e.preventDefault();
      smoothScrollTo(targetEl, 950, () => {
        const card = targetEl.querySelector<HTMLElement>(".event-card") ?? targetEl;
        card.classList.remove("event-focus-glow");
        window.requestAnimationFrame(() => {
          card.classList.add("event-focus-glow");
        });
      });
    });
  }

  const updateDigit = (el: HTMLElement, nextVal: string) => {
    if (el.textContent === nextVal) return;
    el.textContent = nextVal;
    el.classList.remove("digit-pop");
    window.requestAnimationFrame(() => {
      el.classList.add("digit-pop");
    });
  };

  const tick = () => {
    const now = Date.now();
    const akadMs = new Date(WEDDING_DATA.akadTargetIso).getTime();
    const resepsiMs = new Date(WEDDING_DATA.resepsiTargetIso).getTime();

    let targetMs = akadMs;
    let label = "Menuju Akad Nikah - 10 Desember 2026";
    activeTargetId = "acara-akad";

    if (now >= akadMs && now < resepsiMs) {
      targetMs = resepsiMs;
      label = "Menuju Resepsi - 15 Desember 2026";
      activeTargetId = "acara-resepsi";
    }

    for (const link of jumpLinks) {
      link.setAttribute("href", `#${activeTargetId}`);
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
  if (countdownIntervalId !== undefined) {
    window.clearInterval(countdownIntervalId);
  }
  countdownIntervalId = window.setInterval(tick, 1000);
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
  let useServerDb = false;
  let isLoadingWishes = true;
  let wishes: WishItem[] = [];

  const loadLocalWishes = (): WishItem[] => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WishItem[];
        if (Array.isArray(parsed)) {
          return parsed.filter((w) => !String(w.id).startsWith("seed-"));
        }
      }
    } catch {
      // ignore storage read errors
    }
    return [];
  };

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
      "rounded-2xl border border-[#5B82B2]/20 bg-white/92 p-4 shadow-xs backdrop-blur-[2px] transition-all duration-300";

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
    if (isLoadingWishes) {
      const loading = document.createElement("p");
      loading.className =
        "rounded-2xl border border-[#5B82B2]/20 bg-white/85 p-5 text-center text-xs text-[#526583]";
      loading.textContent = "Memuat ucapan & doa restu...";
      listEl.appendChild(loading);
    } else if (wishes.length === 0) {
      const empty = document.createElement("p");
      empty.className =
        "rounded-2xl border border-dashed border-[#5B82B2]/30 bg-white/85 p-5 text-center text-xs text-[#526583]";
      empty.textContent = "Belum ada ucapan. Jadilah yang pertama memberikan doa restu!";
      listEl.appendChild(empty);
    } else {
      const slice = wishes.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
      );
      for (const item of slice) {
        listEl.appendChild(createWishCard(item));
      }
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

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cleanName = nameInput.value.trim();
    const cleanMessage = messageInput.value.trim();

    if (!cleanName || !cleanMessage) {
      errorEl?.classList.remove("hidden");
      return;
    }

    errorEl?.classList.add("hidden");

    if (useServerDb) {
      try {
        const res = await fetch("/api/wishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: cleanName,
            attendance: selectedAttendance,
            message: cleanMessage,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { wish?: WishItem };
          if (data.wish) {
            wishes = [data.wish, ...wishes];
          }
          messageInput.value = "";
          currentPage = 1;
          renderWishes();
          successEl?.classList.remove("hidden");
          window.setTimeout(() => successEl?.classList.add("hidden"), 3000);
          return;
        }
      } catch {
        // fallback below if network error
      }
    }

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

  void fetch("/api/wishes")
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { configured?: boolean; wishes?: WishItem[] } | null) => {
      isLoadingWishes = false;
      if (data?.configured && Array.isArray(data.wishes)) {
        useServerDb = true;
        wishes = data.wishes;
      } else {
        wishes = loadLocalWishes();
      }
      renderWishes();
    })
    .catch(() => {
      isLoadingWishes = false;
      wishes = loadLocalWishes();
      renderWishes();
    });
}

/** Initializes the cover page (/) and routes "Buka Undangan" to /undangan while preserving ?to=. */
export function initCoverPage(): void {
  const coverGate = document.getElementById("cover-gate");
  if (!coverGate) return;

  ensureGlobalListeners();
  document.body.style.overflow = "";
  shouldPlayAudio = false;
  stopAudio();

  const guestName = getGuestNameFromUrl();
  const coverGuestEl = document.getElementById("cover-guest-name");
  const openBtn = document.getElementById("open-invitation-btn") as HTMLAnchorElement | null;

  if (coverGuestEl) {
    coverGuestEl.textContent = guestName;
  }

  if (openBtn) {
    const rawTo = new URLSearchParams(window.location.search).get("to")?.trim();
    openBtn.href = rawTo
      ? `/undangan?to=${encodeURIComponent(rawTo)}`
      : "/undangan";

    if (!openBtn.dataset.bound) {
      openBtn.dataset.bound = "1";
      openBtn.addEventListener("click", () => {
        shouldPlayAudio = true;
        playAudioIfAllowed();
      });
    }
  }
}

/** Initializes the main invitation page (/undangan). */
export function initUndanganPage(): void {
  const heroEl = document.getElementById("hero");
  if (!heroEl) return;

  ensureGlobalListeners();
  document.body.style.overflow = "";
  shouldPlayAudio = true;
  playAudioIfAllowed();

  // Fallback for direct visits to /undangan when browser blocks initial autoplay
  const audio = getAudioElement();
  if (audio && audio.paused) {
    const unlockOnGesture = () => {
      playAudioIfAllowed();
    };
    window.addEventListener("pointerdown", unlockOnGesture, { once: true });
    window.addEventListener("touchstart", unlockOnGesture, { once: true });
  }

  const guestName = getGuestNameFromUrl();
  initScrollAnimations();
  initCountdown();
  initDigitalGift();
  initRsvp(guestName);
}
