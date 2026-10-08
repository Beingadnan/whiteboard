import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

import Header from "./Header";
import Footer from "./Footer";
import ScrollLeadPopup from "./ScrollLeadPopup";
// import { whatsappHref } from "@/lib/content";
import { getCatalog } from "@/lib/content";

/**
 * Header, footer, lead popup and toasts around every public page.
 *
 * Lives outside the root layout so /studio (Sanity Studio) renders full-screen
 * without the site chrome. The (site) route group and the root 404 both use it.
 */
export default async function SiteChrome({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  return (
    <>
      {/* Contact buttons are hidden for now: <Header whatsappHref={whatsappHref(catalog)} /> */}
      <Header />
      {children}
      <Footer />
      <ScrollLeadPopup
        universities={catalog.universities.map((u) => u.name)}
        courses={catalog.degrees.map((d) => d.shortTitle)}
      />
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        toastStyle={{
          fontSize: "1.125rem",
          fontWeight: "600",
          borderRadius: "16px",
          padding: "20px 24px",
          minWidth: "360px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        }}
      />
    </>
  );
}
