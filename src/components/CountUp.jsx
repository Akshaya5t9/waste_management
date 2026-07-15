import { useEffect, useRef, useState } from "react";

// Animates a numeric value from 0 to `value` on mount/change. Non-numeric
// values (strings like "₹42/kg") are rendered as-is, unanimated.
export default function CountUp({ value, duration = 700 }) {
  const isNumber = typeof value === "number" && Number.isFinite(value);
  const [display, setDisplay] = useState(isNumber ? 0 : value);
  const frame = useRef(null);

  useEffect(() => {
    if (!isNumber) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const from = 0;
    const to = value;

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <>{display}</>;
}
