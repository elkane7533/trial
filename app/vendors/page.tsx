"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Wrench, Star, MapPin, Phone, Globe, CheckCircle,
  Clock, DollarSign, Shield, Send, ChevronRight, AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";
import type { Vendor } from "@/lib/types";
import ProposalModal from "@/components/ProposalModal";

function VendorsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const issue = searchParams.get("issue") ?? "Home Repair";
  const category = searchParams.get("category") ?? "General Contractor";
  const location = searchParams.get("location") ?? "";

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [proposalOpen, setProposalOpen] = useState(false);

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ category, location });
      const res = await fetch(`/api/vendors?${params}`);
      if (!res.ok) throw new Error("Failed to fetch vendors");
      const data = await res.json();
      setVendors(data.vendors);
      setIsDemo(data.isDemo);
    } catch (err) {
      toast.error("Could not load vendors. Showing demo data.");
    } finally {
      setLoading(false);
    }
  }, [category, location]);

  useEffect(() => { fetchVendors(); }, [fetchVendors]);

  const openProposal = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setProposalOpen(true);
  };

  const PRICE_COLORS: Record<string, string> = {
    "$": "text-green-600",
    "$$": "text-yellow-600",
    "$$$": "text-red-600",
  };

  return (
    <main className="flex flex-col min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm safe-top">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => router.back()} className="text-gray-600 p-1 -ml-1">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-green-600 flex items-center justify-center flex-shrink-0">
              <Wrench className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm text-gray-900 truncate">Local {category}s</div>
              <div className="text-[11px] text-gray-400 truncate">for &ldquo;{issue}&rdquo;</div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto w-full px-4 pt-4 flex flex-col gap-4">
        {/* Location info */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin className="w-4 h-4 text-blue-500" />
          <span>{location || "Your area"} · {vendors.length} pros found</span>
        </div>

        {/* Demo notice */}
        {isDemo && !loading && (
          <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-2xl p-3">
            <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-yellow-700">
              <strong>Demo mode:</strong> Add a Google Places API key to see real local vendors. These are sample listings.
            </p>
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col gap-3">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-10 w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Vendor cards */}
        {!loading && vendors.map((vendor) => (
          <div key={vendor.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Vendor header */}
            <div className="p-4 pb-3">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-sm truncate">{vendor.name}</h3>
                    {vendor.verified && (
                      <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{vendor.specialty} · {vendor.yearsInBusiness}+ yrs</div>
                </div>
                <div className={`text-sm font-bold ${PRICE_COLORS[vendor.priceRange] ?? "text-gray-500"}`}>
                  {vendor.priceRange}
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${i < Math.round(vendor.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`}
                    />
                  ))}
                  <span className="text-xs font-semibold text-gray-700 ml-1">{vendor.rating}</span>
                  <span className="text-xs text-gray-400">({vendor.reviewCount})</span>
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="flex flex-col items-center bg-gray-50 rounded-xl py-2 px-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-500 mb-0.5" />
                  <span className="text-[10px] font-medium text-gray-700">{vendor.distance}</span>
                  <span className="text-[9px] text-gray-400">Distance</span>
                </div>
                <div className="flex flex-col items-center bg-gray-50 rounded-xl py-2 px-1">
                  <Clock className="w-3.5 h-3.5 text-green-500 mb-0.5" />
                  <span className="text-[10px] font-medium text-gray-700">{vendor.responseTime}</span>
                  <span className="text-[9px] text-gray-400">Response</span>
                </div>
                <div className="flex flex-col items-center bg-gray-50 rounded-xl py-2 px-1">
                  <Shield className="w-3.5 h-3.5 text-purple-500 mb-0.5" />
                  <span className="text-[10px] font-medium text-gray-700 text-center leading-tight">Licensed</span>
                  <span className="text-[9px] text-gray-400">& Insured</span>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-1.5 text-xs text-gray-500 mb-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                <span className="truncate">{vendor.address}</span>
              </div>

              {/* Contact links */}
              <div className="flex gap-3 mt-2">
                {vendor.phone && (
                  <a
                    href={`tel:${vendor.phone}`}
                    className="flex items-center gap-1 text-xs text-blue-600 font-medium"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {vendor.phone}
                  </a>
                )}
                {vendor.website && (
                  <a
                    href={vendor.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 font-medium"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Website
                  </a>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="border-t border-gray-100 grid grid-cols-2 divide-x divide-gray-100">
              {vendor.phone && (
                <a
                  href={`tel:${vendor.phone}`}
                  className="flex items-center justify-center gap-1.5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call
                </a>
              )}
              <button
                onClick={() => openProposal(vendor)}
                className="flex items-center justify-center gap-1.5 py-3 text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors col-span-1"
                style={{ gridColumn: vendor.phone ? "2" : "1 / -1" }}
              >
                <Send className="w-4 h-4" />
                Request Proposal
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {!loading && vendors.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Wrench className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No vendors found for your area.</p>
            <p className="text-xs mt-1">Try entering your city or ZIP code when diagnosing.</p>
          </div>
        )}
      </div>

      {/* Proposal Modal */}
      {proposalOpen && selectedVendor && (
        <ProposalModal
          vendor={selectedVendor}
          issue={issue}
          onClose={() => setProposalOpen(false)}
        />
      )}
    </main>
  );
}

export default function VendorsPage() {
  return (
    <Suspense>
      <VendorsContent />
    </Suspense>
  );
}
