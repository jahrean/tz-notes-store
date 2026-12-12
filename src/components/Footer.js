"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { lang } = useLanguage();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 px-6 py-12 text-slate-300">
      <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-3">
        {/* Column 1: Brand Info */}
        <div>
          <h3 className="text-base font-extrabold text-white">
            TZ Elimu Notes &amp; Books
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {lang === "en"
              ? "Tanzania NECTA-aligned study notes, revision guides, and digital books for Primary, Secondary, and TEHAMA students."
              : "Notisi na vitabu vya marudio kulingana na mtaala wa NECTA kwa wanafunzi wa Shule za Msingi, Sekondari, na TEHAMA."}
          </p>
        </div>

        {/* Column 2: Direct Contact */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            {lang === "en" ? "Contact & Support" : "Wasiliana Nasi"}
          </h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <a
                href="https://wa.me/255778208688"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 hover:underline"
              >
                💬 WhatsApp: +255 778 208 688
              </a>
            </li>
            <li>
              <a
                href="mailto:info@tznotestore.com"
                className="text-slate-300 hover:text-white hover:underline"
              >
                ✉️ Email: info@tznotestore.com
              </a>
            </li>
            <li className="text-slate-400">
              💳 Lipa Namba: <strong className="text-white">18831336</strong> (JAHILIN LUOGA HENRY)
            </li>
          </ul>
        </div>

        {/* Column 3: Social Media */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            {lang === "en" ? "Follow Us" : "Tufuatilie Mitandaoni"}
          </h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <a
                href="https://www.youtube.com/@jahrean-tc8561"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-400 hover:underline"
              >
                ▶️ YouTube: @jahrean-tc8561
              </a>
            </li>
            <li>
              <a
                href="https://www.tiktok.com/@tzelimunotes"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-400 hover:underline"
              >
                🎵 TikTok: @tzelimunotes
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright & Admin Link */}
      <div className="mx-auto mt-10 flex max-w-5xl flex-col items-center justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
        <p>© 2026 TZ Elimu Notes &amp; Books • @tzelimunotes</p>
        <Link
          href="/admin"
          className="font-semibold text-slate-500 transition hover:text-emerald-400"
        >
          Admin Login
        </Link>
      </div>
    </footer>
  );
}