import { gsap, ScrollTrigger, type Lenis } from "@/scripts/gsap-setup";

const SECTION_IDS = ["about", "projects", "contact"] as const;

export function initNavbar(lenis: Lenis | null): () => void {
  const navbar = document.getElementById("site-navbar");
  const mobileMenu = document.getElementById("mobile-menu");
  const openBtn = document.getElementById("mobile-menu-open");
  const closeBtn = document.getElementById("mobile-menu-close");
  const mobileLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("[data-mobile-link]"),
  );
  const hashLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not([data-mobile-link])'),
  );

  let isMenuOpen = false;
  let lastTrigger: HTMLElement | null = null;
  const cleanups: (() => void)[] = [];

  const mm = gsap.matchMedia();

  const setActiveIndicator = (activeId: string | null, immediate = false): void => {
    SECTION_IDS.forEach((id) => {
      const isActive = id === activeId;
      const indicator = document.querySelector<HTMLElement>(`[data-nav-indicator="${id}"]`);
      if (indicator) {
        const scaleX = isActive ? 1 : 0;
        if (immediate) {
          gsap.set(indicator, { scaleX });
        } else {
          gsap.to(indicator, {
            scaleX,
            duration: 0.3,
            ease: "power3.out",
            overwrite: "auto",
          });
        }
      }

      document.querySelectorAll<HTMLAnchorElement>(`[data-nav-link="${id}"]`).forEach((link) => {
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  };

  const getFocusableInMenu = (): HTMLElement[] => {
    if (!mobileMenu) return [];
    return Array.from(
      mobileMenu.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
  };

  const openMenu = (reducedMotion: boolean): void => {
    if (!mobileMenu || !openBtn || isMenuOpen) return;
    isMenuOpen = true;
    lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : openBtn;

    mobileMenu.classList.remove("hidden");
    mobileMenu.classList.add("flex");
    mobileMenu.setAttribute("aria-hidden", "false");
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    lenis?.stop();

    if (reducedMotion) {
      gsap.set(mobileMenu, { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(mobileLinks, { autoAlpha: 1, y: 0 });
    } else {
      const tl = gsap.timeline();
      tl.fromTo(
        mobileMenu,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "expo.inOut" },
      ).fromTo(
        mobileLinks,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" },
        "-=0.25",
      );
    }

    closeBtn?.focus();
  };

  const closeMenu = (reducedMotion: boolean, restoreFocus = true): void => {
    if (!mobileMenu || !openBtn || !isMenuOpen) return;
    isMenuOpen = false;

    // Move focus out of the dialog before it is removed from the accessibility
    // tree, otherwise the browser warns and focus is lost on aria-hidden.
    if (restoreFocus) {
      (lastTrigger ?? openBtn).focus();
    }

    mobileMenu.setAttribute("aria-hidden", "true");
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    lenis?.start();

    const finishHide = (): void => {
      mobileMenu.classList.add("hidden");
      mobileMenu.classList.remove("flex");
    };

    if (reducedMotion) {
      finishHide();
    } else {
      gsap.to(mobileMenu, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.4,
        ease: "expo.inOut",
        onComplete: finishHide,
      });
    }
  };

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    if (navbar) {
      gsap.fromTo(
        navbar,
        { yPercent: -100 },
        { yPercent: 0, duration: 0.8, ease: "expo.out", delay: 0.2 },
      );

      let isHidden = false;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          if (isMenuOpen) return;
          const scrollY = self.scroll();
          if (scrollY > 120 && self.direction === 1 && !isHidden) {
            isHidden = true;
            gsap.to(navbar, { yPercent: -100, duration: 0.35, ease: "power3.out" });
          } else if ((self.direction === -1 || scrollY <= 120) && isHidden) {
            isHidden = false;
            gsap.to(navbar, { yPercent: 0, duration: 0.35, ease: "power3.out" });
          }
        },
      });
    }

    SECTION_IDS.forEach((id) => {
      const section = document.getElementById(id);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (self.isActive) {
            setActiveIndicator(id, false);
          } else if (id === "about" && self.progress === 0) {
            setActiveIndicator(null, false);
          }
        },
      });
    });
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    if (navbar) {
      gsap.set(navbar, { yPercent: 0 });
    }
    SECTION_IDS.forEach((id) => {
      const section = document.getElementById(id);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (self.isActive) {
            setActiveIndicator(id, true);
          } else if (id === "about" && self.progress === 0) {
            setActiveIndicator(null, true);
          }
        },
      });
    });
  });

  const isReducedMotion = (): boolean =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onOpenClick = (): void => openMenu(isReducedMotion());
  const onCloseClick = (): void => closeMenu(isReducedMotion(), true);

  openBtn?.addEventListener("click", onOpenClick);
  closeBtn?.addEventListener("click", onCloseClick);

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!isMenuOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(isReducedMotion(), true);
      return;
    }
    if (event.key === "Tab") {
      const focusable = getFocusableInMenu();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  window.addEventListener("keydown", onKeyDown);

  const getNavbarOffset = (): number => (navbar?.offsetHeight ?? 0) + 8;

  const moveFocusTo = (target: HTMLElement): void => {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };

  const scrollToHash = (href: string, focusTarget = false): void => {
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;

    const offset = href === "#top" ? 0 : -getNavbarOffset();

    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1, offset });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: isReducedMotion() ? "auto" : "smooth" });
    }

    if (window.location.hash !== href) {
      history.pushState(null, "", href);
    }

    if (focusTarget) {
      moveFocusTo(target);
    }
  };

  mobileLinks.forEach((link) => {
    const onClick = (event: Event): void => {
      const href = link.getAttribute("href");
      if (!href?.startsWith("#")) return;
      event.preventDefault();
      // Focus the destination first so focus is never left behind inside a
      // dialog that is about to become aria-hidden.
      scrollToHash(href, true);
      closeMenu(isReducedMotion(), false);
    };
    link.addEventListener("click", onClick);
    cleanups.push(() => link.removeEventListener("click", onClick));
  });

  hashLinks.forEach((link) => {
    const onClick = (event: Event): void => {
      const href = link.getAttribute("href");
      if (!href?.startsWith("#")) return;
      event.preventDefault();
      scrollToHash(href, href !== "#top");
    };
    link.addEventListener("click", onClick);
    cleanups.push(() => link.removeEventListener("click", onClick));
  });

  return () => {
    mm.revert();
    openBtn?.removeEventListener("click", onOpenClick);
    closeBtn?.removeEventListener("click", onCloseClick);
    window.removeEventListener("keydown", onKeyDown);
    cleanups.forEach((fn) => fn());
    document.body.style.overflow = "";
  };
}
