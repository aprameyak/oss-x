"use client";

import { useState } from "react";

export function SendDigestButton({ enabled }: { enabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (!enabled) return null;

  async function send() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/digest", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMsg(data.error ?? "send failed");
        return;
      }
      setMsg("sent");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button
        type="button"
        className="rounded-md border border-[var(--line)] px-3 py-1.5"
        disabled={busy}
        onClick={() => void send()}
      >
        {busy ? "Sending…" : "Email digest"}
      </button>
      {msg ? <span className="text-[var(--muted)]">{msg}</span> : null}
    </div>
  );
}
