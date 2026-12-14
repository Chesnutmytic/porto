import { gsap, SplitText } from "@/scripts/gsap-setup";

export function initCta(): gsap.MatchMedia {
  const mm = gsap.matchMedia();

  const ctaBlock = document.querySelector<HTMLElement>('[data-anim="cta-block"]');
  const ctaTitle = document.querySelector<HTMLElement>('[data-anim="cta-title"]');
  const magneticEls = gsap.utils.toArray<HTMLElement>('[data-magnetic="true"]');

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    let split: SplitText | null = null;
    const cleanups: (() => void)[] = [];

    if (ctaBlock) {
      gsap.fromTo(
        ctaBlock,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          ease: "expo.inOut",
          scrollTrigger: {
            trigger: ctaBlock,
            start: "top 80%",
            once: true,
          },
        },
      );
    }

    if (ctaTitle) {
      split = SplitText.create(ctaTitle, {
        type: "lines",
        mask: "lines",
        aria: "auto",
      });
      gsap.set(split.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em" });

      gsap.fromTo(
        split.lines,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.0,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: {
            trigger: ctaBlock ?? ctaTitle,
            start: "top 72%",
            once: true,
          },
        },
      );
    }

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canHover) {
      const MAX_RADIUS = 80;
      const STRENGTH = 0.3;

      magneticEls.forEach((el) => {
        const moveX = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
        const moveY = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });

        const onPointerMove = (event: PointerEvent): void => {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = event.clientX - cx;
          const dy = event.clientY - cy;
          const distance = Math.hypot(dx, dy);

          if (distance <= Math.max(MAX_RADIUS, rect.width / 2 + 24)) {
            const clampedX = Math.max(-MAX_RADIUS, Math.min(MAX_RADIUS, dx)) * STRENGTH;
            const clampedY = Math.max(-MAX_RADIUS, Math.min(MAX_RADIUS, dy)) * STRENGTH;
            moveX(clampedX);
            moveY(clampedY);
          } else {
            moveX(0);
            moveY(0);
          }
        };

        const onPointerLeave = (): void => {
          moveX(0);
          moveY(0);
        };

        el.addEventListener("pointermove", onPointerMove);
        el.addEventListener("pointerleave", onPointerLeave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", onPointerMove);
          el.removeEventListener("pointerleave", onPointerLeave);
          gsap.set(el, { x: 0, y: 0 });
        });
      });
    }

    return () => {
      split?.revert();
      cleanups.forEach((fn) => fn());
    };
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    if (ctaBlock) gsap.set(ctaBlock, { clipPath: "inset(0% 0% 0% 0%)" });
    gsap.set(magneticEls, { x: 0, y: 0 });
  });

  return mm;
}
