import LegalPage, { legalMetadata } from "@/app/components/LegalPage";

/** Content: Sanity Studio → Pages → Terms of service. */
export function generateMetadata() {
  return legalMetadata("legal-terms", "/terms", {
    title: "Terms of Service | SuccessMentorix",
    description:
      "Terms of using SuccessMentorix: our free admission counselling service, the fee information we publish, and your responsibilities as a user.",
  });
}

export default function Page() {
  return <LegalPage id="legal-terms" />;
}
