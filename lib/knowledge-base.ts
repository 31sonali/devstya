/**
 * Centralized, editable verified business knowledge base for Dev Satya Events & Manpower.
 * Update facts here without modifying the Gemini API route or frontend UI.
 * Never store API keys, credentials, or private customer data in this file.
 */

export type KnowledgeEntry = {
  id: string;
  keywords: string[];
  content: string;
};

export const DEV_SATYA_CONTACTS = {
  het: {
    name: "Het Thakkar",
    role: "Client Relations, Business Development & Event Coordination (primary business inquiry contact)",
    phone: "+91 94093 60286",
    whatsapp: "https://wa.me/919409360286",
  },
  meet: {
    name: "Meet Thakkar",
    role: "Community Development & Manpower Coordination",
    phone: "+91 70432 26625",
    whatsapp: "https://wa.me/917043226625",
  },
  vivek: {
    name: "Vivek Patel",
    role: "Manpower Sourcing & Recruitment",
    phone: "+91 94080 82933",
    whatsapp: "https://wa.me/919408082933",
  },
} as const;

export const KNOWLEDGE_ENTRIES: KnowledgeEntry[] = [
  {
    id: "identity",
    keywords: ["who", "about", "company", "dev satya", "vadodara", "background", "philosophy", "owner", "founder"],
    content:
      "Business: Dev Satya Events & Manpower (Vadodara, Gujarat). Philosophy: Learn • Grow • Earn Together. Devotional foundation recognizes Bhagwan Shri Swaminarayan alone as Owner, Founder and Doer. Never label any team member as owner or founder.",
  },
  {
    id: "locations",
    keywords: ["city", "cities", "location", "where", "area", "gujarat", "maharashtra", "vadodara", "ahmedabad", "surat", "anand", "nadiad", "bharuch", "dwarka", "kya", "kahan", "શહેર", "ક્યાં"],
    content:
      "Confirmed primary cities: Vadodara (HQ), Ahmedabad, Surat, Anand, Nadiad, Bharuch, Dwarka. Working markets: Gujarat and Maharashtra, subject to project requirements and operational availability.",
  },
  {
    id: "services_manpower",
    keywords: ["service", "staff", "manpower", "role", "wedding", "corporate", "guest", "registration", "shadow", "promoter", "sampling", "exhibition", "coordinator", "helper", "male", "female", "exam", "spiritual", "f&b", "transport", "logistics", "kaam", "શું", "કામ", "સ્ટાફ"],
    content:
      "Manpower Solutions: Hospitality & guest management (VIP handling, RSVP, room allocation, help desk), registration desk & entry coordination, wedding management & bride/groom shadow, transportation coordination, F&B operations coordination (service/buffet management, NOT catering), event coordinators/supervisors/team leaders, logistics & setup helpers, male & female promoters/brand ambassadors, in-store product sampling, leaflet/roadshow campaigns, government exam invigilators/support, corporate/conference/exhibition staff, and spiritual event support.",
  },
  {
    id: "services_production",
    keywords: ["decor", "decoration", "mandap", "dj", "sound", "light", "lighting", "truss", "fireworks", "sfx", "photo", "video", "cinema", "cater", "catering", "food", "khavanu", "ખાવાનું", "કેટરિંગ"],
    content:
      "Event & production services (via partner network, subject to availability): event planning, wedding/floral/thematic decoration, mandap setup, DJ & sound, lighting, trussing, fireworks/SFX, photography & cinematography. IMPORTANT: Catering services are NOT currently offered.",
  },
  {
    id: "pricing",
    keywords: ["price", "cost", "rate", "charge", "quote", "quotation", "budget", "fee", "ketlo", "kitna", "ભાવ", "પૈસા", "કિંમત"],
    content:
      "Pricing: NEVER quote fixed prices, estimates, or discounts. Pricing is customized based on event type, city/venue, crew count, staff experience, shift hours, duration, transport, stay, meals, urgency, and responsibilities. Invite the user to share details or use /hire, or contact Het Thakkar (+91 94093 60286) for a personalized quotation.",
  },
  {
    id: "inquiry",
    keywords: ["hire", "book", "booking", "plan", "enquir", "inquir", "require", "need", "joie", "chahiye", "બુક", "જોઈએ"],
    content:
      "Inquiry process: Share event type, date, city/venue, required roles, staff count, and shift timings via the 5-step Event Staffing Configurator (/hire) or contact Het Thakkar (+91 94093 60286). Never confirm bookings or staff availability in chat.",
  },
  {
    id: "recruitment",
    keywords: ["job", "work", "join", "apply", "recruit", "career", "vacancy", "opportunit", "naukri", "18", "નોકરી", "કામ જોઈએ"],
    content:
      "Recruitment: Event-based work for adults aged 18+. Apply via Join Our Team (/join) or check /opportunities. For recruitment questions, contact Vivek Patel (+91 94080 82933).",
  },
  {
    id: "social",
    keywords: ["instagram", "insta", "community", "group", "qr", "social", "follow", "link", "whatsapp group"],
    content:
      "Official Instagram: @devsatya_events. Official WhatsApp Community group: https://chat.whatsapp.com/BdXUnWdDUI7CGtveapkzkN (this is a community group, not a direct personal inquiry number).",
  },
  {
    id: "campaigns",
    keywords: ["recent", "portfolio", "project", "proof", "work done", "client", "feedback", "review", "kitchen xpress", "sukoon", "eva mall", "christmas"],
    content:
      "Verified recent highlights: Kitchen Xpress product promotion & sampling (Chandkheda, Ahmedabad, 24-26 Dec), Sukoon pamphlet distribution (Vadodara, 12 team members, 25 Dec 2026), EVA Mall Christmas Santa Claus experience & festive parade (Manjalpur, Vadodara, 25 Dec 2026), and a verified bride thank-you message praising wedding shadow support. Do not invent any other projects or statistics.",
  },
];

