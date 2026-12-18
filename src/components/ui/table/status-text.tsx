const COLOURS: Record<string, string> = {
  APPROVED: "#10B981",
  PENDING: "#FFA500",
  REJECTED: "#EF4444",
  UNDER_REVIEW: "#3B82F6",
  CANCELLED: "#6B7280",
  REVIEWED: "#7C3AED",
  VERIFIED: "#047857",
};

/** An application status in its colour, e.g. UNDER_REVIEW as "UNDER REVIEW". */
export default function StatusText({ status }: { status?: string | null }) {
  if (!status) return null;
  return (
    <span style={{ color: COLOURS[status] ?? "#6B7280" }}>
      {status.replace(/_/g, " ")}
    </span>
  );
}
