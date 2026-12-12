"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function NoteCard({ item }) {
  const { lang } = useLanguage();

  const levelLabel =
    lang === "sw"
      ? item.level === "Primary"
        ? "Shule ya Msingi"
        : "Sekondari"
      : item.level;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {levelLabel} • {item.classLevel}
          </span>
          {item.badge && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {item.badge}
            </span>
          )}
        </div>

        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {item.subject} • {item.pages} {lang === "en" ? "Pages" : "Kurasa"}
        </p>

        <h3 className="mt-1 text-lg font-bold text-slate-900">{item.title}</h3>

        <p className="mt-2 line-clamp-3 text-sm text-slate-600">
          {item.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="text-xs text-slate-400">
            {lang === "en" ? "Price" : "Bei"}
          </span>
          <p className="text-lg font-extrabold text-slate-900">
            TZS {item.priceTZS.toLocaleString()}
          </p>
        </div>

        <Link
          href={`/notes/${item.id}`}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          {lang === "en" ? "Preview & Buy" : "Hakiki & Nunua"}
        </Link>
      </div>
    </div>
  );
}