/**
 * Lightweight, zero-dependency retrieval returning ONLY relevant verified facts
 * for the user's question to keep prompts minimal and Gemini token costs low.
 */
export function retrieveKnowledge(query: string): string {
  const q = query.toLowerCase();

  // If the user explicitly asks for one specific representative, return ONLY that person's details
  const askedHet = /\bhet\b|હેત|हेत/.test(q);
  const askedMeet = /\bmeet\b|મીત|मीत/.test(q);
  const askedVivek = /\bvivek\b|વિવેક|विवेक/.test(q);
  if (askedHet || askedMeet || askedVivek) {
    const picked: string[] = [];
    if (askedHet) picked.push(`${DEV_SATYA_CONTACTS.het.name}: ${DEV_SATYA_CONTACTS.het.phone} (${DEV_SATYA_CONTACTS.het.role})`);
    if (askedMeet) picked.push(`${DEV_SATYA_CONTACTS.meet.name}: ${DEV_SATYA_CONTACTS.meet.phone} (${DEV_SATYA_CONTACTS.meet.role})`);
    if (askedVivek) picked.push(`${DEV_SATYA_CONTACTS.vivek.name}: ${DEV_SATYA_CONTACTS.vivek.phone} (${DEV_SATYA_CONTACTS.vivek.role})`);
    return `Requested team contact:\n- ${picked.join("\n- ")}`;
  }

  // Score knowledge entries by keyword hits
  const scored = KNOWLEDGE_ENTRIES.map((entry) => {
    const score = entry.keywords.reduce((acc, kw) => acc + (q.includes(kw) ? 1 : 0), 0);
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.entry.content);

  // Include concise contact fallback when general / human / contact requested or no exact match
  if (
    scored.length === 0 ||
    /contact|call|number|phone|human|talk|vat|baat|નંબર|વાત|ફોન|संपर्क|नंबर/.test(q)
  ) {
    scored.push(
      `Contacts (never call them owners/founders): ${DEV_SATYA_CONTACTS.het.name} ${DEV_SATYA_CONTACTS.het.phone} (primary business inquiry); ${DEV_SATYA_CONTACTS.meet.name} ${DEV_SATYA_CONTACTS.meet.phone} (community/manpower); ${DEV_SATYA_CONTACTS.vivek.name} ${DEV_SATYA_CONTACTS.vivek.phone} (recruitment).`,
    );
  }

  return scored.join("\n");
}
