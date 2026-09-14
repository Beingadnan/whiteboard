"use client";

import { useState } from "react";
import { toast } from "react-toastify";

const FIELD =
  "w-full px-3.5 py-2.5 text-sm rounded-xl border border-[color:var(--border-subtle)] " +
  "bg-[color:var(--surface-sunken)] text-[color:var(--text-primary)] " +
  "placeholder:text-[color:var(--text-muted)] " +
  "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition";

const PARTNER_TYPES = [
  "Education consultant",
  "Coaching institute",
  "Training centre",
  "Career counsellor",
  "Individual advisor",
  "Other",
];

export default function PartnerForm() {
  const initial = {
    name: "",
    phone: "",
    email: "",
    organisation: "",
    city: "",
    partnerType: "",
    message: "",
  };
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.name.trim() || !data.phone.trim()) {
      toast.error("Please enter your name and contact number.", { icon: false });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/submit-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          email: data.email,
          // Keep the sheet's existing column shape: reuse university/course
          // for the partner-specific fields rather than inventing new columns.
          university: data.organisation,
          course: data.partnerType,
          message: [data.city && `City: ${data.city}`, data.message]
            .filter(Boolean)
            .join(" — "),
          source: "Partner application",
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(
          "Application received. Our partnership team will contact you within one working day.",
          { icon: false }
        );
        setData(initial);
      } else {
        toast.error("Something went wrong. Please try again.", { icon: false });
      }
    } catch {
      toast.error("Submission failed. Please try again.", { icon: false });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[color:var(--surface-raised)] border border-[color:var(--border-subtle)] p-6 shadow-[var(--shadow-lifted)]">
      <h2 className="text-lg font-bold text-[color:var(--text-primary)]">
        Apply to partner
      </h2>
      <p className="mt-1 mb-4 text-xs text-[color:var(--text-secondary)]">
        No joining fee. We&rsquo;ll call you within one working day.
      </p>

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label htmlFor="pf-name" className="sr-only">Your name</label>
          <input id="pf-name" name="name" value={data.name} onChange={onChange}
            required autoComplete="name" placeholder="Your name *" className={FIELD} />
        </div>
        <div>
          <label htmlFor="pf-phone" className="sr-only">Contact number</label>
          <input id="pf-phone" name="phone" type="tel" value={data.phone} onChange={onChange}
            required autoComplete="tel" inputMode="tel" placeholder="Contact number *" className={FIELD} />
        </div>
        <div>
          <label htmlFor="pf-email" className="sr-only">Email address</label>
          <input id="pf-email" name="email" type="email" value={data.email} onChange={onChange}
            autoComplete="email" placeholder="Email address" className={FIELD} />
        </div>
        <div>
          <label htmlFor="pf-org" className="sr-only">Organisation name</label>
          <input id="pf-org" name="organisation" value={data.organisation} onChange={onChange}
            autoComplete="organization" placeholder="Organisation / business name" className={FIELD} />
        </div>
        <div>
          <label htmlFor="pf-city" className="sr-only">City</label>
          <input id="pf-city" name="city" value={data.city} onChange={onChange}
            autoComplete="address-level2" placeholder="City" className={FIELD} />
        </div>
        <div>
          <label htmlFor="pf-type" className="sr-only">Partner type</label>
          <select id="pf-type" name="partnerType" value={data.partnerType} onChange={onChange} className={FIELD}>
            <option value="">What best describes you?</option>
            {PARTNER_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pf-message" className="sr-only">Message</label>
          <textarea id="pf-message" name="message" value={data.message} onChange={onChange}
            rows={3} placeholder="Roughly how many students do you advise each year?" className={FIELD} />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm
                     shadow-[var(--shadow-card)] transition disabled:opacity-60 disabled:cursor-not-allowed
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
        >
          {busy ? "Submitting…" : "Submit application"}
        </button>
      </form>
    </div>
  );
}
