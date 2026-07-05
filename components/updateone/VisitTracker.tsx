"use client";

import { useEffect } from "react";

// Fires a single, best-effort write into page_views using the generic
// CRUD API we already have (POST /api/page_views) — a small, real
// demonstration of the schema's own analytics tables being used by the
// page they describe. Never blocks rendering and never throws visibly.
export default function VisitTracker({ profileId }: { profileId: string }) {
  useEffect(() => {
    const key = "pf_session_id";
    let sessionId = sessionStorage.getItem(key);
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem(key, sessionId);
    }

    fetch("/api/page_views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity_type: "profile",
        entity_id: profileId,
        path: window.location.pathname,
        referer: document.referrer || null,
        device_type: window.innerWidth < 768 ? "mobile" : "desktop",
        session_id: sessionId,
      }),
    }).catch(() => {
      // Analytics is best-effort — a failed insert should never affect the visitor.
    });
  }, [profileId]);

  return null;
}
