/** Ref callback: moves focus to an element that replaces the one just used, without scrolling the page. */
export const focusOnMount = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
