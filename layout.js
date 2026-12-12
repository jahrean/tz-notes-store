import Footer from "@/components/Footer"
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "TZ Notes & Books | Primary, Secondary & TEHAMA",
  description: "Downloadable Tanzania Curriculum Revision Notes and Books"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
       <LanguageProvider>
           <Navbar />
           {children}
            <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}