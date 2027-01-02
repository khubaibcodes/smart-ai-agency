import type { LegalSection } from "@/lib/types";

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: "Introduction",
    paragraphs: [
      'Smart AI Solutions ("we", "us", "our") operates the website at this domain. This Privacy Policy explains how we collect, use, and safeguard information when you visit our website or submit an enquiry through our contact form.',
      "By using our website, you agree to the collection and use of information in accordance with this policy. If you disagree with any part of this policy, please do not use our website.",
    ],
  },
  {
    title: "Live AI demos and discovery calls",
    paragraphs: [
      "We send your demo business details, question and recent conversation to Cloudflare Workers AI to generate replies. Use fictional details. If you use voice, your browser may process speech through its own service.",
      "For a discovery call we use your name, email and chosen time to hold the slot, email a private management link via Gmail and notify our team. We clear unconfirmed holds from the booking database after a day and booked records seven days after the appointment. Email copies may remain in Gmail. Booking does not subscribe you to marketing.",
    ],
  },
  {
    title: "Calls answered by Sara",
    paragraphs: [
      "When you phone a business that uses Sara, that business decides what Sara asks and why. We handle your details on its behalf. Sara is an AI assistant, not a person.",
      "Sara may ask for your name, phone number, the reason for your call and a time that suits you. We pass these to the business. If it has connected a calendar, they are also added to the calendar event. Please don’t share medical or payment details with Sara.",
      "Phone agents made in our client portal are set so that our voice provider, Retell, stores basic call details only, not audio recordings or transcripts. If a business wants recordings or transcripts in a custom setup, we agree with it beforehand how callers are told and when the files are deleted.",
      "To see, correct or delete details from a call, contact the business you phoned. You can also email us and we’ll help you reach the right place.",
    ],
  },
  {
    title: "Sara client portal",
    paragraphs: [
      "Approved businesses receive one-time sign-in codes by email. We use a secure session cookie and store account information and encrypted receptionist settings in Cloudflare. Business owners can ask us to remove their workspace.",
      "With your permission Sara checks free time and creates private events in your primary Google Calendar. We send the caller’s name, phone number and chosen time to Google to create the event. Disconnect in the portal and revoke access in your Google Account to withdraw permission.",
      "Connecting Retell shares your agent configuration with Retell for voice processing. Twilio credentials are used to verify your existing line and are not saved. Your provider may charge for calls. The browser practice call is separate from the phone service.",
    ],
  },
  {
    title: "Information We Collect",
    paragraphs: ["When you submit our contact form, we may collect:"],
    list: [
      "Your name (first and last)",
      "Your email address",
      "Your company or organisation name (optional)",
      "The service you are interested in",
      "Your estimated budget range (optional)",
      "Your project description / message",
    ],
  },
  {
    title: "How We Use Your Information",
    paragraphs: ["We use the information you provide to:"],
    list: [
      "Respond to your enquiry and discuss your project",
      "Send project proposals and follow-ups",
      "Improve our services and website experience",
    ],
  },
  {
    title: "Sara demo requests",
    paragraphs: ["We store your business name, industry, email address, optional website, browser time zone and confirmation choices in private Cloudflare storage. Earlier requests may remain in private Vercel storage. We use Sellbird and Gmail to deliver your confirmation and requested demo. Only people who separately opt in and confirm can receive marketing. We record a broad source category, landing page and country estimate with demo requests to measure which channels lead to confirmations. We use your selected priority to tailor a free AI receptionist report. Cloudflare Workers AI may select a recommendation from industry and priority categories without receiving your contact details. We match verified marketing requests by email or create a Sellbird record. Eligible new subscribers can automatically receive up to two personalised follow-ups after the demo. A reply or unsubscribe stops the sequence. Calculator inputs stay in your browser. Personalised voice previews use your browser’s speech service. Use the email preferences link to unsubscribe. We keep a suppression record to prevent unwanted emails."],
  },
  {
    title: "Data Storage & Security",
    paragraphs: [
      "We use Cloudflare to send your inquiry and reply address to our Gmail inbox. We may also keep a backup in Supabase when available. Cloudflare clears the queued message after successful delivery or within seven days. Contact form submissions do not sign you up for marketing. We do not sell, rent, or share your personal information with third parties for marketing purposes.",
      "We retain enquiry data only as long as necessary to respond to your request and maintain business records.",
    ],
  },
  {
    title: "Cookies & Tracking",
    paragraphs: [
      "We use Cloudflare to count industry page and guide views, sample plays, calculator use and share actions by day, source category and approximate country. The analytics table does not store IP addresses, page query strings, device identifiers or calculator values. We skip those counts when your browser sends Global Privacy Control or Do Not Track. We do not set tracking cookies. We do not use Google Analytics, Facebook Pixel, or advertising trackers unless explicitly enabled later with your consent.",
    ],
  },
  {
    title: "Your Rights",
    paragraphs: [
      "Depending on your location, you may have the right to access, correct, or delete your personal data. To exercise any of these rights, contact us at the email below. We will respond within 30 days.",
    ],
  },
];

export const TERMS_SECTIONS: LegalSection[] = [
  {
    title: "Agreement to Terms",
    paragraphs: [
      "By accessing or using the Smart AI Solutions website and services, you agree to be bound by these Terms of Service. If you do not agree, please do not use our website or engage our services.",
    ],
  },
  {
    title: "Services",
    paragraphs: [
      "Smart AI Solutions provides AI automation consulting, design, and implementation services including but not limited to RAG agents, voice AI, workflow automation, and enterprise integrations.",
      "Specific deliverables, timelines, and fees are defined in a separate project proposal or statement of work agreed before work begins.",
    ],
  },
  {
    title: "Client Responsibilities",
    paragraphs: ["When engaging our services, you agree to:"],
    list: [
      "Provide accurate project information and timely feedback",
      "Ensure you have rights to any data or systems you ask us to integrate",
      "Maintain appropriate access credentials and approvals for third-party tools",
    ],
  },
  {
    title: "Intellectual Property",
    paragraphs: [
      "Unless otherwise agreed in writing, custom deliverables created specifically for your project become your property upon full payment. We retain rights to our pre-existing tools, frameworks, and general methodologies.",
    ],
  },
  {
    title: "Limitation of Liability",
    paragraphs: [
      "Our services are provided on a best-effort basis within agreed scope. We are not liable for indirect, incidental, or consequential damages arising from use of AI systems, third-party APIs, or integrations outside our control.",
    ],
  },
  {
    title: "Changes",
    paragraphs: [
      "We may update these Terms from time to time. Continued use of the website after changes constitutes acceptance of the updated Terms.",
    ],
  },
];
