import LegalPage, { legalMetadata } from "@/app/components/LegalPage";

/** Content: Sanity Studio → Pages → Privacy policy. */
export function generateMetadata() {
  return legalMetadata("legal-privacy", "/privacy", {
    title: "Privacy Policy | SuccessMentorix",
    description:
      "How SuccessMentorix collects, uses and protects the personal details you share when you request online degree admission counselling.",
  });
}

export default function Page() {
  return <LegalPage id="legal-privacy" />;
}
