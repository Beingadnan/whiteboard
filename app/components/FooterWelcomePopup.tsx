"use client";

import { useEffect, useState } from "react";

import { SITE_NAME, SITE_TAGLINE } from "../../lib/site";

/**
 * The one genuinely interactive piece of the footer.
 *
 * Extracted so Footer itself can be a server component: the footer carries the
 * site's NAP block and ~30 internal links, and as a client component none of
 * that reached crawlers that don't execute JavaScript.
 */
export default function FooterWelcomePopup() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem("footer-welcome-closed")) setShow(true);
    } catch {
      // Private browsing / blocked storage — just don't show the popup.
    }
  }, []);

  if (!show) return null;

  const close = () => {
    setShow(false);
    try {
      sessionStorage.setItem("footer-welcome-closed", "true");
    } catch {
      // ignore
    }
  };

  return (
    <div className="footer-edukyu-popup" role="dialog" aria-label="Welcome message">
      <button
        type="button"
        onClick={close}
        className="footer-edukyu-popup-close"
        aria-label="Close"
      >
        ×
      </button>
      <p className="footer-edukyu-popup-title">{SITE_NAME}</p>
      <p className="footer-edukyu-popup-text">
        {SITE_NAME} – {SITE_TAGLINE}
      </p>
    </div>
  );
}
