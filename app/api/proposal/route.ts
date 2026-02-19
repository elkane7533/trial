import { NextRequest, NextResponse } from "next/server";
import type { ProposalRequest } from "@/lib/types";

// Email sending via Resend (https://resend.com) — free tier: 100 emails/day
async function sendViaResend(proposal: ProposalRequest, resendKey: string) {
  const vendorBody = `
Dear ${proposal.vendorName},

A homeowner has requested a proposal through FixIt for a home repair project.

─── JOB DETAILS ───────────────────────────────
Issue: ${proposal.issueTitle}
Urgency: ${proposal.urgency.charAt(0).toUpperCase() + proposal.urgency.slice(1)}
Budget: ${proposal.budget || "Flexible"}
Preferred Schedule: ${proposal.preferredSchedule || "Flexible"}

─── AI DIAGNOSIS ──────────────────────────────
${proposal.aiDiagnosis}

─── HOMEOWNER INFO ────────────────────────────
Name: ${proposal.homeownerName}
Email: ${proposal.homeownerEmail}
Phone: ${proposal.homeownerPhone || "Not provided"}
Property Address: ${proposal.address}

─── DESCRIPTION ───────────────────────────────
${proposal.issueDescription || "No additional description provided."}

────────────────────────────────────────────────

Please reply directly to the homeowner at ${proposal.homeownerEmail} with your proposal.

Best regards,
FixIt — AI Home Repair Platform
`.trim();

  const homeownerBody = `
Hi ${proposal.homeownerName},

Your proposal request has been sent to ${proposal.vendorName}. You can expect a response within 24 hours.

─── YOUR REQUEST ──────────────────────────────
Issue: ${proposal.issueTitle}
Urgency: ${proposal.urgency}
Sent to: ${proposal.vendorName}
────────────────────────────────────────────────

If you don't hear back, you can contact them directly:
${proposal.vendorEmail}

Keep track of all your repair requests through the FixIt app.

Best,
The FixIt Team
`.trim();

  const sendEmail = async (to: string, subject: string, text: string) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "FixIt <noreply@fixit.app>",
        to: [to],
        subject,
        text,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(`Resend error: ${JSON.stringify(err)}`);
    }
    return res.json();
  };

  await Promise.all([
    sendEmail(proposal.vendorEmail, `Proposal Request: ${proposal.issueTitle}`, vendorBody),
    sendEmail(proposal.homeownerEmail, `Your request was sent to ${proposal.vendorName}`, homeownerBody),
  ]);
}

export async function POST(req: NextRequest) {
  try {
    const proposal: ProposalRequest = await req.json();

    const required = ["vendorEmail", "vendorName", "homeownerName", "homeownerEmail", "issueTitle"];
    for (const field of required) {
      if (!proposal[field as keyof ProposalRequest]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    const resendKey = process.env.RESEND_API_KEY;

    if (resendKey) {
      await sendViaResend(proposal, resendKey);
    } else {
      // Demo mode: log the proposal but don't error
      console.log("DEMO — Proposal request (no RESEND_API_KEY set):", {
        to: proposal.vendorEmail,
        issue: proposal.issueTitle,
        from: proposal.homeownerEmail,
      });
    }

    return NextResponse.json({
      success: true,
      demo: !resendKey,
      message: resendKey
        ? `Proposal sent to ${proposal.vendorName} at ${proposal.vendorEmail}`
        : `Demo mode: proposal would be sent to ${proposal.vendorName}`,
    });
  } catch (err: unknown) {
    console.error("Proposal error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send proposal" },
      { status: 500 }
    );
  }
}
