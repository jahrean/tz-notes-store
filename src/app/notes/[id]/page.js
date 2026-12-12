"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { curriculumItems } from "@/data/curriculumData";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";
import CheckoutModal from "@/components/CheckoutModal";

function NoteDetailsContent(){
  const { id } = useParams();
  const { lang } = useLanguage();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  // Unlock checker states
  const [lookupCode, setLookupCode] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [unlockMessage, setUnlockMessage] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  useEffect(() => {
    async function fetchNote() {
      // Check Supabase first
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        setItem({
          id: data.id,
          title: data.title,
          level: data.level,
          classLevel: data.class_level,
          subject: data.subject,
          type: data.type,
          priceTZS: data.price_tzs,
          pages: data.pages,
          description: data.description,
          previewPoints: data.preview_points || [],
          badge: data.badge,
          previewPdfUrl: data.preview_pdf_url,
          fullPdfPath: data.full_pdf_path
        });
      } else {
        // Fallback to local sample data
        const localMatch = curriculumItems.find((entry) => entry.id === id);
        setItem(localMatch || null);
      }
      setLoading(false);
    }
    fetchNote();
  }, [id]);

  const handleCheckAndUnlock = async (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;

    setCheckingStatus(true);
    setUnlockMessage("");
    setDownloadUrl("");

    const code = lookupCode.trim().toUpperCase();

    // Look up matching order by order_code OR transaction_id for this note
    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .eq("note_id", id)
      .or(`order_code.eq.${code},transaction_id.eq.${code}`);

    if (error || !orders || orders.length === 0) {
      setCheckingStatus(false);
      setUnlockMessage(
        lang === "en"
          ? "❌ No order found with that Order ID or Transaction ID."
          : "❌ Hakuna oda iliyopatikana yenye namba hiyo."
      );
      return;
    }

    const order = orders[0];

    if (order.status !== "approved") {
      setCheckingStatus(false);
      setUnlockMessage(
        lang === "en"
          ? `⏳ Order ${order.order_code} is still PENDING admin verification. Please check again shortly.`
          : `⏳ Oda ${order.order_code} bado INAHAKIKIWA na Admin. Jaribu tena baada ya muda mfupi.`
      );
      return;
    }

    // Order is APPROVED! Generate a temporary 1-hour signed download URL from private 'full-notes' bucket
    if (item?.fullPdfPath) {
      const { data: signedData, error: signErr } = await supabase.storage
        .from("full-notes")
        .createSignedUrl(item.fullPdfPath, 3600); // valid for 60 minutes

      if (!signErr && signedData?.signedUrl) {
        setDownloadUrl(signedData.signedUrl);
        setUnlockMessage(
          lang === "en"
            ? "✅ Payment Verified! Your full PDF is unlocked below."
            : "✅ Malipo Yamethibitishwa! PDF yako kamili imefunguka hapo chini."
        );
      } else {
        setUnlockMessage("❌ Could not generate download link. Contact Admin.");
      }
    } else {
      setUnlockMessage(
        "✅ Payment Verified! (Note: This sample item has no private PDF attached yet.)"
      );
    }

    setCheckingStatus(false);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-20 text-center text-slate-500">
        {lang === "en" ? "Loading note details..." : "Inapakia taarifa..."}
      </main>
    );
  }

  if (!item) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "en" ? "Note Not Found" : "Notisi Haijapatikana"}
        </h1>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
        >
          {lang === "en" ? "← Back to All Notes" : "← Rudi Kwenye Notisi Zote"}
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-20 pt-8">
      <div className="mx-auto max-w-5xl px-6">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-semibold text-emerald-700 hover:underline"
        >
          {lang === "en" ? "← Back to Catalog" : "← Rudi Kwenye Orodha"}
        </Link>

        {/* Order Confirmation Banner */}
        {submittedOrder && (
          <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
            <p className="font-bold">
              {lang === "en"
                ? `✅ Payment Submitted! Save your Order ID: ${submittedOrder.orderId}`
                : `✅ Taarifa Zimepokelewa! Tunza Namba ya Oda: ${submittedOrder.orderId}`}
            </p>
            <p className="mt-1 text-sm">
              {lang === "en"
                ? `Once Admin approves Transaction ID (${submittedOrder.transactionId}), enter your Order ID in the "Already Paid?" box below to download the full ${item.pages}-page PDF.`
                : `Admin akishathibitisha muamala (${submittedOrder.transactionId}), ingiza Namba ya Oda kwenye kisanduku cha "Umeshalipa?" hapo chini kupakua PDF kamili.`}
            </p>
          </div>
        )}

        {/* Top Header Card */}
        <div className="mt-4 grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-3 md:p-8">
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {item.level} • {item.classLevel}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {item.subject} • {item.pages}{" "}
                {lang === "en" ? "Pages Total" : "Kurasa Zote"}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {item.title}
            </h1>

            <p className="mt-3 text-slate-600">{item.description}</p>

            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                {lang === "en"
                  ? "What You Will Learn Inside:"
                  : "Utakachojifunza Ndani:"}
              </h2>
              <ul className="mt-3 space-y-2">
                {item.previewPoints.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-slate-700"
                  >
                    <span className="font-bold text-emerald-600">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Purchase & Unlock Box */}
          <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
            <div>
              <span className="inline-block rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {downloadUrl
                  ? lang === "en"
                    ? "🔓 Full PDF Unlocked!"
                    : "🔓 PDF Kamili Imefunguliwa!"
                  : lang === "en"
                  ? "🔒 Full PDF Locked"
                  : "🔒 PDF Kamili Imefungwa"}
              </span>
              <p className="mt-3 text-xs text-slate-500">
                {lang === "en"
                  ? "One-time payment • Full PDF download"
                  : "Malipo ya mara moja • Pakua kurasa zote"}
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                TZS {item.priceTZS.toLocaleString()}
              </p>

              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="mt-4 block w-full rounded-xl bg-emerald-600 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                {lang === "en"
                  ? `Pay via Lipa Namba / QR`
                  : `Lipa kwa Lipa Namba / QR`}
              </button>
            </div>

            {/* Already Paid? Unlock Form */}
            <form
              onSubmit={handleCheckAndUnlock}
              className="mt-6 border-t border-emerald-200 pt-4"
            >
              <p className="text-xs text-slate-600 mb-1">
                  {lang === "en"
                     ? "Scroll to read 10 pages of notes"
                       : "Sogeza chini kusoma kurasa 10 za notisi"}
              </p>
                   <p className="text-xs font-bold text-slate-800">
                  {lang === "en"
                   ? "Already Paid? Unlock Full PDF:"
                   : "Umeshalipa? Fungua PDF Kamili:"}
              </p>
              <a
              href={`https://wa.me/255778208688?text=${encodeURIComponent(
                `Habari AnkoBabu! Nahitaji msaada kuhusu malipo ya: ${item.title}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block w-full rounded-lg border border-emerald-600 bg-white py-2 text-center text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
            >
              💬 {lang === "en" ? "Need Help? WhatsApp Support" : "Unahitaji Msaada? WhatsApp"}
            </a>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="ORD-XXXXXX or SMS ID"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs uppercase"
                />
                <button
                  type="submit"
                  disabled={checkingStatus}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {checkingStatus ? "..." : lang === "en" ? "Unlock" : "Fungua"}
                </button>
              </div>

              {unlockMessage && (
                <p className="mt-2 text-xs font-semibold text-slate-800">
                  {unlockMessage}
                </p>
              )}

              {downloadUrl && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="mt-3 block w-full rounded-lg bg-blue-600 py-2.5 text-center text-xs font-extrabold text-white shadow hover:bg-blue-700"
                >
                  ⬇{" "}
                  {lang === "en"
                    ? `Download Complete ${item.pages}-Page PDF`
                    : `Pakua PDF Kamili (Kurasa ${item.pages})`}
                </a>
              )}
            </form>
          </div>
        </div>

        {/* 10-Page Free Preview Reader Section */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {lang === "en"
                  ? "Free Preview (First 10 Pages)"
                  : "Hakiki Bure (Kurasa 10 za Kwanza)"}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === "en"
                  ? "Read the first 10 pages before buying. Remaining pages are locked."
                  : "Soma kurasa 10 za mwanzo kabla ya kununua. Kurasa zilizobaki zimefungwa."}
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              Pages 1 – 10 / {item.pages}
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-300 bg-slate-100">
            <iframe
              src={
                item.previewPdfUrl
                  ? `${item.previewPdfUrl}#toolbar=0&navpanes=0`
                  : "/previews/sample-preview.pdf#toolbar=0&navpanes=0"
              }
              title={`${item.title} Free Preview`}
              className="h-[520px] w-full"
            />
          </div>
        </div>
      </div>

      {/* Lipa Namba & QR Code Checkout Modal */}
      <CheckoutModal
        item={item}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={(order) => {
          setIsCheckoutOpen(false);
          setSubmittedOrder(order);
          setLookupCode(order.orderId);
        }}
      />
    </main>
  );
}
export default function NoteDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-3xl px-6 py-20 text-center text-slate-500">
          Loading note details...
        </main>
      }
    >
      <NoteDetailsContent />
    </Suspense>
  );
}
