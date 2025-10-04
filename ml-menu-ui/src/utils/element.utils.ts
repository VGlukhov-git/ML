import debounce from "debounce";

export const checkCollision = (
  element: Element | null,
  x: number,
  y: number
) => {
  if (element === null) return false;
  const rect = element.getBoundingClientRect();
  if (
    x > rect.x &&
    x < rect.x + rect.width &&
    y > rect.y &&
    y < rect.y + rect.height
  )
    return true;
  return false;
};

export const applyHoverState = (element: Element, isHovered: boolean) =>
  isHovered && element.getAttribute("data-ignore-hover") !== "true"
    ? element.classList.add("hover")
    : element.classList.remove("hover");

export const applyActiveState = (element: Element, isActive: boolean) =>
  isActive && element.getAttribute("data-ignore-active") !== "true"
    ? element.classList.add("active")
    : element.classList.remove("active");

export const createMouseEvent = (x: number, y: number) =>
  new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
  });

export const dispatchEvent = debounce((x: number, y: number, ch: Element) => {
  ch.dispatchEvent(createMouseEvent(x, y));
}, 100);
