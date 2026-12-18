import { useEffect, useState } from "react";

/** Draws attention to something for a few seconds, e.g. the "Pay now" button. */
export default function useHighlight(duration = 4000) {
  const [isHighlighted, setIsHighlighted] = useState(false);

  useEffect(() => {
    if (!isHighlighted) return;
    const timer = setTimeout(() => setIsHighlighted(false), duration);
    return () => clearTimeout(timer);
  }, [isHighlighted, duration]);

  return { isHighlighted, highlight: () => setIsHighlighted(true) };
}

export const HIGHLIGHT_CLASS =
  "ring-4 ring-amber-400 ring-offset-2 animate-pulse";
