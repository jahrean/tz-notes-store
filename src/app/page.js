"use client";

import { useEffect, useState } from "react";
import { curriculumItems as fallbackItems, educationLevels } from "@/data/curriculumData";
import NoteCard from "@/components/NoteCard";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";

export default function HomePage() {
  const { lang } = useLanguage();
  const [items, setItems] = useState(fallbackItems);
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [onlyTehamaOrForm4, setOnlyTehamaOrForm4] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadNotes() {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        const formatted = data.map((row) => ({
          id: row.id,
          title: row.title,
          level: row.level,
          classLevel: row.class_level,
          subject: row.subject,
          type: row.type,
          priceTZS: row.price_tzs,
          pages: row.pages,
          description: row.description,
          previewPoints: row.preview_points || [],
          badge: row.badge,
          previewPdfUrl: row.preview_pdf_url,
          fullPdfPath: row.full_pdf_path
        }));
        setItems([...formatted, ...fallbackItems]);
      }
    }
    loadNotes();
  }, []);

  const filteredItems = items.filter((item) => {
    const matchesLevel =
      selectedLevel === "All" || item.level === selectedLevel;

    const matchesForm4OrTehama =
      !onlyTehamaOrForm4 ||
      item.subject === "TEHAMA" ||
      item.classLevel.includes("Form 4");

    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subject.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesLevel && matchesForm4OrTehama && matchesSearch;
  });

  const getLevelText = (level) => {
    if (lang === "en") return level;
    if (level === "All") return "Zote";
    if (level === "Primary") return "Msingi";
    if (level === "Secondary") return "Sekondari";
    return level;
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Banner */}
      <section className="bg-emerald-800 px-6 py-14 text-white">
        <div className="mx-auto max-w-5xl">
          <span className="inline-block rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-100">
            {lang === "en"
              ? "Tanzania Curriculum Digital Store"
              : "Duka la Notisi za Mtaala wa Tanzania"}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            {lang === "en"
              ? "Downloadable Notes & Revision Books for Primary, Secondary & TEHAMA"
              : "Pakua Notisi na Vitabu vya Marudio kwa Shule za Msingi, Sekondari na TEHAMA"}
          </h1>
          <p className="mt-3 max-w-2xl text-emerald-100">
            {lang === "en"
              ? "NECTA-aligned PDF study guides, solved past questions, and quick-recite handbooks for Standard 1–7, Form 1–4, and TEHAMA students."
              : "Miongozo ya PDF kulingana na mtaala wa NECTA, maswali yaliyojibiwa, na vitabu vifupi vya kujisomea kwa Darasa la 1–7, Kidato cha 1–4, na TEHAMA."}
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="mx-auto max-w-5xl px-6 py-8">
        <div className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {educationLevels.map((level) => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  selectedLevel === level
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {getLevelText(level)}
              </button>
            ))}

            <button
              onClick={() => setOnlyTehamaOrForm4(!onlyTehamaOrForm4)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                onlyTehamaOrForm4
                  ? "border-amber-500 bg-amber-100 text-amber-900"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {lang === "en"
                ? "★ Form 4 & TEHAMA Focus"
                : "★ Kidato cha 4 & TEHAMA"}
            </button>
          </div>

          <input
            type="text"
            placeholder={
              lang === "en"
                ? "Search subject or title..."
                : "Tafuta somo au kichwa..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none sm:w-64"
          />
        </div>

        {/* Notes Grid */}
        <div className="mt-8">
          {filteredItems.length === 0 ? (
            <p className="rounded-xl bg-white p-8 text-center text-slate-500">
              {lang === "en"
                ? "No notes match your current filter."
                : "Hakuna notisi zinazolingana na chaguo lako."}
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <NoteCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}