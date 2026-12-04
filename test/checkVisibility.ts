export function installCheckVisibilityStub(): () => void {
  const had = Object.prototype.hasOwnProperty.call(
    Element.prototype,
    "checkVisibility",
  );
  const previous = Object.getOwnPropertyDescriptor(
    Element.prototype,
    "checkVisibility",
  );

  function isVisible(
    element: Element,
    options: CheckVisibilityOptions,
  ): boolean {
    if (!element.isConnected) return false;
    if (getComputedStyle(element).display === "contents") return false;
    for (
      let node: Element | null = element;
      node;
      node = node.parentElement
    ) {
      if (getComputedStyle(node).display === "none") return false;
      const parent: Element | null = node.parentElement;
      if (
        parent instanceof HTMLDetailsElement &&
        !parent.open &&
        !(
          node instanceof HTMLElement &&
          node.localName === "summary" &&
          node === parent.querySelector(":scope > summary")
        )
      ) {
        return false;
      }
    }
    if (options.visibilityProperty || options.checkVisibilityCSS) {
      const visibility = getComputedStyle(element).visibility;
      if (visibility === "hidden" || visibility === "collapse") return false;
    }
    return true;
  }

  function checkVisibility(
    this: Element,
    options: CheckVisibilityOptions = {},
  ): boolean {
    return isVisible(this, options);
  }

  Object.defineProperty(Element.prototype, "checkVisibility", {
    configurable: true,
    writable: true,
    value: checkVisibility,
  });

  return () => {
    if (had && previous) {
      Object.defineProperty(Element.prototype, "checkVisibility", previous);
    } else {
      delete (Element.prototype as { checkVisibility?: unknown })
        .checkVisibility;
    }
  };
}
