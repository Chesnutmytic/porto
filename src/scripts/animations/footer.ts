import { gsap, type Lenis } from "@/scripts/gsap-setup";

export function initFooter(lenis: Lenis | null): () => void {
  const mm = gsap.matchMedia();

  const cols = gsap.utils.toArray<HTMLElement>('[data-anim="footer-col"]');
  const wordmark = document.querySelector<HTMLElement>('[data-anim="footer-wordmark"]');
  const backToTopBtn = document.getElementById("back-to-top");
  const timeEl = document.getElementById("local-time");

  const updateTime = (): void => {
    if (!timeEl) return;
    try {
      const formatted = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      timeEl.textContent = formatted.replace(".", ":");
    } catch {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const min = String(now.getMinutes()).padStart(2, "0");
      timeEl.textContent = `${hh}:${min}`;
    }
  };

  updateTime();
  const intervalId = window.setInterval(updateTime, 30_000);

  const onBackToTop = (): void => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  backToTopBtn?.addEventListener("click", onBackToTop);

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    if (cols.length > 0) {
      gsap.fromTo(
        cols,
        { y: 24, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cols[0],
            start: "top 88%",
            once: true,
          },
        },
      );
    }

    if (wordmark) {
      gsap.fromTo(
        wordmark,
        { yPercent: 30 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wordmark,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        },
      );
    }
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(cols, { y: 0, autoAlpha: 1 });
    if (wordmark) gsap.set(wordmark, { yPercent: 0 });
  });

  return () => {
    mm.revert();
    window.clearInterval(intervalId);
    backToTopBtn?.removeEventListener("click", onBackToTop);
  };
}
