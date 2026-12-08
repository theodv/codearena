import { useEffect } from "react";
import { keyboardInset } from "../game/mobileViewport";
export function useMobileViewport() {
  useEffect(() => {
    const root = document.documentElement,
      viewport = window.visualViewport;
    const update = () => {
      const editing = !!document.activeElement?.matches(
        'input, textarea, [contenteditable="true"]',
      );
      const inset = viewport
        ? keyboardInset(window.innerHeight, viewport, editing)
        : 0;
      root.style.setProperty(
        "--visual-height",
        `${viewport?.height ?? window.innerHeight}px`,
      );
      root.style.setProperty("--keyboard-inset", `${inset}px`);
      root.dataset.softKeyboard = inset ? "true" : "false";
    };
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      root.style.removeProperty("--visual-height");
      root.style.removeProperty("--keyboard-inset");
      delete root.dataset.softKeyboard;
    };
  }, []);
}
