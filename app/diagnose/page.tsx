"use client";

import { useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Camera, Upload, Video, X, Wrench, ArrowLeft, AlertTriangle,
  ChevronRight, Lightbulb, DollarSign, Clock, Shield,
} from "lucide-react";
import toast from "react-hot-toast";
import type { DiagnosisResult } from "@/lib/types";

function DiagnoseContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const defaultCategory = searchParams.get("category") ?? "";

  const [media, setMedia] = useState<{ file: File; preview: string; type: "image" | "video" } | null>(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    const isVideo = file.type.startsWith("video/");
    const preview = URL.createObjectURL(file);
    setMedia({ file, preview, type: isVideo ? "video" : "image" });
    setResult(null);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const clearMedia = () => {
    if (media) URL.revokeObjectURL(media.preview);
    setMedia(null);
    setResult(null);
  };

  const analyze = async () => {
    if (!media) { toast.error("Please add a photo or video first"); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", media.file);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("mediaType", media.type);

      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      if (!res.ok) throw new Error((await res.json()).error ?? "Analysis failed");
      const data: DiagnosisResult = await res.json();
      setResult(data);
      toast.success("Diagnosis complete!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const goToVendors = () => {
    if (!result) return;
    const params = new URLSearchParams({
      issue: result.title,
      category: result.tradeCategory,
      location,
    });
    router.push(`/vendors?${params.toString()}`);
  };

  const CATEGORIES = [
    "Plumbing", "Electrical", "HVAC", "Roofing",
    "Appliances", "Flooring", "Structural", "Pest Control", "Other",
  ];

  return (
    <main className="flex flex-col min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm safe-top">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="text-gray-600 p-1 -ml-1">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <Wrench className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-base text-gray-900">FixIt Diagnosis</span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto w-full px-4 pt-6 flex flex-col gap-5">
        {/* Media upload */}
        {!media ? (
          <div>
            <h2 className="font-bold text-gray-900 text-lg mb-3">What&apos;s the problem?</h2>
            <div className="grid grid-cols-3 gap-3 mb-3">
              {/* Camera */}
              <button
                onClick={() => cameraRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 bg-blue-600 text-white rounded-2xl py-5 shadow-sm active:scale-95 transition-transform"
              >
                <Camera className="w-6 h-6" />
                <span className="text-xs font-semibold">Camera</span>
              </button>
              {/* Video */}
              <button
                onClick={() => videoRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 bg-purple-600 text-white rounded-2xl py-5 shadow-sm active:scale-95 transition-transform"
              >
                <Video className="w-6 h-6" />
                <span className="text-xs font-semibold">Video</span>
              </button>
              {/* Upload */}
              <button
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 bg-gray-200 text-gray-700 rounded-2xl py-5 shadow-sm active:scale-95 transition-transform"
              >
                <Upload className="w-6 h-6" />
                <span className="text-xs font-semibold">Upload</span>
              </button>
            </div>
            {/* Drop zone */}
            <label
              htmlFor="drop-upload"
              className="block border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
            >
              <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">or drag & drop a photo/video here</p>
              <input id="drop-upload" type="file" accept="image/*,video/*" className="hidden" onChange={onFileChange} />
            </label>
            {/* Hidden inputs */}
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFileChange} />
            <input ref={videoRef} type="file" accept="video/*" capture="environment" className="hidden" onChange={onFileChange} />
            <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={onFileChange} />
          </div>
        ) : (
          <div>
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
              {media.type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={media.preview} alt="Problem" className="w-full h-full object-cover" />
              ) : (
                <video src={media.preview} controls className="w-full h-full object-cover" />
              )}
              <button
                onClick={clearMedia}
                className="absolute top-3 right-3 bg-black/60 text-white rounded-full p-1.5"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded-lg">
                {media.type === "image" ? "Photo" : "Video"} selected
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Category</label>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                    category === c
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">
              Describe the issue <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Water dripping from ceiling when upstairs shower runs, started 2 days ago..."
              rows={3}
              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">
              Your location <span className="text-gray-400 font-normal">(for finding local pros)</span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Austin, TX or 78701"
              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>

        {/* Analyze button */}
        <button
          onClick={analyze}
          disabled={!media || loading}
          className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
        >
          {loading ? (
            <>
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Wrench className="w-5 h-5" />
              Diagnose with AI
            </>
          )}
        </button>

        {/* Skeleton while loading */}
        {loading && (
          <div className="flex flex-col gap-3 mt-2">
            <div className="skeleton h-6 w-3/4" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-5/6" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-32 w-full" />
          </div>
        )}

        {/* Result */}
        {result && !loading && (
          <div className="flex flex-col gap-4 mt-2">
            {/* Severity banner */}
            <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${
              result.severity === "high"
                ? "bg-red-50 border border-red-200"
                : result.severity === "medium"
                ? "bg-yellow-50 border border-yellow-200"
                : "bg-green-50 border border-green-200"
            }`}>
              <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${
                result.severity === "high" ? "text-red-500" : result.severity === "medium" ? "text-yellow-500" : "text-green-500"
              }`} />
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-gray-500">
                  {result.severity === "high" ? "Urgent" : result.severity === "medium" ? "Moderate" : "Minor"} Issue
                </div>
                <div className="font-bold text-gray-900 text-sm">{result.title}</div>
              </div>
            </div>

            {/* What it is */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <h3 className="font-bold text-gray-900 text-sm mb-2">What&apos;s happening</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{result.explanation}</p>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 text-center">
                <DollarSign className="w-4 h-4 text-green-500 mx-auto mb-1" />
                <div className="text-xs font-bold text-gray-700">{result.estimatedCost}</div>
                <div className="text-[10px] text-gray-400">Est. Cost</div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 text-center">
                <Clock className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                <div className="text-xs font-bold text-gray-700">{result.timeToFix}</div>
                <div className="text-[10px] text-gray-400">Time</div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 text-center">
                <Shield className="w-4 h-4 text-purple-500 mx-auto mb-1" />
                <div className="text-xs font-bold text-gray-700">{result.diyDifficulty}</div>
                <div className="text-[10px] text-gray-400">DIY Level</div>
              </div>
            </div>

            {/* DIY steps */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
                <h3 className="font-bold text-gray-900 text-sm">DIY Fix Steps</h3>
              </div>
              <ol className="flex flex-col gap-2">
                {result.diySteps.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm text-gray-600 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Warnings */}
            {result.warnings.length > 0 && (
              <div className="bg-red-50 rounded-2xl border border-red-100 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <h3 className="font-bold text-red-700 text-sm">Important Warnings</h3>
                </div>
                <ul className="flex flex-col gap-1">
                  {result.warnings.map((w, i) => (
                    <li key={i} className="text-xs text-red-600 flex gap-2">
                      <span>•</span><span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Find pros CTA */}
            <button
              onClick={goToVendors}
              className="w-full bg-green-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-md active:scale-95 transition-transform"
            >
              Find Local Pros
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Disclaimer */}
            <p className="text-xs text-gray-400 text-center pb-4">
              AI diagnosis is for informational purposes. Always consult a licensed professional for safety-critical issues.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default function DiagnosePage() {
  return (
    <Suspense>
      <DiagnoseContent />
    </Suspense>
  );
}
