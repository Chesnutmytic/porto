import { gsap, SplitText } from "@/scripts/gsap-setup";

export function initAbout(): gsap.MatchMedia {
  const mm = gsap.matchMedia();

  const paragraphsContainer = document.querySelector<HTMLElement>('[data-anim="about-paragraphs"]');
  const statEls = gsap.utils.toArray<HTMLElement>('[data-anim="stat-number"]');
  const skillLines = gsap.utils.toArray<HTMLElement>('[data-anim="skill-line"]');
  const photoWrap = document.querySelector<HTMLElement>('[data-anim="about-photo-wrap"]');
  const photoScale = document.querySelector<HTMLElement>('[data-anim="about-photo"]');
  const photoImg = document.querySelector<HTMLElement>('[data-anim="about-photo-img"]');

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    let split: SplitText | null = null;
    const cleanups: (() => void)[] = [];

    if (paragraphsContainer) {
      const paragraphs = paragraphsContainer.querySelectorAll("p");
      split = SplitText.create(paragraphs, {
        type: "lines",
        aria: "none",
      });

      gsap.fromTo(
        split.lines,
        { opacity: 0.6 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: paragraphsContainer,
            start: "top 85%",
            end: "top 35%",
            scrub: true,
          },
        },
      );
    }

    statEls.forEach((el) => {
      const prefix = el.dataset.prefix ?? "";
      const target = Number(el.dataset.target ?? "0");
      const suffix = el.dataset.suffix ?? "";
      const counter = { value: 0 };

      gsap.to(counter, {
        value: target,
        duration: 1.4,
        ease: "power3.out",
        snap: { value: 1 },
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true,
        },
        onStart: () => {
          el.textContent = `${prefix}0${suffix}`;
        },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(counter.value)}${suffix}`;
        },
      });
    });

    if (skillLines.length > 0) {
      gsap.fromTo(
        skillLines,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: "expo.inOut",
          scrollTrigger: {
            trigger: skillLines[0],
            start: "top 85%",
            once: true,
          },
        },
      );
    }

    if (photoWrap && photoScale) {
      const photoTl = gsap.timeline({
        scrollTrigger: {
          trigger: photoWrap,
          start: "top 82%",
          once: true,
        },
      });

      photoTl
        .fromTo(
          photoWrap,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.out" },
        )
        .fromTo(photoScale, { scale: 1.15 }, { scale: 1, duration: 1.1, ease: "expo.out" }, 0);
    }

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canHover && photoWrap && photoImg) {
      gsap.set(photoImg, { filter: "grayscale(100%) contrast(1.06)", scale: 1 });

      const onEnter = (): void => {
        gsap.to(photoImg, {
          filter: "grayscale(0%) contrast(1)",
          scale: 1.04,
          duration: 0.65,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      const onLeave = (): void => {
        gsap.to(photoImg, {
          filter: "grayscale(100%) contrast(1.06)",
          scale: 1,
          duration: 0.55,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      photoWrap.addEventListener("pointerenter", onEnter);
      photoWrap.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        photoWrap.removeEventListener("pointerenter", onEnter);
        photoWrap.removeEventListener("pointerleave", onLeave);
      });
    }

    return () => {
      split?.revert();
      cleanups.forEach((fn) => fn());
    };
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    statEls.forEach((el) => {
      const prefix = el.dataset.prefix ?? "";
      const target = el.dataset.target ?? "0";
      const suffix = el.dataset.suffix ?? "";
      el.textContent = `${prefix}${target}${suffix}`;
    });
    gsap.set(skillLines, { scaleX: 1 });
    if (photoWrap) gsap.set(photoWrap, { clipPath: "inset(0% 0% 0% 0%)" });
    if (photoScale) gsap.set(photoScale, { scale: 1 });
    if (photoImg) gsap.set(photoImg, { clearProps: "filter,transform" });
  });

  return mm;
}
