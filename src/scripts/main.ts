import { initAbout } from "@/scripts/animations/about";
import { initCta } from "@/scripts/animations/cta";
import { initFooter } from "@/scripts/animations/footer";
import { initHero } from "@/scripts/animations/hero";
import { initNavbar } from "@/scripts/animations/navbar";
import { initProjects } from "@/scripts/animations/projects";
import { initSmoothScroll, ScrollTrigger } from "@/scripts/gsap-setup";

export function initPortfolioAnimations(): void {
  let cleanups: (() => void)[] = [];
  let initialized = false;

  const destroyAll = (): void => {
    cleanups.forEach((fn) => fn());
    cleanups = [];
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    initialized = false;
  };

  const start = async (): Promise<void> => {
    if (initialized) return;
    initialized = true;

    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, 400);
        }),
      ]);
    } catch {
      // Proceed cleanly if Font Loading API is unavailable
    }

    const smooth = initSmoothScroll();
    const navbarCleanup = initNavbar(smooth.lenis);
    const heroMm = initHero();
    const aboutMm = initAbout();
    const projectsMm = initProjects();
    const ctaMm = initCta();
    const footerCleanup = initFooter(smooth.lenis);

    cleanups.push(
      () => smooth.destroy(),
      navbarCleanup,
      () => heroMm.revert(),
      () => aboutMm.revert(),
      () => projectsMm.revert(),
      () => ctaMm.revert(),
      footerCleanup,
    );

    ScrollTrigger.refresh();
  };

  const onLoad = (): void => {
    ScrollTrigger.refresh();
  };

  window.addEventListener("load", onLoad, { once: true });
  window.addEventListener("pagehide", destroyAll, { once: true });
  document.addEventListener("astro:before-swap", destroyAll, { once: true });

  void start();
}
