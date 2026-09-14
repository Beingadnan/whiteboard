import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollLeadPopup from "./components/ScrollLeadPopup";
import { ToastContainer } from "react-toastify";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-brand",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

// Light-only site: stops the browser auto-darkening native form controls,
// scrollbars and the canvas when the OS is in dark mode.
export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#17356b",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://successmentorix.com'),
  icons: {
    icon: [{ url: "/SMLogo.png", type: "image/png" }],
    apple: "/SMLogo.png",
    shortcut: "/SMLogo.png",
  },
  title: {
    default: "SuccessMentorix — Compare UGC-Approved Online Degrees in India",
    template: "%s | SuccessMentorix"
  },
  description: "Compare UGC-DEB entitled online degrees from Amity, Manipal University Jaipur, Sikkim Manipal, Uttaranchal, MIT and Mangalayatan. Published fees, accreditation and eligibility side by side, with free admission counselling.",
  // `keywords` is deliberately omitted: Google has ignored the meta keywords
  // tag since 2009, and the previous 35-term list added weight to every page
  // response for no ranking benefit.
  authors: [{ name: "SuccessMentorix" }],
  creator: "Successmentorix",
  publisher: "Successmentorix",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'Successmentorix',
    title: 'Successmentorix - Top Universities & Online Courses',
    description: 'Get admission in top universities like Amity, MUJ, SMU, Uttaranchal. Online MBA, MCA, BBA courses with UGC approval. Free career counseling.',
    images: [
      {
        url: '/SMLogo.png',
        width: 1200,
        height: 630,
        alt: 'Successmentorix',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SuccessMentorix — Compare UGC-Approved Online Degrees in India',
    description: 'Published fees, accreditation and eligibility compared side by side across six UGC-DEB entitled universities. Free admission counselling.',
    images: ['/SMLogo.png'],
  },
  // No root `alternates.canonical`. A default here is inherited by any page
  // that doesn't set its own, which silently declares that page a duplicate of
  // the homepage. Every page sets its own canonical instead.
  category: 'Education',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${plusJakarta.variable} antialiased`}
      >
        <Header />
        {children}
        <Footer />
        <ScrollLeadPopup />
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
      </body>
    </html>
  );
}
