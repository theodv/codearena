import { it, expect } from "vitest";
import { keyboardInset } from "./mobileViewport";
it("lifts controls above an editing keyboard and accounts for visual viewport panning", () => {
  expect(
    keyboardInset(844, { height: 500, offsetTop: 0, scale: 1 }, true),
  ).toBe(344);
  expect(
    keyboardInset(844, { height: 400, offsetTop: 100, scale: 1 }, true),
  ).toBe(344);
});
it("does not mistake the browser bar, pinch zoom, or non-editing layout changes for a keyboard", () => {
  expect(
    keyboardInset(844, { height: 760, offsetTop: 0, scale: 1 }, true),
  ).toBe(0);
  expect(
    keyboardInset(844, { height: 400, offsetTop: 0, scale: 2 }, true),
  ).toBe(0);
  expect(
    keyboardInset(844, { height: 500, offsetTop: 0, scale: 1 }, false),
  ).toBe(0);
});
