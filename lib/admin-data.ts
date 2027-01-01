import "server-only";

export type HistoryEntry = {
  id: string;
  previousStatus: string | null;
  newStatus: string;
  note: string;
  changedBy: string;
  createdAt: string;
};

export type AdminRecord = {
  id: string;
  reference: string;
  kind: "hire" | "join" | "contact";
  source: string;
  status: string;
  createdAt: string;
  customerName: string;
  phone: string;
  whatsappDigits: string;
  email: string;
  company: string;
  eventType: string;
  eventName: string;
  city: string;
  venue: string;
  eventDate: string;
  endDate: string;
  reportingTime: string;
  duration: string;
  maleCount: number;
  femaleCount: number;
  anyCount: number;
  totalStaff: number;
  service: string;
  roles: string;
  uniform: string;
  skills: string;
  travel: string;
  message: string;
  availability: string;
  history: HistoryEntry[];
};

export type DashboardData = {
  ok: boolean;
  error?: string;
  records: AdminRecord[];
  stats: {
    totalInquiries: number;
    newInquiries: number;
    confirmedUpcomingEvents: number;
    pendingFutureInquiries: number;
    recruitmentApplications: number;
    aiLeads: number;
  };
  statusCounts: { label: string; count: number }[];
  sourceCounts: { label: string; count: number }[];
  eventCounts: { label: string; count: number }[];
};

function str(val: unknown): string {
  return typeof val === "string" ? val.trim() : val != null ? String(val).trim() : "";
}

function num(val: unknown): number {
  const n = Number.parseInt(str(val), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function normalizeWaDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export async function loadAdminDashboardData(): Promise<DashboardData> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();

  const empty: DashboardData = {
    ok: false,
    error: "Database credentials are not configured on the server.",
    records: [],
    stats: {
      totalInquiries: 0,
      newInquiries: 0,
      confirmedUpcomingEvents: 0,
      pendingFutureInquiries: 0,
      recruitmentApplications: 0,
      aiLeads: 0,
    },
    statusCounts: [],
    sourceCounts: [],
    eventCounts: [],
  };

  if (!supabaseUrl || !secretKey) return empty;

  const headers = {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
  };

  try {
    const [subRes, histRes] = await Promise.all([
      fetch(`${supabaseUrl}/rest/v1/submissions?select=id,reference,kind,source,status,data,created_at&order=created_at.desc&limit=500`, {
        headers,
        cache: "no-store",
      }),
      fetch(`${supabaseUrl}/rest/v1/inquiry_status_history?select=id,submission_id,previous_status,new_status,note,changed_by,created_at&order=created_at.desc&limit=1000`, {
        headers,
        cache: "no-store",
      }),
    ]);

    if (!subRes.ok) {
      return { ...empty, error: `Could not load submissions (HTTP ${subRes.status}).` };
    }

    const rawRows = (await subRes.json()) as {
      id: string;
      reference: string;
      kind: "hire" | "join" | "contact";
      source?: string;
      status: string;
      data?: Record<string, unknown>;
      created_at: string;
    }[];

    const rawHist = histRes.ok
      ? ((await histRes.json()) as {
          id: string;
          submission_id: string;
          previous_status: string | null;
          new_status: string;
          note: string | null;
          changed_by: string;
          created_at: string;
        }[])
      : [];

    const histBySub = new Map<string, HistoryEntry[]>();
    for (const h of rawHist) {
      const list = histBySub.get(h.submission_id) || [];
      list.push({
        id: h.id,
        previousStatus: h.previous_status,
        newStatus: h.new_status,
        note: h.note || "",
        changedBy: h.changed_by || "system",
        createdAt: h.created_at,
      });
      histBySub.set(h.submission_id, list);
    }

    const records: AdminRecord[] = rawRows.map((row) => {
      const d = row.data && typeof row.data === "object" ? row.data : {};
      const phone = str(d.mobile);
      const waRaw = str(d.whatsapp) || phone;
      const maleCount = num(d.male);
      const femaleCount = num(d.female);
      const anyCount = num(d.any);
      return {
        id: row.id,
        reference: str(row.reference),
        kind: row.kind,
        source: str(row.source) || row.kind,
        status: str(row.status) || "New",
        createdAt: row.created_at,
        customerName: str(d.name) || "Unnamed",
        phone,
        whatsappDigits: normalizeWaDigits(waRaw),
        email: str(d.email),
        company: str(d.company),
        eventType: str(d.event) || (row.kind === "contact" ? str(d.audience) : row.kind === "join" ? "Recruitment" : "Event"),
        eventName: str(d.eventName),
        city: str(d.city) || str(d.locations),
        venue: str(d.venue),
        eventDate: str(d.start) || str(d.date),
        endDate: str(d.end),
        reportingTime: str(d.time),
        duration: str(d.duration),
        maleCount,
        femaleCount,
        anyCount,
        totalStaff: maleCount + femaleCount + anyCount,
        service: str(d.service),
        roles: str(d.roles),
        uniform: str(d.uniform),
        skills: str(d.skills),
        travel: str(d.travel),
        message: str(d.message) || str(d.details) || str(d.intro),
        availability: str(d.availability),
        history: histBySub.get(row.id) || [],
      };
    });

    const today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const inquiries = records.filter((r) => r.kind === "hire" || r.kind === "contact");
    const statusMap = new Map<string, number>();
    const sourceMap = new Map<string, number>();
    const eventMap = new Map<string, number>();

    for (const r of records) {
      statusMap.set(r.status, (statusMap.get(r.status) || 0) + 1);
      sourceMap.set(r.source, (sourceMap.get(r.source) || 0) + 1);
      if (r.kind === "hire" && r.eventType) {
        eventMap.set(r.eventType, (eventMap.get(r.eventType) || 0) + 1);
      }
    }

    const toSorted = (m: Map<string, number>) =>
      [...m.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);

    return {
      ok: true,
      records,
      stats: {
        totalInquiries: inquiries.length,
        newInquiries: records.filter((r) => r.status === "New").length,
        confirmedUpcomingEvents: records.filter(
          (r) => r.kind === "hire" && r.status === "Confirmed" && (!r.eventDate || r.eventDate >= today),
        ).length,
        pendingFutureInquiries: records.filter(
          (r) =>
            r.kind === "hire" &&
            r.eventDate >= today &&
            r.status !== "Confirmed" &&
            r.status !== "Completed" &&
            r.status !== "Cancelled",
        ).length,
        recruitmentApplications: records.filter((r) => r.kind === "join").length,
        aiLeads: records.filter((r) => r.source === "ai_concierge").length,
      },
      statusCounts: toSorted(statusMap),
      sourceCounts: toSorted(sourceMap),
      eventCounts: toSorted(eventMap).slice(0, 6),
    };
  } catch (err) {
    console.error("[admin-data] Supabase fetch error:", err instanceof Error ? err.message : err);
    return { ...empty, error: "Could not reach Supabase database." };
  }
}
