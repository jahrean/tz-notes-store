"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function Navbar() {
  const { lang, toggleLanguage } = useLanguage();

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
        {/* Brand Logo / Name */}
        <Link href="/" className="flex items-center gap-2">
          <span className="rounded-lg bg-emerald-700 px-2.5 py-1 text-sm font-extrabold text-white">
            TZ
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            {lang === "en" ? "Elimu Notes & Books" : "Notisi na Vitabu TZ"}
          </span>
        </Link>

        {/* Top Right Bilingual Toggle */}
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
          <button
            onClick={() => toggleLanguage("en")}
            className={`rounded-md px-3 py-1 text-xs font-bold transition ${
              lang === "en"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            English
          </button>
          <button
            onClick={() => toggleLanguage("sw")}
            className={`rounded-md px-3 py-1 text-xs font-bold transition ${
              lang === "sw"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Kiswahili
          </button>
        </div>
      </div>
    </nav>
  );
}