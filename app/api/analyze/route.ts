import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type { DiagnosisResult } from "@/lib/types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are FixIt, an expert AI home repair diagnostic assistant. You analyze photos and videos of home issues and provide detailed, accurate diagnoses.

When given an image or video frame, you must respond with ONLY a valid JSON object matching this exact schema:
{
  "title": "Short issue title (e.g. 'Pipe Leak Under Sink')",
  "explanation": "2-3 sentence explanation of what is happening, the root cause, and potential consequences if ignored",
  "severity": "low" | "medium" | "high",
  "tradeCategory": "The trade needed (e.g. 'Plumber', 'Electrician', 'HVAC Technician', 'Roofer', 'General Contractor')",
  "estimatedCost": "Cost range for professional repair (e.g. '$150–$400')",
  "timeToFix": "Estimated repair time (e.g. '1–2 hours')",
  "diyDifficulty": "Easy" | "Moderate" | "Hard" | "Pro Only",
  "diySteps": ["Step 1", "Step 2", ...] (3-6 actionable DIY steps if applicable),
  "warnings": ["Warning 1", ...] (safety warnings, empty array if none),
  "partsNeeded": ["Part 1", ...] (list of parts/materials needed, empty array if pro-only)
}

Be specific, accurate, and helpful. If the image is unclear, make your best assessment based on visible clues. Always prioritize safety.`;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const description = (formData.get("description") as string) ?? "";
    const category = (formData.get("category") as string) ?? "";
    const mediaType = (formData.get("mediaType") as string) ?? "image";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      // Return a demo result when no API key is configured
      const demo: DiagnosisResult = {
        title: "Water Leak – Pipe Joint Failure",
        explanation:
          "The image shows active water leakage at a pipe joint, likely caused by a failed compression fitting or deteriorated plumber's tape. If left untreated, this can cause water damage to surrounding walls, mold growth, and increased water bills.",
        severity: "high",
        tradeCategory: "Plumber",
        estimatedCost: "$120–$350",
        timeToFix: "1–3 hours",
        diyDifficulty: "Moderate",
        diySteps: [
          "Turn off the water supply valve under the sink or at the main shutoff.",
          "Place a bucket under the pipe to catch residual water.",
          "Dry the joint thoroughly with a cloth and inspect for the failure point.",
          "If a compression fitting: unscrew, replace the olive and nut, re-tighten firmly.",
          "If threaded: wrap 3 layers of PTFE plumber's tape clockwise, re-thread the joint.",
          "Turn water back on slowly and monitor for 10 minutes.",
        ],
        warnings: [
          "Do NOT attempt if leak is near electrical outlets or panels — call a pro immediately.",
          "If water is discolored or smells, check for sewage line issues before proceeding.",
        ],
        partsNeeded: [
          "Compression fitting set (matching pipe diameter)",
          "PTFE plumber's tape",
          "Adjustable wrench",
          "Pipe joint compound",
        ],
      };
      return NextResponse.json(demo);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const mimeType = file.type || "image/jpeg";

    // For video, we analyze the first frame (sent as image by the browser's capture)
    // The media is always sent as image/jpeg from canvas capture on mobile
    const isImage = !mediaType.startsWith("video") || mimeType.startsWith("image");

    const userContent: Anthropic.MessageParam["content"] = [
      ...(isImage
        ? [
            {
              type: "image" as const,
              source: {
                type: "base64" as const,
                media_type: mimeType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
                data: base64,
              },
            },
          ]
        : []),
      {
        type: "text" as const,
        text: [
          "Please diagnose the home repair issue shown.",
          category ? `Category hint: ${category}.` : "",
          description ? `Homeowner description: "${description}"` : "",
          !isImage ? "Note: This is a video of the issue — diagnose based on the description provided." : "",
          "Respond with ONLY the JSON object, no other text.",
        ]
          .filter(Boolean)
          .join(" "),
      },
    ];

    const message = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userContent }],
    });

    const text = message.content
      .filter((c) => c.type === "text")
      .map((c) => (c as { type: "text"; text: string }).text)
      .join("");

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Invalid AI response format");

    const result: DiagnosisResult = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Analyze error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed" },
      { status: 500 }
    );
  }
}
