export default function StarRating({ value = 0, count, onRate, size = "text-sm" }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <span className={`inline-flex items-center gap-1 ${size}`}>
      {stars.map((s) => (
        <span
          key={s}
          onClick={onRate ? () => onRate(s) : undefined}
          className={`${onRate ? "cursor-pointer" : ""} ${s <= Math.round(value) ? "text-gold" : "text-rule"}`}
        >
          ★
        </span>
      ))}
      {typeof count === "number" && (
        <span className="label ml-1 text-[9px] text-bone2">
          {value.toFixed(1)} ({count})
        </span>
      )}
    </span>
  );
}
