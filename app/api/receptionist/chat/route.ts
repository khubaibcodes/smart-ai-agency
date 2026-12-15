import { NextResponse } from "next/server";
import { demoReply } from "@/lib/receptionist/prompt";
import type { BusinessProfile } from "@/lib/receptionist/types";

export const runtime = "nodejs";

/**
 * Free-tier chat for the builder demo.
 * Uses Groq (OpenAI-compatible) when GROQ_API_KEY is set; otherwise
 * deterministic replies from the scraped profile — no paid dependency.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      agentName?: string;
      systemPrompt?: string;
      profile?: BusinessProfile;
    };

    const message = (body.message || "").trim().slice(0, 500);
    if (!message) {
      return NextResponse.json({ error: "Say something to continue." }, { status: 400 });
    }

    const agentName = body.agentName || "Sara";
    const profile = body.profile;
    if (!profile?.name) {
      return NextResponse.json({ error: "Missing business profile." }, { status: 400 });
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey && body.systemPrompt) {
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${groqKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            temperature: 0.5,
            max_tokens: 160,
            messages: [
              { role: "system", content: body.systemPrompt },
              { role: "user", content: message },
            ],
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const reply = data.choices?.[0]?.message?.content?.trim();
          if (reply) {
            return NextResponse.json({ reply, provider: "groq" });
          }
        }
      } catch {
        // Fall through to deterministic demo replies.
      }
    }

    return NextResponse.json({
      reply: demoReply(message, profile, agentName),
      provider: "demo",
    });
  } catch {
    return NextResponse.json({ error: "Chat failed." }, { status: 500 });
  }
}
