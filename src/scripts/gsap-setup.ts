import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

gsap.defaults({
  ease: "power3.out",
  duration: 0.9,
});

export type SmoothScrollHandle = {
  lenis: Lenis | null;
  destroy: () => void;
};

export function initSmoothScroll(): SmoothScrollHandle {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    return {
      lenis: null,
      destroy: () => undefined,
    };
  }

  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
  });

  lenis.on("scroll", ScrollTrigger.update);

  const onTick = (time: number): void => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    },
  };
}

export { gsap, ScrollTrigger, SplitText };
export type { Lenis };
