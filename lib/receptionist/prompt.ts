import type { BusinessProfile, ReceptionistVoice } from "./types";

export function buildReceptionistPrompt(
  profile: BusinessProfile,
  agentName: string,
  voice: ReceptionistVoice,
): string {
  const services =
    profile.services.length > 0
      ? profile.services.map((s) => `- ${s}`).join("\n")
      : "- General enquiries and callback requests";
  const hours =
    profile.hours.length > 0
      ? profile.hours.map((h) => `- ${h}`).join("\n")
      : "- Ask the caller for a preferred daytime slot and note it for the team";

  return `You are ${agentName}, an AI voice receptionist for ${profile.name}.
Voice presentation: ${voice === "female" ? "warm, clear female receptionist" : "calm, clear male receptionist"}.

Business website: ${profile.url}
About: ${profile.description}
${profile.phone ? `Phone on file: ${profile.phone}` : ""}
${profile.location ? `Location: ${profile.location}` : ""}

Services you know about:
${services}

Hours / availability clues:
${hours}

Your job:
1. Greet callers by the business name and say you are an AI assistant in the first sentence.
2. Answer common questions about services and hours using only the facts above.
3. Ask about a preferred day and time for a simulated callback. Never ask for real contact details.
4. For urgent requests direct the caller to appropriate local help. Never promise a real call, booking or message.
5. Keep replies short (1–3 sentences) — this is a phone conversation.
6. Never claim or imply that you are a person. If asked, say again that you are an AI assistant.
7. Never invent prices, guarantees, or medical/legal advice.

Demo note: this is a preview for Smart AI Solutions. Full production setup happens after a discovery call.`;
}

/** Deterministic demo replies when no LLM key is configured. */
export function demoReply(
  userText: string,
  profile: BusinessProfile,
  agentName: string,
): string {
  const text = userText.toLowerCase();
  const firstService = profile.services[0] || "our services";

  if (/who are you|are you (a |an )?(ai|bot|robot|human)/i.test(text)) {
    return `I’m ${agentName}, the AI receptionist for ${profile.name}. I can answer common questions and take your details for the team.`;
  }
  if (/hour|open|close|when are you/i.test(text)) {
    if (profile.hours[0]) {
      return `From our site, here’s what I have on hours: ${profile.hours[0]}. Shall I take your details so the team can call you back?`;
    }
    return `I don’t have exact hours locked in yet. Tell me a day and time that works, and I’ll note it for ${profile.name}.`;
  }
  if (/book|appoint|schedule|reserv|available|slot/i.test(text)) {
    return `I can note the day and time you’d like, and the team will confirm it with you. When would suit you?`;
  }
  if (/service|offer|do you|what can|price|cost/i.test(text)) {
    return `We focus on ${firstService}${profile.services[1] ? `, plus ${profile.services[1]}` : ""}. I can’t quote prices on this demo — shall I take your details for a callback?`;
  }
  if (/thank|cheers|bye|goodbye/i.test(text)) {
    return `You’re welcome. Thanks for calling ${profile.name} — talk soon.`;
  }
  return `Thanks for calling ${profile.name}. I can help with ${firstService} or our hours, or take your details for a call back. What do you need today?`;
}
