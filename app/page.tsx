"use client";

import Link from "next/link";
import { Camera, Wrench, Users, Star, ArrowRight, CheckCircle } from "lucide-react";

const FEATURES = [
  {
    icon: Camera,
    title: "Snap or Record",
    desc: "Take a photo or short video of the problem — leaky pipe, cracked wall, broken appliance, anything.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Wrench,
    title: "AI Diagnosis",
    desc: "Our AI instantly identifies the issue, explains the root cause, and gives you step-by-step fix options.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: Users,
    title: "Find Local Pros",
    desc: "We surface top-rated, vetted contractors near you who accept online work requests and free proposals.",
    color: "bg-green-100 text-green-600",
  },
];

const CATEGORIES = [
  "Plumbing", "Electrical", "HVAC", "Roofing",
  "Appliances", "Flooring", "Painting", "Pest Control",
];

export default function HomePage() {
  return (
    <main className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm safe-top">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Wrench className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">FixIt</span>
          </div>
          <Link
            href="/diagnose"
            className="text-sm font-medium text-blue-600 flex items-center gap-1"
          >
            Start <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white px-4 pt-12 pb-16">
        <div className="max-w-2xl mx-auto text-center">
          <span className="inline-block bg-blue-500/40 text-blue-100 text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
            AI-Powered Home Repair
          </span>
          <h1 className="text-4xl font-extrabold leading-tight mb-4">
            Your pocket<br />handyman.
          </h1>
          <p className="text-blue-100 text-base mb-8 max-w-sm mx-auto">
            Snap a photo or video of any home issue. Get an instant AI diagnosis,
            DIY guide, and quotes from top-rated local pros — all in one place.
          </p>
          <Link
            href="/diagnose"
            className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold text-base px-8 py-4 rounded-2xl shadow-lg active:scale-95 transition-transform"
          >
            <Camera className="w-5 h-5" />
            Diagnose a Problem
          </Link>
          <p className="text-blue-200 text-xs mt-4">Free · No account required</p>
        </div>
      </section>

      {/* Category pills */}
      <section className="bg-white border-b border-gray-100 px-4 py-4 overflow-x-auto no-scrollbar">
        <div className="flex gap-2 w-max mx-auto">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/diagnose?category=${encodeURIComponent(c)}`}
              className="flex-shrink-0 text-xs font-medium bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full hover:bg-blue-100 hover:text-blue-700 transition-colors"
            >
              {c}
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-2xl mx-auto px-4 py-10 w-full">
        <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">How it works</h2>
        <div className="flex flex-col gap-4">
          {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
            <div key={title} className="flex gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-gray-400">STEP {i + 1}</span>
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
                <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust signals */}
      <section className="bg-blue-50 border-y border-blue-100 px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { value: "50K+", label: "Repairs Diagnosed" },
              { value: "4.9★", label: "Avg. AI Rating" },
              { value: "2K+", label: "Vetted Pros" },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-2xl font-extrabold text-blue-700">{value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What FixIt covers */}
      <section className="max-w-2xl mx-auto px-4 py-10 w-full">
        <h2 className="text-xl font-bold text-gray-900 mb-4">What FixIt covers</h2>
        <div className="grid grid-cols-2 gap-2">
          {[
            "Leaks & water damage", "Electrical issues",
            "HVAC & heating", "Cracks & structural",
            "Appliance breakdowns", "Mold & moisture",
            "Roof & gutter issues", "Pest & termite signs",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2 bg-white rounded-xl px-3 py-2.5 border border-gray-100 shadow-sm">
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span className="text-xs font-medium text-gray-700">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white border-t border-gray-100 px-4 py-10">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">What homeowners say</h2>
          <div className="flex flex-col gap-4">
            {[
              {
                name: "Maria T.",
                text: "I had no idea my ceiling stain was from a roof issue. FixIt spotted it instantly and connected me with a roofer who fixed it same week!",
                stars: 5,
              },
              {
                name: "James R.",
                text: "Saved me $800 by diagnosing it as a simple toilet flap issue instead of a full re-pipe. The AI even gave me a YouTube video to fix it myself.",
                stars: 5,
              },
              {
                name: "Priya K.",
                text: "Got 3 proposals from local contractors within 24 hours. Loved that I could compare them all in one place.",
                stars: 5,
              },
            ].map(({ name, text, stars }) => (
              <div key={name} className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                <div className="flex items-center gap-0.5 mb-2">
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed mb-2">&ldquo;{text}&rdquo;</p>
                <span className="text-xs font-semibold text-gray-500">— {name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-blue-700 to-indigo-700 text-white px-4 py-12 text-center">
        <div className="max-w-sm mx-auto">
          <h2 className="text-2xl font-extrabold mb-3">Ready to fix it?</h2>
          <p className="text-blue-100 text-sm mb-6">
            Take a photo or video of your problem and get a free AI diagnosis in seconds.
          </p>
          <Link
            href="/diagnose"
            className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-8 py-4 rounded-2xl shadow-lg active:scale-95 transition-transform"
          >
            <Camera className="w-5 h-5" />
            Get Started — Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 text-xs text-center px-4 py-6 safe-bottom">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Wrench className="w-4 h-4 text-blue-400" />
          <span className="font-bold text-white">FixIt</span>
        </div>
        <p>AI-powered home repair diagnostics. Not a substitute for professional safety assessment.</p>
        <p className="mt-1">© {new Date().getFullYear()} FixIt. All rights reserved.</p>
      </footer>
    </main>
  );
}
