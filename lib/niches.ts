export const NICHES = [
  "auto-detailing",
  "pressure-washing",
  "handyman",
  "landscaping",
  "barbershop",
  "mobile-mechanic",
  "general",
] as const;

export type Niche = (typeof NICHES)[number];

export const LEAD_STATUSES = [
  "New",
  "Texted",
  "Called",
  "Interested",
  "Paid $249",
  "Delivered",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export function isNiche(value: string): value is Niche {
  return (NICHES as readonly string[]).includes(value);
}

export function isLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

export function nicheLabel(niche: string): string {
  switch (niche) {
    case "auto-detailing":
      return "Auto detailing";
    case "pressure-washing":
      return "Pressure washing";
    case "handyman":
      return "Handyman";
    case "landscaping":
      return "Landscaping";
    case "barbershop":
      return "Barbershop";
    case "mobile-mechanic":
      return "Mobile mechanic";
    default:
      return "Local service";
  }
}

export type NicheCopy = {
  kicker: string;
  headline: (city: string) => string;
  subhead: (name: string, city: string, state: string) => string;
  about: (name: string, city: string, state: string) => string;
  services: { title: string; detail: string; price: string }[];
  tiers: { name: string; price: string; blurb: string; items: string[] }[];
  faqs: { q: string; a: (name: string, city: string) => string }[];
  cta: string;
};

export const NICHE_COPY: Record<Niche, NicheCopy> = {
  "auto-detailing": {
    kicker: "Mobile detailing",
    headline: (city) => `Showroom finish, delivered in ${city}.`,
    subhead: (name) =>
      `${name} brings interior and exterior detailing to your driveway, office, or apartment — no drop-off, no waiting room.`,
    about: (name, city, state) =>
      `${name} is a mobile detailing crew serving ${city}, ${state}. We arrive with water, power, and pro-grade products, then leave the paint, glass, and cabin looking freshly delivered.`,
    services: [
      { title: "Exterior wash & seal", detail: "Foam wash, wheels, glass, and a spray seal that holds gloss between visits.", price: "From $89" },
      { title: "Interior reset", detail: "Vacuum, steam, leather or cloth care, and a cabin that smells clean again.", price: "From $129" },
      { title: "Full detail", detail: "Inside and out, including door jambs, trim, and a finish inspection before we leave.", price: "From $199" },
      { title: "Paint correction", detail: "Machine polish to lift swirls and restore depth on daily drivers and weekend cars.", price: "From $349" },
    ],
    tiers: [
      { name: "Refresh", price: "$129", blurb: "A sharp weekly or biweekly reset.", items: ["Exterior wash", "Interior vacuum", "Glass & wheels"] },
      { name: "Signature", price: "$229", blurb: "The visit most owners book.", items: ["Full interior", "Clay & seal", "Trim dressing"] },
      { name: "Showroom", price: "$449", blurb: "Correction and protection.", items: ["Paint polish", "Ceramic boost", "Engine bay wipe"] },
    ],
    faqs: [
      { q: "Do you need my water or power?", a: (name) => `${name} arrives self-contained for most driveways. If access is tight, we will confirm before the appointment.` },
      { q: "How long does a full detail take?", a: () => "Most full details take two to four hours, depending on vehicle size and condition." },
      { q: "Can you come to my office?", a: (_n, city) => `Yes. We regularly detail at homes and workplaces around ${city}.` },
    ],
    cta: "Book a detail",
  },
  "pressure-washing": {
    kicker: "Exterior cleaning",
    headline: (city) => `${city} homes and storefronts, washed clean.`,
    subhead: (name) =>
      `${name} lifts dirt, mildew, and oil from siding, driveways, decks, and walkways with the right pressure for each surface.`,
    about: (name, city, state) =>
      `${name} serves homeowners and small businesses across ${city}, ${state}. We match soft wash and pressure washing to the surface so the clean lasts and the finish stays intact.`,
    services: [
      { title: "House wash", detail: "Soft wash for siding, soffits, and trim without forcing water behind the walls.", price: "From $249" },
      { title: "Driveway & walkways", detail: "Concrete and pavers cleaned of tire marks, algae, and embedded grime.", price: "From $149" },
      { title: "Deck & fence", detail: "Wood and composite restored so stain or sealer can go on evenly.", price: "From $199" },
      { title: "Commercial fronts", detail: "Storefronts, dumpster pads, and entry walks kept presentable for customers.", price: "Quote" },
    ],
    tiers: [
      { name: "Curb appeal", price: "$179", blurb: "Driveway and front walk.", items: ["Driveway", "Front walk", "Entry rinse"] },
      { name: "Whole home", price: "$399", blurb: "The reset neighbors notice.", items: ["House wash", "Driveway", "Patio or deck"] },
      { name: "Property", price: "$649", blurb: "Home plus outdoor living.", items: ["Full exterior", "Fence line", "Gutter brightening"] },
    ],
    faqs: [
      { q: "Will pressure washing damage paint or wood?", a: (name) => `${name} uses lower pressure and the right detergent on painted and wood surfaces, and higher pressure only where the material can take it.` },
      { q: "Do I need to be home?", a: () => "Usually not, as long as we can reach outdoor spigots and the work areas are clear." },
      { q: "How soon can you come out?", a: (_n, city) => `Most ${city} jobs are scheduled within a few days. Call with your address for the next opening.` },
    ],
    cta: "Get a wash quote",
  },
  handyman: {
    kicker: "Home repairs",
    headline: (city) => `The ${city} handyman who actually shows up.`,
    subhead: (name) =>
      `${name} handles the punch list: mounting, drywall, doors, fixtures, and the small repairs that keep a home working.`,
    about: (name, city, state) =>
      `${name} helps homeowners and renters in ${city}, ${state} finish repairs without juggling three contractors. Clear arrival windows, tidy work, and a walkthrough before we leave.`,
    services: [
      { title: "Mounting & assembly", detail: "TVs, shelves, curtain rods, furniture, and garage storage installed level and secure.", price: "From $95" },
      { title: "Drywall & paint touch-up", detail: "Holes, cracks, and scuffs repaired so the wall looks finished again.", price: "From $125" },
      { title: "Doors, locks & hardware", detail: "Sticky doors, loose handles, weatherstripping, and cabinet hardware.", price: "From $110" },
      { title: "Fixtures & small plumbing", detail: "Faucets, disposals, toilets, light fixtures, and ceiling fans.", price: "From $140" },
    ],
    tiers: [
      { name: "Quick visit", price: "$125", blurb: "One or two small fixes.", items: ["Up to 1 hour", "Common hardware", "Cleanup"] },
      { name: "Half day", price: "$349", blurb: "A real dent in the list.", items: ["Up to 4 hours", "Multiple rooms", "Materials run"] },
      { name: "Project day", price: "$649", blurb: "Repairs that need a full day.", items: ["Full day on site", "Punch-list closeout", "Photo recap"] },
    ],
    faqs: [
      { q: "Do you supply materials?", a: (name) => `${name} can install materials you already bought, or pick up common parts and add them to the invoice.` },
      { q: "Are you licensed for electrical or plumbing?", a: () => "We handle fixture swaps and minor repairs. Work that requires a licensed trade is referred out and explained up front." },
      { q: "Can you come the same day?", a: (_n, city) => `Same-day visits in ${city} depend on the schedule. Call and we will tell you the soonest window.` },
    ],
    cta: "Request a visit",
  },
  landscaping: {
    kicker: "Lawn & landscape",
    headline: (city) => `A yard in ${city} that looks cared for every week.`,
    subhead: (name) =>
      `${name} keeps lawns cut, beds edged, and outdoor spaces ready for the season — reliable visits, clean edges, no guesswork.`,
    about: (name, city, state) =>
      `${name} maintains residential and light commercial landscapes in ${city}, ${state}. We show up on the route, leave clippings handled, and flag problems before they become expensive.`,
    services: [
      { title: "Weekly mowing", detail: "Cut, edge, and blow-off on a steady schedule through the growing season.", price: "From $45" },
      { title: "Bed cleanup", detail: "Weeds, overgrowth, fresh mulch, and a defined edge along walks and beds.", price: "From $180" },
      { title: "Seasonal refresh", detail: "Spring open and fall cleanup so the property starts and ends the year sharp.", price: "From $250" },
      { title: "Shrub & hedge care", detail: "Shaping, thinning, and haul-away so plantings stay healthy and neat.", price: "Quote" },
    ],
    tiers: [
      { name: "Maintain", price: "$55/visit", blurb: "Keep the lawn on schedule.", items: ["Mow & edge", "Blow hardscape", "Gate check"] },
      { name: "Property", price: "$220/mo", blurb: "Lawn plus beds.", items: ["Weekly mow", "Bed weeding", "Seasonal notes"] },
      { name: "Refresh", price: "$480", blurb: "A one-time reset.", items: ["Cleanup", "Mulch refresh", "Hedge shape"] },
    ],
    faqs: [
      { q: "Do you haul away clippings and debris?", a: (name) => `Yes. ${name} bags or hauls green waste from cleanups unless you prefer clippings left on the lawn.` },
      { q: "Can I pause service in winter?", a: () => "Most routes pause or switch to cleanup visits in the off season. We will confirm the calendar before the first visit." },
      { q: "Do you work on commercial lots?", a: (_n, city) => `Yes. We maintain small commercial properties around ${city} on a set weekly route.` },
    ],
    cta: "Schedule lawn care",
  },
  barbershop: {
    kicker: "Barber studio",
    headline: (city) => `A sharper cut in ${city}.`,
    subhead: (name) =>
      `${name} is built for clean fades, steady lineups, and a chair that runs on time.`,
    about: (name, city, state) =>
      `${name} serves clients in ${city}, ${state} who want a consistent cut and a shop that respects the appointment. Walk-ins are welcome when the chair is open; booking ahead is the surest seat.`,
    services: [
      { title: "Signature cut", detail: "Consultation, cut, and finish styled for how you actually wear it.", price: "From $40" },
      { title: "Skin fade", detail: "Tight blend, clean neckline, and a lineup that holds its shape.", price: "From $45" },
      { title: "Cut & beard", detail: "Haircut plus beard shape, line, and hot-towel finish.", price: "From $60" },
      { title: "Kids cut", detail: "Patient cuts for younger clients, with the same clean finish.", price: "From $30" },
    ],
    tiers: [
      { name: "Cut", price: "$40", blurb: "The regular chair.", items: ["Consultation", "Cut", "Style"] },
      { name: "Fade", price: "$50", blurb: "Blend and lineup.", items: ["Skin fade", "Lineup", "Finish"] },
      { name: "Full service", price: "$70", blurb: "Cut, beard, and detail.", items: ["Haircut", "Beard", "Hot towel"] },
    ],
    faqs: [
      { q: "Do I need an appointment?", a: (name) => `${name} recommends booking so your time is held. Walk-ins are taken when the chair is free.` },
      { q: "How long is a cut?", a: () => "Most cuts take 30 to 45 minutes. Cut and beard runs closer to an hour." },
      { q: "Do you cut kids' hair?", a: () => "Yes. Kids cuts are on the menu, and we keep the chair calm and quick." },
    ],
    cta: "Book the chair",
  },
  "mobile-mechanic": {
    kicker: "Mobile repair",
    headline: (city) => `Diagnostics and repair that come to you in ${city}.`,
    subhead: (name) =>
      `${name} handles no-starts, brakes, batteries, and roadside problems at your home, office, or the shoulder.`,
    about: (name, city, state) =>
      `${name} is a mobile mechanic serving drivers in ${city}, ${state}. We diagnose on site, explain the repair in plain language, and get you moving without a tow when the job can be done where the car sits.`,
    services: [
      { title: "No-start diagnosis", detail: "Battery, starter, alternator, and fuel checks at your location.", price: "From $89" },
      { title: "Brakes", detail: "Pads, rotors, and a road test when the vehicle is safe to drive.", price: "From $180" },
      { title: "Battery & charging", detail: "Test, replace, and confirm the charging system before we leave.", price: "From $160" },
      { title: "Roadside help", detail: "Jump starts, lockouts coordination, and on-site triage when you are stuck.", price: "Call" },
    ],
    tiers: [
      { name: "Diagnose", price: "$89", blurb: "Find the fault first.", items: ["On-site scan", "Plain explanation", "Repair quote"] },
      { name: "Fix today", price: "$220", blurb: "Common repairs on site.", items: ["Diagnosis", "Labor window", "Parts install"] },
      { name: "Roadside", price: "$149", blurb: "When the car will not move.", items: ["Dispatch", "Triage", "Next-step plan"] },
    ],
    faqs: [
      { q: "Can you fix the car where it is parked?", a: (name) => `Yes, when the location is safe and the repair does not need a lift. ${name} will say so before starting.` },
      { q: "Do you bring parts?", a: () => "Common batteries, filters, and brake parts can be sourced quickly. Specialty parts may need a short return visit." },
      { q: "Do you work nights or weekends?", a: (_n, city) => `Call with your location in ${city}. We will tell you the soonest window, including evenings when the schedule allows.` },
    ],
    cta: "Call the mechanic",
  },
  general: {
    kicker: "Local service",
    headline: (city) => `Trusted local help in ${city}.`,
    subhead: (name, city) =>
      `${name} serves customers in ${city} with clear pricing, easy booking, and work that is finished properly.`,
    about: (name, city, state) =>
      `${name} is a local business in ${city}, ${state}. Call to describe the job, get a straight answer, and book a time that works.`,
    services: [
      { title: "On-site service", detail: "We come to you, confirm the scope, and complete the work with care.", price: "Quote" },
      { title: "Clear estimates", detail: "You hear the price and the timing before the job starts.", price: "Free" },
      { title: "Follow-through", detail: "Questions after the visit are answered by the same local team.", price: "Included" },
      { title: "Flexible scheduling", detail: "Weekday and weekend windows based on availability.", price: "Call" },
    ],
    tiers: [
      { name: "Consult", price: "Free", blurb: "Tell us what you need.", items: ["Phone consult", "Scope", "Next opening"] },
      { name: "Standard", price: "Quote", blurb: "The usual visit.", items: ["On-site work", "Cleanup", "Walkthrough"] },
      { name: "Priority", price: "Quote", blurb: "When timing matters.", items: ["Sooner window", "Direct updates", "Follow-up"] },
    ],
    faqs: [
      { q: "How do I book?", a: (name) => `Call ${name} or send the quote form. We will confirm the time and what to expect.` },
      { q: "Do you serve my area?", a: (_n, city) => `We serve ${city} and nearby neighborhoods. Share your address and we will confirm.` },
      { q: "How is pricing set?", a: () => "Pricing depends on the job. You get the number before work begins." },
    ],
    cta: "Request service",
  },
};

export function copyFor(niche: string): NicheCopy {
  return isNiche(niche) ? NICHE_COPY[niche] : NICHE_COPY.general;
}
