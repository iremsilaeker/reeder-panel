import { getStatusBadgeStyles } from "../lib/api";

export default function StatusBadge({ status }) {
  return (
    <span className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeStyles(status)}`}>
      {status}
    </span>
  );
}