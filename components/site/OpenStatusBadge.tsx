"use client";

import { useEffect, useState } from "react";
import { getLiveHoursStatus, type LiveHoursStatus } from "@/lib/hours";

export function OpenStatusBadge({
  hours,
  state,
  compact = false,
}: {
  hours: string;
  state: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<LiveHoursStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(getLiveHoursStatus(hours, state));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [hours, state]);

  if (!status) return null;

  return (
    <span
      className={`lx-open-pill ${status.open ? "is-open" : "is-closed"}${compact ? " is-compact" : ""}`}
      title={hours}
    >
      <span className="lx-open-dot" aria-hidden="true" />
      <span>{compact ? status.shortLabel : status.label}</span>
    </span>
  );
}
