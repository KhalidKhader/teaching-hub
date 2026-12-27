// Ordering questions: a fixed shuffle per question and the move used by the buttons.

/** Shuffled indexes. The same items always give the same order, and no item starts in its right place. */
export function shuffledOrder(items: string[]): number[] {
  let seed = [...items.join("|")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483647, 7);
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const order = items.map((_, i) => i);
  if (items.length < 2) return order;
  do {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.some((v, i) => v === i));
  return order;
}

/** Moves the item at `from` one place up (-1) or down (+1). */
export function moveItem(order: number[], from: number, step: -1 | 1): number[] {
  const next = [...order];
  [next[from], next[from + step]] = [next[from + step], next[from]];
  return next;
}

export const isInOrder = (order: number[]) => order.every((v, i) => v === i);
