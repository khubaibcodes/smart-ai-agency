type ClientReview = {
  company: string;
  quote: string;
  attribution?: string;
  source?: string;
};

// Public copy only. Keep private correspondence and approval records outside the repository.
export const clientReviews: readonly ClientReview[] = [];

/** Fictional layout examples. Never use as live endorsements or review schema. */
export const sampleReviews: readonly ClientReview[] = [
  {company:"Fern & Fringe",attribution:"Salon owner",quote:"I used to stop halfway through a cut to answer the phone. Last Saturday I finished the fringe, swept up, and the next colour consultation was already in my diary."},
  {company:"Copperbend Plumbing",attribution:"Owner-operator",quote:"A missed call used to give me a number. Now I get a suburb, a leaking tap and a time someone will be home. That’s what I need between jobs."},
  {company:"Tui Lane Dental",attribution:"Reception lead",quote:"Our busiest ten minutes are just before school starts. Sara handles the routine cleaning bookings while I help the families standing at the desk."},
  {company:"West Arc Fitness",attribution:"Head coach",quote:"Someone rang during the six o’clock class to ask if beginners were welcome. She came in for a tour the next morning. I never had to put the class on hold."},
  {company:"Pineglass Auto Care",attribution:"Detailer",quote:"The first version called everything a wash. We changed the wording to match our actual menu. Now people know how long to leave the car with us."},
  {company:"Blue Kettle Heating",attribution:"Service coordinator",quote:"I like seeing ‘heat pump service’ in the calendar instead of ‘call Dave back’. It’s a small thing until you’ve got six Daves."},
  {company:"Loom & Landing",attribution:"Carpet cleaning manager",quote:"Getting the room count before I ring back saves a whole round of questions. Stairs still need a chat, and that’s fine."},
  {company:"Harbour Finch Vets",attribution:"Practice manager",quote:"We wanted help with routine vaccination bookings. Anything that sounds like a sick pet needs our staff. That distinction mattered more to us than the voice."},
  {company:"Mossbell Grooming",attribution:"Dog groomer",quote:"Try hearing the phone over two dryers and a terrier. The text confirmation is my favourite part. Both of us have the same pickup time in writing."},
  {company:"Paper Kite Portraits",attribution:"Photographer",quote:"I’m usually shooting when parents get a minute to call. They can book a planning chat now, and I still get to talk through the shoot myself."},
  {company:"Ember Row Electrical",attribution:"Office manager",quote:"We started with after-hours calls only. That gave us time to listen to the wording and fix how we described our service area."},
  {company:"Northbeam Bike Works",attribution:"Workshop lead",quote:"The booking says what’s wrong with the bike. I can see a slipping chain and a brake check before I even open the shop."},
  {company:"Little Summit Tutors",attribution:"Centre director",quote:"Parents tend to ring right when lessons start. My phone stays in the drawer now. I check the consultation bookings at the break."},
  {company:"Saltleaf Gardens",attribution:"Landscaper",quote:"We don’t quote a garden from a phone call. Sara books a site visit. Simple, and exactly how we like to work."},
  {company:"Apricot Door Studio",attribution:"Pilates instructor",quote:"One caller asked for a class we’d stopped running. That helped us spot an old timetable on our website. We updated it before the next intake."},
  {company:"Clearwick Windows",attribution:"Scheduling coordinator",quote:"Customers used to leave ‘Friday works’ on voicemail without saying which Friday. Having the date and time in the confirmation clears that up."},
  {company:"Bridge & Button Tailoring",attribution:"Alterations specialist",quote:"I was pinning a wedding dress when a customer called about a trouser hem. The fitting carried on, and he got a time to come in. A good afternoon all round."},
];
