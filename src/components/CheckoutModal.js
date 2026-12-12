"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";

export default function CheckoutModal({ item, isOpen, onClose, onSuccess }) {
  const { lang } = useLanguage();
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const lipaNumber = "18831336";
  const accountName = "JAHILIN LUOGA HENRY";

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(lipaNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const orderCode = "ORD-" + Date.now().toString().slice(-6);
    const cleanTxId = transactionId.trim().toUpperCase();

    const { error } = await supabase.from("orders").insert([
      {
        order_code: orderCode,
        note_id: item.id,
        note_title: item.title,
        amount_tzs: item.priceTZS,
        customer_name: customerName.trim(),
        phone_number: phoneNumber.trim(),
        transaction_id: cleanTxId,
        status: "pending"
      }
    ]);

    setSubmitting(false);

    if (error) {
      alert("Error submitting order: " + error.message);
      return;
    }

    onSuccess({
      orderId: orderCode,
      noteId: item.id,
      noteTitle: item.title,
      amountTZS: item.priceTZS,
      customerName,
      phoneNumber,
      transactionId: cleanTxId,
      status: "pending"
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        {/* Top Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
              TIPS • Mixx by Yas (Mitandao Yote & Benki)
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900">
              {lang === "en" ? "Complete Payment" : "Kamilisha Malipo"}
            </h2>
            <p className="text-xs text-slate-500">{item.title}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm font-bold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        {/* Amount & Lipa Namba Box */}
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-950 p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-blue-200">
                {lang === "en" ? "Amount to Pay" : "Kiasi cha Kulipa"}
              </p>
              <p className="text-2xl font-extrabold text-amber-400">
                TZS {item.priceTZS.toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyNumber}
              className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-blue-950 transition hover:bg-amber-300"
            >
              {copied
                ? lang === "en"
                  ? "Copied!"
                  : "Imenakiliwa!"
                : lang === "en"
                ? "Copy Lipa Namba"
                : "Nakili Namba"}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-blue-800 pt-3 text-xs">
            <div>
              <span className="text-blue-300">Lipa Namba:</span>
              <p className="text-base font-extrabold tracking-wider">{lipaNumber}</p>
            </div>
            <div>
              <span className="text-blue-300">
                {lang === "en" ? "Account Name:" : "Jina la Akaunti:"}
              </span>
              <p className="font-bold">{accountName}</p>
            </div>
          </div>
        </div>

        {/* QR Code Image Display */}
        <div className="mt-4 flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3">
          <img
            src="/lipa.jpeg"
            alt="Lipa Namba QR Code - 18831336"
            className="max-h-52 w-auto rounded-lg object-contain shadow-sm"
          />
          <p className="mt-2 text-center text-xs text-slate-500">
            {lang === "en"
              ? "Scan QR code or pay via Lipa Namba 18831336 from any mobile network or bank."
              : "Scan QR code au lipa kwa Lipa Namba 18831336 kutoka mitandao yote na Benki."}
          </p>
        </div>

        {/* Payment Confirmation Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              {lang === "en" ? "Your Full Name" : "Jina Lako Kamili"}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Amina Hassan"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                {lang === "en" ? "Phone Number Used" : "Namba Iliyolipia"}
              </label>
              <input
                type="tel"
                required
                placeholder="07XX XXX XXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                {lang === "en"
                  ? "SMS Transaction ID"
                  : "Namba ya Muamala (SMS)"}
              </label>
              <input
                type="text"
                required
                placeholder="e.g. CI261210.1234"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting
              ? lang === "en"
                ? "Submitting..."
                : "Inatuma..."
              : lang === "en"
              ? "Confirm Payment & Submit"
              : "Thibitisha Malipo"}
          </button>
        </form>
      </div>
    </div>
  );
}