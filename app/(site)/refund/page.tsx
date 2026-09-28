import LegalPage, { legalMetadata } from "@/app/components/LegalPage";

/** Content: Sanity Studio → Pages → Refund policy. */
export function generateMetadata() {
  return legalMetadata("legal-refund", "/refund", {
    title: "Refund & Cancellation Policy | SuccessMentorix",
    description:
      "SuccessMentorix refund and cancellation policy: when service fees are refunded, how university fee refunds work, and how to request a refund.",
  });
}

export default function Page() {
  return <LegalPage id="legal-refund" />;
}
