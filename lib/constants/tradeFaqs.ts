import type { FaqItem } from "@/lib/types";

/**
 * Search name and questions for each /ai-receptionist-for-… page.
 *
 * Kept apart from industries.json, which is also sent to the browser.
 * Every answer must be true of a normal setup: Sara takes messages, and books
 * only when a calendar is connected. Never add prices, safety advice or results
 * we can't show.
 */
export const TRADE_SEARCH: Record<string, { name: string; faqs: FaqItem[] }> = {
  plumbers: {
    name: "plumbers",
    faqs: [
      {
        question: "What does an AI receptionist do for a plumber?",
        answer:
          "It answers the calls you can’t take. Sara greets the caller with your business name, asks for the suburb and the problem, and sends you a note with their number. If you connect a calendar, she can also offer the times you’ve marked as free.",
      },
      {
        question: "What happens when someone calls about a burst pipe?",
        answer:
          "Urgent calls follow the rule you choose, such as sending the caller to your on-call number. Sara doesn’t give repair or safety advice. We agree the wording with you and test it before she takes real calls.",
      },
      {
        question: "Can Sara quote a plumbing job?",
        answer:
          "No. She can read out a fixed call-out fee if you give her one. For anything else she notes the job, and you quote it yourself.",
      },
      {
        question: "Can I keep my own phone number?",
        answer:
          "Usually, yes. Many phone plans can divert the calls you don’t answer. We check your plan first, and you decide when calls go to Sara.",
      },
    ],
  },
  electricians: {
    name: "electricians",
    faqs: [
      {
        question: "What does an AI receptionist do for an electrician?",
        answer:
          "It picks up while you’re on site. Sara asks for the suburb, the type of work and a good time to call back, then sends you the details so you can return the most useful calls first.",
      },
      {
        question: "What will Sara ask about an electrical job?",
        answer:
          "She asks if it’s a repair, a replacement or a new installation, how many fittings or points are involved, and who can give you access. You choose the questions.",
      },
      {
        question: "What if a caller reports a burning smell or a power fault?",
        answer:
          "Sara doesn’t give electrical or safety advice. The call follows the urgent rule you set, such as sending the caller to your on-call number.",
      },
      {
        question: "Can Sara answer only when I’m on a job?",
        answer:
          "Yes. You can send her every call, only the calls you miss, or only calls outside your working hours.",
      },
    ],
  },
  hvac: {
    name: "HVAC companies",
    faqs: [
      {
        question: "What does an AI receptionist do for an HVAC company?",
        answer:
          "It answers heating and cooling calls when your office can’t. Sara finds out if the caller needs a repair or a routine service, notes the system and suburb, and passes the job to whoever plans your visits.",
      },
      {
        question: "Can Sara tell a breakdown from a routine service?",
        answer:
          "She asks the caller which one they need before talking about times. You decide what counts as urgent and where those calls go.",
      },
      {
        question: "What will the technician see?",
        answer:
          "A short note: the type of system, what the caller reported, the suburb, access details and the time they prefer.",
      },
      {
        question: "Can Sara book a heat pump service?",
        answer:
          "Yes, if you connect a calendar with your free service times. Without one, she notes the time the caller prefers and your team confirms it.",
      },
    ],
  },
  dentists: {
    name: "dentists",
    faqs: [
      {
        question: "What does an AI receptionist do for a dental clinic?",
        answer:
          "It covers the calls your front desk can’t reach, such as at lunch or after closing. Sara asks if the caller is a new patient, what kind of visit they need and which day suits, then passes it to your team.",
      },
      {
        question: "Can Sara book dental appointments?",
        answer:
          "Yes, if you connect a calendar with your free times. Without one, she notes the kind of visit and the day the patient prefers, and your team confirms it.",
      },
      {
        question: "Can Sara help a caller with toothache?",
        answer:
          "She doesn’t give clinical advice. She follows the steps your practice sets for urgent calls, such as giving your emergency number or marking the message as urgent.",
      },
      {
        question: "Does Sara ask about medical history?",
        answer:
          "No. She only collects what’s needed to arrange a visit or a call back. Clinical questions stay with your team.",
      },
      {
        question: "Does Sara replace our receptionist?",
        answer:
          "No. She takes the calls your team would have missed. Your receptionist still looks after patients and anything that needs a person.",
      },
    ],
  },
  physiotherapists: {
    name: "physiotherapists",
    faqs: [
      {
        question: "What does an AI receptionist do for a physio clinic?",
        answer:
          "It answers while you’re treating someone. Sara asks if the caller is new or returning, whether they want a certain physio, and which day suits them.",
      },
      {
        question: "Does Sara ask callers about their injury?",
        answer:
          "No. She leaves symptoms and health details out of the note. The physio covers those with the patient.",
      },
      {
        question: "Can Sara answer questions about ACC?",
        answer:
          "Only with general information you’ve approved, such as whether you take ACC clients. Questions about a person’s claim go to your team.",
      },
      {
        question: "Can callers book with a certain physio?",
        answer:
          "Yes, if that physio’s calendar is connected. Without it, Sara notes who the caller asked for and your team confirms the time.",
      },
    ],
  },
  mechanics: {
    name: "mechanics",
    faqs: [
      {
        question: "What does an AI receptionist do for a mechanic?",
        answer:
          "It answers while you’re under a car. Sara takes the make, model and work needed, asks when the customer needs the car back, and sends you a clear note.",
      },
      {
        question: "Can Sara book a WOF or a service?",
        answer:
          "Yes, if you connect a calendar that shows your free slots. Without one, she notes the day the customer prefers and you confirm it.",
      },
      {
        question: "Will Sara quote a repair?",
        answer:
          "No. She can read out set prices you’ve given her, such as a WOF fee. She won’t guess the cost of a repair from a description.",
      },
      {
        question: "What will I know before I call back?",
        answer:
          "The customer’s name and number, the car, what they asked for, and whether they can leave it with you.",
      },
    ],
  },
  salons: {
    name: "salons",
    faqs: [
      {
        question: "What does an AI receptionist do for a salon?",
        answer:
          "It answers while you’re with a client. Sara asks which service the caller wants, whether they have a favourite stylist, and which day suits.",
      },
      {
        question: "Can Sara tell a cut from a longer colour appointment?",
        answer:
          "Yes. You tell us how long each service takes, and she asks which one the caller wants before looking at times.",
      },
      {
        question: "What if a client’s favourite stylist is booked?",
        answer:
          "Sara can ask if another stylist or another day would work, then note both choices for you.",
      },
      {
        question: "Can clients change an appointment by phone?",
        answer:
          "Sara takes the request and passes it to you. If your calendar is connected, we can also set her up to offer a new time.",
      },
    ],
  },
  cleaners: {
    name: "cleaners",
    faqs: [
      {
        question: "What does an AI receptionist do for a cleaning business?",
        answer:
          "It answers quote requests while your team is working. Sara asks what kind of clean the caller needs, the size of the place and the date, so you can price it without a second call.",
      },
      {
        question: "What will Sara ask about an end-of-tenancy clean?",
        answer:
          "She asks when the keys are due back, how many bedrooms and bathrooms there are, any extras such as carpets, and how your team gets in.",
      },
      {
        question: "Can Sara give a cleaning price?",
        answer:
          "She can read out set prices you’ve given her. For anything else she collects the details and you send the quote.",
      },
      {
        question: "Can Sara handle regular and one-off cleans?",
        answer:
          "Yes. She asks which one the caller wants, and for regular cleans, how often and on which days.",
      },
    ],
  },
};
