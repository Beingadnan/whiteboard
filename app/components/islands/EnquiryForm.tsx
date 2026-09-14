"use client";

import { useState } from "react";
import { toast } from "react-toastify";

export interface EnquiryFormProps {
  /** Lead-source label recorded in the sheet. */
  source: string;
  /** Pre-selected university name, when the page is about one. */
  university?: string;
  /** Pre-selected course name, when the page is about one. */
  course?: string;
  /** Course options for the dropdown. Omit to render a free-text field. */
  courseOptions?: string[];
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  /** Render a message textarea. */
  withMessage?: boolean;
  className?: string;
}

const FIELD =
  "w-full px-3.5 py-2.5 text-sm rounded-xl border border-[color:var(--border-subtle)] " +
  "bg-[color:var(--surface-sunken)] text-[color:var(--text-primary)] " +
  "placeholder:text-[color:var(--text-muted)] " +
  "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition";

export default function EnquiryForm({
  source,
  university = "",
  course = "",
  courseOptions,
  heading = "Free Admission Counselling",
  subheading = "Get fees, syllabus and eligibility on WhatsApp. No charges.",
  submitLabel = "Get Free Guidance",
  withMessage = false,
  className = "",
}: EnquiryFormProps) {
  const initial = { name: "", email: "", phone: "", university, course, message: "" };
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.name.trim() || !data.phone.trim()) {
      toast.error("Please enter your name and phone number.", { icon: false });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/submit-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Request received. Our counsellor will call you shortly.", { icon: false });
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
    <div
      className={
        "rounded-2xl bg-[color:var(--surface-raised)] border border-[color:var(--border-subtle)] " +
        "p-6 shadow-[var(--shadow-lifted)] " +
        className
      }
    >
      <h2 className="text-lg font-bold text-[color:var(--text-primary)]">{heading}</h2>
      <p className="mt-1 mb-4 text-xs text-[color:var(--text-secondary)]">{subheading}</p>

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label htmlFor="ef-name" className="sr-only">Full name</label>
          <input id="ef-name" name="name" value={data.name} onChange={onChange}
            required autoComplete="name" placeholder="Full name *" className={FIELD} />
        </div>
        <div>
          <label htmlFor="ef-phone" className="sr-only">Phone number</label>
          <input id="ef-phone" name="phone" type="tel" value={data.phone} onChange={onChange}
            required autoComplete="tel" inputMode="tel" placeholder="Phone number *" className={FIELD} />
        </div>
        <div>
          <label htmlFor="ef-email" className="sr-only">Email address</label>
          <input id="ef-email" name="email" type="email" value={data.email} onChange={onChange}
            autoComplete="email" placeholder="Email address" className={FIELD} />
        </div>

        {courseOptions?.length ? (
          <div>
            <label htmlFor="ef-course" className="sr-only">Course</label>
            <select id="ef-course" name="course" value={data.course} onChange={onChange} required className={FIELD}>
              <option value="">Select a course *</option>
              {courseOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        ) : null}

        {withMessage ? (
          <div>
            <label htmlFor="ef-message" className="sr-only">Message</label>
            <textarea id="ef-message" name="message" value={data.message} onChange={onChange}
              rows={3} placeholder="Anything you'd like us to know?" className={FIELD} />
          </div>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm
                     shadow-[var(--shadow-card)] transition disabled:opacity-60 disabled:cursor-not-allowed
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
        >
          {busy ? "Submitting…" : submitLabel}
        </button>

        <p className="text-[11px] leading-relaxed text-[color:var(--text-muted)]">
          Counselling is free. We never charge students a processing fee.
        </p>
      </form>
    </div>
  );
}
