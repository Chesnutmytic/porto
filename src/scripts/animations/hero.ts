import { gsap, ScrollTrigger, SplitText } from "@/scripts/gsap-setup";

export function initHero(): gsap.MatchMedia {
  const mm = gsap.matchMedia();

  const lineTop = document.querySelector<HTMLElement>('[data-anim="hero-line-top"]');
  const lineBottom = document.querySelector<HTMLElement>('[data-anim="hero-line-bottom"]');
  const titleEl = document.querySelector<HTMLElement>('[data-anim="hero-title"]');
  const metaTop = gsap.utils.toArray<HTMLElement>('[data-anim="hero-meta-top"]');
  const leadEl = document.querySelector<HTMLElement>('[data-anim="hero-lead"]');
  const focusEl = document.querySelector<HTMLElement>('[data-anim="hero-focus"]');
  const shapeEl = document.querySelector<HTMLElement>('[data-anim="hero-shape"]');
  const heroLayer = document.querySelector<HTMLElement>('[data-anim="hero-layer"]');
  const heroSection = document.getElementById("top");
  const aboutSection = document.getElementById("about");

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    let split: SplitText | null = null;
    const tl = gsap.timeline();

    if (heroSection && aboutSection) {
      ScrollTrigger.create({
        trigger: heroSection,
        start: "top top",
        endTrigger: aboutSection,
        end: "top top",
        pin: heroSection,
        pinSpacing: false,
        anticipatePin: 1,
      });
    }

    if (lineTop) {
      tl.fromTo(lineTop, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "expo.inOut" }, 0);
    }

    if (titleEl) {
      gsap.set(titleEl, { autoAlpha: 1 });
      try {
        split = SplitText.create(titleEl, {
          type: "lines",
          mask: "lines",
          aria: "auto",
        });
        gsap.set(split.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em" });
        tl.fromTo(
          split.lines,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: "expo.out",
          },
          0.18,
        );
      } catch {
        tl.fromTo(
          titleEl,
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out" },
          0.18,
        );
      }
    }

    if (metaTop.length > 0) {
      tl.fromTo(
        metaTop,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.6",
      );
    }

    if (lineBottom) {
      tl.fromTo(
        lineBottom,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.75, ease: "expo.inOut" },
        "-=0.65",
      );
    }

    const bottomItems = [leadEl, focusEl].filter(Boolean) as HTMLElement[];
    if (bottomItems.length > 0) {
      tl.fromTo(
        bottomItems,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: "power3.out",
        },
        "-=0.55",
      );
    }

    if (shapeEl) {
      tl.fromTo(
        shapeEl,
        { autoAlpha: 0, scale: 0.8 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.7,
          ease: "power3.out",
        },
        "-=0.6",
      );
    }

    if (titleEl) {
      gsap.to(titleEl, {
        yPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: titleEl,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }

    return () => {
      split?.revert();
    };
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    const hiddenEls = [titleEl, ...metaTop, leadEl, focusEl, shapeEl].filter(
      Boolean,
    ) as HTMLElement[];
    gsap.set(hiddenEls, { autoAlpha: 1, y: 0, yPercent: 0, scale: 1 });
    if (heroLayer) {
      gsap.set(heroLayer, { yPercent: 0, scale: 1, opacity: 1 });
    }
    const lines = [lineTop, lineBottom].filter(Boolean) as HTMLElement[];
    gsap.set(lines, { scaleX: 1 });
  });

  return mm;
}
