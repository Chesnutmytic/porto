import { gsap } from "@/scripts/gsap-setup";

export function initProjects(): gsap.MatchMedia {
  const mm = gsap.matchMedia();

  const listEl = document.querySelector<HTMLElement>('[data-anim="projects-list"]');
  const rowWraps = gsap.utils.toArray<HTMLElement>('[data-anim="project-row-wrap"]');
  const lines = gsap.utils.toArray<HTMLElement>('[data-anim="project-line"]');
  const rows = gsap.utils.toArray<HTMLAnchorElement>('[data-anim="project-row"]');
  const preview = document.getElementById("project-preview");
  const previewItems = gsap.utils.toArray<HTMLElement>("[data-preview-item]");

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    if (rowWraps.length > 0) {
      if (lines.length > 0) {
        gsap.fromTo(
          lines,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.7,
            stagger: 0.06,
            ease: "expo.inOut",
            scrollTrigger: {
              trigger: lines[0],
              start: "top 82%",
              once: true,
            },
          },
        );
      }

      rowWraps.forEach((wrap, index) => {
        const row = rows[index];
        if (!row) return;

        gsap.fromTo(
          row,
          { y: 40, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: wrap,
              start: "top 82%",
              once: true,
            },
          },
        );
      });
    }

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const cleanups: (() => void)[] = [];

    if (canHover && isDesktop && listEl && preview && rows.length > 0) {
      gsap.set(preview, { xPercent: 0, yPercent: 0, scale: 0.9, autoAlpha: 0 });
      const moveX = gsap.quickTo(preview, "x", { duration: 0.5, ease: "power3.out" });
      const moveY = gsap.quickTo(preview, "y", { duration: 0.5, ease: "power3.out" });

      const showPreviewForIndex = (index: string | undefined): boolean => {
        let matched = false;
        previewItems.forEach((item) => {
          const isMatch = item.dataset.previewItem === index;
          item.style.opacity = isMatch ? "1" : "0";
          if (isMatch) matched = true;
        });
        return matched;
      };

      const setPreviewVisible = (isVisible: boolean): void => {
        gsap.to(preview, {
          autoAlpha: isVisible ? 1 : 0,
          scale: isVisible ? 1 : 0.9,
          duration: isVisible ? 0.3 : 0.25,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      const onPointerMove = (event: PointerEvent): void => {
        const clampedX = Math.min(event.clientX + 32, window.innerWidth - 344);
        const preferredY = event.clientY > 310 ? event.clientY - 236 : event.clientY + 28;
        const clampedY = Math.max(84, Math.min(preferredY, window.innerHeight - 236));
        moveX(clampedX);
        moveY(clampedY);
      };

      const onListEnter = (): void => {
        gsap.to(preview, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.3,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      const onListLeave = (): void => {
        gsap.to(preview, {
          autoAlpha: 0,
          scale: 0.9,
          duration: 0.25,
          ease: "power3.out",
          overwrite: "auto",
        });
        rows.forEach((row) => {
          row.style.opacity = "";
        });
      };

      listEl.addEventListener("pointermove", onPointerMove);
      listEl.addEventListener("pointerenter", onListEnter);
      listEl.addEventListener("pointerleave", onListLeave);
      cleanups.push(() => {
        listEl.removeEventListener("pointermove", onPointerMove);
        listEl.removeEventListener("pointerenter", onListEnter);
        listEl.removeEventListener("pointerleave", onListLeave);
      });

      rows.forEach((row) => {
        const onRowEnter = (): void => {
          const matched = showPreviewForIndex(row.dataset.projectIndex);
          rows.forEach((other) => {
            other.style.opacity = other === row ? "1" : "0.4";
          });
          setPreviewVisible(matched);
        };

        // Keyboard users get the same preview: focus reveals the image, parked
        // beside the row instead of following a cursor that isn't there.
        const onRowFocus = (): void => {
          const matched = showPreviewForIndex(row.dataset.projectIndex);
          rows.forEach((other) => {
            other.style.opacity = other === row ? "1" : "0.4";
          });
          if (!matched) {
            setPreviewVisible(false);
            return;
          }

          const rect = row.getBoundingClientRect();
          moveX(Math.max(0, window.innerWidth - 352));
          moveY(Math.max(84, Math.min(rect.top + rect.height / 2 - 110, window.innerHeight - 236)));
          setPreviewVisible(true);
        };

        const onRowBlur = (): void => {
          window.setTimeout(() => {
            const active = document.activeElement;
            const stillOnRow =
              active instanceof HTMLElement && active.matches('[data-anim="project-row"]');
            if (stillOnRow) return;
            setPreviewVisible(false);
            rows.forEach((other) => {
              other.style.opacity = "";
            });
          }, 0);
        };

        row.addEventListener("pointerenter", onRowEnter);
        row.addEventListener("focus", onRowFocus);
        row.addEventListener("blur", onRowBlur);
        cleanups.push(() => {
          row.removeEventListener("pointerenter", onRowEnter);
          row.removeEventListener("focus", onRowFocus);
          row.removeEventListener("blur", onRowBlur);
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      if (preview) {
        gsap.set(preview, { autoAlpha: 0 });
      }
      rows.forEach((row) => {
        row.style.opacity = "";
      });
    };
  });

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(lines, { scaleX: 1 });
    gsap.set(rows, { y: 0, autoAlpha: 1 });
    if (preview) {
      gsap.set(preview, { autoAlpha: 0 });
    }
  });

  return mm;
}
