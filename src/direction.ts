export function inlineArrows(element: Element) {
  return getComputedStyle(element).direction === "rtl"
    ? (["ArrowRight", "ArrowLeft"] as const)
    : (["ArrowLeft", "ArrowRight"] as const);
}
