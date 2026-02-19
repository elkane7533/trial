"use client";

import { useState } from "react";
import { X, Send, CheckCircle, Wrench } from "lucide-react";
import toast from "react-hot-toast";
import type { Vendor, ProposalRequest } from "@/lib/types";

interface Props {
  vendor: Vendor;
  issue: string;
  onClose: () => void;
}

export default function ProposalModal({ vendor, issue, onClose }: Props) {
  const [form, setForm] = useState({
    homeownerName: "",
    homeownerEmail: "",
    homeownerPhone: "",
    address: "",
    issueDescription: "",
    preferredSchedule: "",
    urgency: "routine" as "routine" | "soon" | "urgent",
    budget: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (!form.homeownerName || !form.homeownerEmail) {
      toast.error("Please enter your name and email");
      return;
    }

    setSubmitting(true);
    try {
      const payload: ProposalRequest = {
        vendorId: vendor.id,
        vendorEmail: vendor.email || `contact@${vendor.name.toLowerCase().replace(/\s+/g, "")}.example.com`,
        vendorName: vendor.name,
        homeownerName: form.homeownerName,
        homeownerEmail: form.homeownerEmail,
        homeownerPhone: form.homeownerPhone,
        address: form.address,
        issueTitle: issue,
        issueDescription: form.issueDescription,
        preferredSchedule: form.preferredSchedule,
        urgency: form.urgency,
        budget: form.budget,
        aiDiagnosis: `Issue: ${issue}. Diagnosed by FixIt AI.`,
      };

      const res = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSent(true);
      toast.success(data.demo ? "Request submitted! (demo mode)" : "Proposal request sent!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-900 text-base">Request a Proposal</h2>
            <p className="text-xs text-gray-500 mt-0.5">from {vendor.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          /* Success state */
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-2">Request Sent!</h3>
            <p className="text-gray-500 text-sm mb-1">
              Your proposal request has been sent to <strong>{vendor.name}</strong>.
            </p>
            <p className="text-gray-400 text-xs mb-6">
              Expect a response within {vendor.responseTime}. Check your email for confirmation.
            </p>
            <button
              onClick={onClose}
              className="bg-blue-600 text-white font-bold px-8 py-3 rounded-2xl active:scale-95 transition-transform"
            >
              Done
            </button>
          </div>
        ) : (
          /* Form */
          <div className="px-5 py-4 flex flex-col gap-4">
            {/* Vendor summary */}
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-sm text-gray-900">{vendor.name}</div>
                <div className="text-xs text-gray-500">
                  {vendor.rating}★ · {vendor.specialty} · {vendor.priceRange}
                </div>
              </div>
            </div>

            {/* Issue */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
              <div className="text-xs font-semibold text-blue-700 mb-0.5">Repair Issue</div>
              <div className="text-sm text-blue-900 font-medium">{issue}</div>
            </div>

            <hr className="border-gray-100" />

            {/* Your info */}
            <div>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Your Information</h3>
              <div className="flex flex-col gap-3">
                <Field label="Full Name *" value={form.homeownerName} onChange={(v) => update("homeownerName", v)} placeholder="Jane Smith" />
                <Field label="Email Address *" value={form.homeownerEmail} onChange={(v) => update("homeownerEmail", v)} placeholder="jane@email.com" type="email" />
                <Field label="Phone Number" value={form.homeownerPhone} onChange={(v) => update("homeownerPhone", v)} placeholder="(512) 555-0100" type="tel" />
                <Field label="Property Address" value={form.address} onChange={(v) => update("address", v)} placeholder="123 Oak St, Austin TX 78701" />
              </div>
            </div>

            <hr className="border-gray-100" />

            {/* Job details */}
            <div>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Job Details</h3>
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Urgency</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["routine", "soon", "urgent"] as const).map((u) => (
                      <button
                        key={u}
                        onClick={() => update("urgency", u)}
                        className={`py-2 text-xs font-semibold rounded-xl border transition-colors ${
                          form.urgency === u
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-600 border-gray-200"
                        }`}
                      >
                        {u === "routine" ? "Routine" : u === "soon" ? "Soon" : "Urgent"}
                      </button>
                    ))}
                  </div>
                </div>

                <Field label="Budget Range" value={form.budget} onChange={(v) => update("budget", v)} placeholder="e.g. $200–$500 or Flexible" />
                <Field label="Preferred Schedule" value={form.preferredSchedule} onChange={(v) => update("preferredSchedule", v)} placeholder="e.g. Weekday mornings, ASAP" />

                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Additional Description</label>
                  <textarea
                    value={form.issueDescription}
                    onChange={(e) => update("issueDescription", e.target.value)}
                    placeholder="Any additional details the contractor should know..."
                    rows={3}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              onClick={submit}
              disabled={submitting}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending Request...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Send Proposal Request
                </>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center pb-2">
              By submitting, you agree to be contacted by {vendor.name} about your repair request.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-gray-600 mb-1 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
    </div>
  );
}
