"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Inauguration invite shown as a modal on every homepage visit.
 *
 * Deliberately not remembered in storage: it reopens each time the homepage
 * loads. Only rendered on the client so the server HTML stays popup-free.
 */
export default function InaugurationPopup() {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  const [isClosed, setIsClosed] = useState(false);
  const isOpen = isClient && !isClosed;

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsClosed(true);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/65 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Inauguration ceremony invitation"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsClosed(true);
      }}
    >
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsClosed(true)}
          className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 flex items-center justify-center transition-all duration-200 border border-slate-200 shadow-lg z-20"
          aria-label="Close Popup"
        >
          <span className="text-base font-bold">✕</span>
        </button>

        <Image
          src="/home/inauguration-invite.png"
          alt="SuccessMentorix Pvt. Ltd. invites you to the inauguration ceremony of our new office on 12 October 2026 at 1:30 PM — Office No. S-6, 2nd Floor, A-84, Sector-4, Noida."
          width={1024}
          height={1536}
          priority
          sizes="(max-width: 640px) 92vw, 480px"
          className="block w-auto h-auto max-w-full max-h-[88vh] rounded-2xl shadow-2xl"
        />
      </div>
    </div>
  );
}
