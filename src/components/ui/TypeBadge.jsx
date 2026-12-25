import { badgeColors } from "../typeColors.js";

export default function TypeBadge({ type, small = false }) {
  return (
    <span
      className={`type-badge inline-block whitespace-nowrap rounded-full font-semibold ${badgeColors[type] ?? "bg-gray-200 text-gray-900"} ${small ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"}`}>
      {type}
    </span>
  );
}
