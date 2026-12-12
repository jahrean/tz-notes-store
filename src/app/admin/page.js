"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminDashboardPage() {
  const [pin, setPin] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("orders"); // "orders" or "upload"

  // Orders list state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Upload Form states
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("Secondary");
  const [classLevel, setClassLevel] = useState("Form 4");
  const [subject, setSubject] = useState("TEHAMA");
  const [type, setType] = useState("Notes");
  const [priceTZS, setPriceTZS] = useState("5000");
  const [pages, setPages] = useState("60");
  const [badge, setBadge] = useState("Bestseller");
  const [description, setDescription] = useState("");
  const [topicsText, setTopicsText] = useState("");
  const [previewFile, setPreviewFile] = useState(null);
  const [fullFile, setFullFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data);
    }
    setLoadingOrders(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (pin === process.env.NEXT_PUBLIC_ADMIN_PIN) {
      setIsAuthenticated(true);
    } else {
      alert("Wrong Admin PIN!");
    }
  };

  const handleApproveOrder = async (orderId) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: "approved" })
      .eq("id", orderId);

    if (error) {
      alert("Error approving order: " + error.message);
    } else {
      fetchOrders();
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!previewFile || !fullFile) {
      alert("Please select BOTH the 10-page Preview PDF and the Full Locked PDF.");
      return;
    }

    setUploading(true);
    setStatusMsg("Uploading PDFs to secure storage...");

    try {
      const noteId =
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-4);

      const previewPath = `${noteId}-preview.pdf`;
      const { error: prevErr } = await supabase.storage
        .from("previews")
        .upload(previewPath, previewFile, { contentType: "application/pdf" });
      if (prevErr) throw prevErr;

      const { data: publicUrlData } = supabase.storage
        .from("previews")
        .getPublicUrl(previewPath);

      const fullPath = `${noteId}-full.pdf`;
      const { error: fullErr } = await supabase.storage
        .from("full-notes")
        .upload(fullPath, fullFile, { contentType: "application/pdf" });
      if (fullErr) throw fullErr;

      const previewPoints = topicsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const { error: dbErr } = await supabase.from("notes").insert([
        {
          id: noteId,
          title,
          level,
          class_level: classLevel,
          subject,
          type,
          price_tzs: Number(priceTZS),
          pages: Number(pages),
          description,
          preview_points: previewPoints,
          badge: badge || null,
          preview_pdf_url: publicUrlData.publicUrl,
          full_pdf_path: fullPath
        }
      ]);
      if (dbErr) throw dbErr;

      setStatusMsg("✅ Uploaded successfully! Your note is now live on the homepage.");
      setTitle("");
      setDescription("");
      setTopicsText("");
      setPreviewFile(null);
      setFullFile(null);
    } catch (err) {
      setStatusMsg("❌ Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center px-6">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h1 className="text-xl font-extrabold text-slate-900">Admin Access</h1>
          <p className="mt-1 text-xs text-slate-500">
            Enter your Admin PIN to manage Lipa Namba orders & PDF uploads.
          </p>
          <input
            type="password"
            placeholder="Enter PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            className="mt-4 w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Unlock Dashboard
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      {/* Admin Navigation Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("orders")}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "orders"
                ? "bg-emerald-700 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            Lipa Namba Orders ({orders.filter((o) => o.status === "pending").length} Pending)
          </button>
          <button
            onClick={() => setActiveTab("upload")}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "upload"
                ? "bg-emerald-700 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            + Upload Notes / Book
          </button>
        </div>

        <button
          onClick={fetchOrders}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          ↻ Refresh Orders
        </button>
      </div>

      {/* TAB 1: ORDERS VERIFICATION */}
      {activeTab === "orders" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-extrabold text-slate-900">
            Student Payments (Lipa Namba 18831336)
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Verify the SMS Transaction ID on your phone, then click Approve to unlock the student&apos;s full PDF.
          </p>

          {loadingOrders ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No student orders yet.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-extrabold text-slate-800">
                        {order.order_code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          order.status === "approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {order.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-slate-900">{order.note_title}</p>
                    <p className="text-xs text-slate-600">
                      Buyer: <strong>{order.customer_name}</strong> ({order.phone_number}) •{" "}
                      Amount: <strong>TZS {order.amount_tzs.toLocaleString()}</strong>
                    </p>
                    <p className="mt-1 text-xs font-bold text-blue-700">
                      SMS Transaction ID: {order.transaction_id}
                    </p>
                  </div>

                  <div>
                    {order.status === "pending" ? (
                      <button
                        onClick={() => handleApproveOrder(order.id)}
                        className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 sm:w-auto"
                      >
                        ✓ Approve Payment
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700">
                        ✓ Unlocked for Buyer
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: UPLOAD NEW NOTES */}
      {activeTab === "upload" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Upload New Notes / Book
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload a 10-page free preview PDF and the complete locked PDF.
          </p>

          {statusMsg && (
            <div className="mt-4 rounded-xl bg-slate-100 p-3 text-sm font-semibold text-slate-800">
              {statusMsg}
            </div>
          )}

          <form onSubmit={handleUpload} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700">Title</label>
              <input
                type="text"
                required
                placeholder="e.g. TEHAMA Form 4 Complete Revision Notes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Primary">Primary</option>
                  <option value="Secondary">Secondary</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Class</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Form 4 or Standard 7"
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TEHAMA, Physics, Sayansi"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Notes">Notes</option>
                  <option value="Book">Book</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Price (TZS)
                </label>
                <input
                  type="number"
                  required
                  value={priceTZS}
                  onChange={(e) => setPriceTZS(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Total Pages
                </label>
                <input
                  type="number"
                  required
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                Short Description
              </label>
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                Topics Included (One topic per line)
              </label>
              <textarea
                rows={3}
                placeholder={"Topic 1: Computer Basics\nTopic 2: Networks\nNECTA Past Questions"}
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-emerald-800">
                  1. Free Preview PDF (First 10 Pages)
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  required
                  onChange={(e) => setPreviewFile(e.target.files[0])}
                  className="mt-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-800">
                  2. Full Locked PDF (All Pages)
                </label>
                <input
                  type="file"
                  accept="application/pdf"
                  required
                  onChange={(e) => setFullFile(e.target.files[0])}
                  className="mt-1.5 w-full text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {uploading ? "Uploading Files..." : "Publish Note / Book"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}