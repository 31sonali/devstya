"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { DashboardData, AdminRecord } from "../lib/admin-data";
import { addInquiryNote, signOut, updateStatus } from "../app/admin/actions";

type ViewId = "overview" | "inquiries" | "recruitment" | "ai";

const STATUSES = ["New", "Contacted", "Under Review", "Confirmed", "Completed", "Cancelled"] as const;

const NAV_ITEMS: { id: ViewId | string; label: string; icon: typeof LayoutDashboard; ready: boolean }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, ready: true },
  { id: "inquiries", label: "Customer Inquiries", icon: Inbox, ready: true },
  { id: "events", label: "Events & Assignments", icon: CalendarDays, ready: false },
  { id: "recruitment", label: "Recruitment Applications", icon: Users, ready: true },
  { id: "staff", label: "Staff Management", icon: Briefcase, ready: false },
  { id: "ai", label: "AI-Generated Leads", icon: Sparkles, ready: true },
  { id: "gallery", label: "Gallery Management", icon: ImageIcon, ready: false },
  { id: "reports", label: "Reports", icon: BarChart3, ready: false },
  { id: "settings", label: "Settings", icon: Settings, ready: false },
];

const SOURCE_LABELS: Record<string, string> = {
  configurator: "Staffing Configurator",
  ai_concierge: "AI Concierge",
  contact: "Contact Form",
  join: "Join Form",
  website: "Website",
};

function formatDate(iso: string) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function AdminDashboard({
  adminEmail,
  data,
}: {
  adminEmail: string;
  data: DashboardData;
}) {
  const [view, setView] = useState<ViewId>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [range, setRange] = useState<"14" | "30" | "all">("14");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "eventDate">("newest");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<string>("");

  const PAGE_SIZE = 10;

  const cities = useMemo(
    () => [...new Set(data.records.map((r) => r.city).filter(Boolean))].sort(),
    [data.records],
  );

  const selectedRecord: AdminRecord | null = useMemo(
    () => data.records.find((r) => r.id === selectedId) || null,
    [data.records, selectedId],
  );

  const filteredRecords = useMemo(() => {
    let list = data.records;
    if (view === "inquiries") list = list.filter((r) => r.kind === "hire" || r.kind === "contact");
    else if (view === "recruitment") list = list.filter((r) => r.kind === "join");
    else if (view === "ai") list = list.filter((r) => r.source === "ai_concierge");

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((r) =>
        [r.customerName, r.phone, r.reference, r.eventName, r.city, r.venue, r.eventType]
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    }
    if (statusFilter) list = list.filter((r) => r.status === statusFilter);
    if (cityFilter) list = list.filter((r) => r.city === cityFilter);
    if (sourceFilter) list = list.filter((r) => r.source === sourceFilter);

    const sorted = [...list];
    if (sortBy === "oldest") sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    else if (sortBy === "eventDate")
      sorted.sort((a, b) => (a.eventDate || "9999").localeCompare(b.eventDate || "9999"));
    else sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return sorted;
  }, [data.records, view, search, statusFilter, cityFilter, sourceFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRecords =
    view === "overview"
      ? filteredRecords.slice(0, 6)
      : filteredRecords.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activityBars = useMemo(() => {
    const days = range === "all" ? 30 : Number(range);
    const map = new Map<string, number>();
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      map.set(d.toISOString().slice(0, 10), 0);
    }
    for (const r of data.records) {
      const k = (r.createdAt || "").slice(0, 10);
      if (map.has(k)) map.set(k, (map.get(k) || 0) + 1);
      else if (range === "all") map.set(k, (map.get(k) || 0) + 1);
    }
    const entries = [...map.entries()].map(([date, count]) => ({ date, count }));
    return { entries, max: Math.max(1, ...entries.map((e) => e.count)) };
  }, [data.records, range]);

  const maxStatus = Math.max(1, ...data.statusCounts.map((s) => s.count));
  const maxSource = Math.max(1, ...data.sourceCounts.map((s) => s.count));
  const maxEvent = Math.max(1, ...data.eventCounts.map((s) => s.count));

  const openDetail = (r: AdminRecord) => {
    setSelectedId(r.id);
    setPendingStatus(r.status);
  };

  return (
    <div className="ds-adm-shell isolated">
      {/* Sidebar */}
      <aside className={"ds-adm-side isolated" + (mobileNav ? " is-open" : "")}>
        <div className="ds-adm-brand">
          <img src="/monogram.webp" alt="" />
          <div>
            <strong>DEV SATYA</strong>
            <span>Admin Console</span>
          </div>
          <button
            type="button"
            className="ds-adm-mobile-close"
            aria-label="Close navigation"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="ds-adm-nav" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.ready && view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!item.ready}
                className={"ds-adm-nav-btn" + (active ? " is-active" : "")}
                onClick={() => {
                  if (item.ready) {
                    setView(item.id as ViewId);
                    setPage(1);
                    setMobileNav(false);
                  }
                }}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {!item.ready && <em>Soon</em>}
              </button>
            );
          })}
        </nav>

        <div className="ds-adm-side-foot">
          <Link href="/" className="ds-adm-ext-link">
            ← Public Website
          </Link>
          <form action={signOut}>
            <button type="submit" className="ds-adm-logout">
              <LogOut size={15} /> Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="ds-adm-main">
        <header className="ds-adm-topbar isolated">
          <div className="ds-adm-topbar-left">
            <button
              type="button"
              className="ds-adm-menu-btn"
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <h1>
                {view === "overview"
                  ? "Business Overview"
                  : view === "inquiries"
                    ? "Customer Inquiries"
                    : view === "recruitment"
                      ? "Recruitment Applications"
                      : "AI-Generated Leads"}
              </h1>
              <p>{adminEmail}</p>
            </div>
          </div>

          <div className="ds-adm-top-right">
            <span className="ds-adm-live-pill">
              <CheckCircle2 size={14} /> Connected
            </span>
            <form action={signOut}>
              <button type="submit" className="ds-adm-top-logout">
                <LogOut size={14} /> Logout
              </button>
            </form>
          </div>
        </header>

        {!data.ok && (
          <div className="ds-cfg-error" role="alert">
            {data.error || "Unable to load live database records."}
          </div>
        )}

        {view === "overview" && (
          <>
            <section className="ds-adm-kpis" aria-label="Live business statistics">
              {[
                { label: "Total Inquiries", value: data.stats.totalInquiries, icon: Inbox },
                { label: "New Inquiries", value: data.stats.newInquiries, icon: ClipboardList },
                { label: "Confirmed Upcoming", value: data.stats.confirmedUpcomingEvents, icon: CheckCircle2 },
                { label: "Pending Future", value: data.stats.pendingFutureInquiries, icon: Clock },
                { label: "Recruitment", value: data.stats.recruitmentApplications, icon: Users },
                { label: "AI-Generated Leads", value: data.stats.aiLeads, icon: Sparkles },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="ds-adm-kpi">
                    <div className="ds-adm-kpi-top">
                      <span>{stat.label}</span>
                      <Icon size={16} />
                    </div>
                    <strong>{stat.value}</strong>
                  </div>
                );
              })}
            </section>

            <section className="ds-adm-charts">
              <div className="ds-adm-panel wide">
                <div className="ds-adm-panel-head">
                  <h2>Inquiry Activity Over Time</h2>
                  <div className="ds-adm-range" role="group" aria-label="Date range">
                    {(["14", "30", "all"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        className={range === r ? "is-active" : ""}
                        onClick={() => setRange(r)}
                      >
                        {r === "all" ? "All" : `${r}d`}
                      </button>
                    ))}
                  </div>
                </div>
                <svg className="ds-adm-bar-svg" viewBox="0 0 600 160" role="img" aria-label="Inquiry activity bar chart">
                  {activityBars.entries.map((entry, idx) => {
                    const count = activityBars.entries.length;
                    const slot = 600 / Math.max(1, count);
                    const barW = Math.max(4, slot * 0.62);
                    const h = (entry.count / activityBars.max) * 124;
                    return (
                      <g key={entry.date}>
                        <title>{`${entry.date}: ${entry.count}`}</title>
                        <rect
                          x={idx * slot + (slot - barW) / 2}
                          y={140 - h}
                          width={barW}
                          height={Math.max(2, h)}
                          rx="3"
                          fill={entry.count > 0 ? "#D4AF37" : "rgba(65, 105, 225, 0.25)"}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="ds-adm-panel">
                <h2>Status Distribution</h2>
                {data.statusCounts.length === 0 ? (
                  <p className="ds-adm-empty">No records yet.</p>
                ) : (
                  <ul className="ds-adm-bars">
                    {data.statusCounts.map((s) => (
                      <li key={s.label}>
                        <div><span>{s.label}</span><strong>{s.count}</strong></div>
                        <div className="ds-adm-track"><span style={{ width: `${(s.count / maxStatus) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="ds-adm-panel">
                <h2>Submission Sources</h2>
                {data.sourceCounts.length === 0 ? (
                  <p className="ds-adm-empty">No records yet.</p>
                ) : (
                  <ul className="ds-adm-bars">
                    {data.sourceCounts.map((s) => (
                      <li key={s.label}>
                        <div><span>{SOURCE_LABELS[s.label] || s.label}</span><strong>{s.count}</strong></div>
                        <div className="ds-adm-track royal"><span style={{ width: `${(s.count / maxSource) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="ds-adm-panel">
                <h2>Event Categories</h2>
                {data.eventCounts.length === 0 ? (
                  <p className="ds-adm-empty">No event enquiries yet.</p>
                ) : (
                  <ul className="ds-adm-bars">
                    {data.eventCounts.map((s) => (
                      <li key={s.label}>
                        <div><span>{s.label}</span><strong>{s.count}</strong></div>
                        <div className="ds-adm-track"><span style={{ width: `${(s.count / maxEvent) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}

        {/* Search & Filters on Inquiries / Recruitment / AI views */}
        {view !== "overview" && (
          <section className="ds-adm-filters" aria-label="Search and filter inquiries">
            <div className="ds-adm-search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search name, phone, reference, event or city..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={cityFilter} onChange={(e) => { setCityFilter(e.target.value); setPage(1); }}>
              <option value="">All Cities</option>
              {cities.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}>
              <option value="">All Sources</option>
              {Object.entries(SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="eventDate">Event Date</option>
            </select>
          </section>
        )}

        {/* Records List */}
        <section className="ds-adm-list-sec">
          <div className="ds-adm-panel-head">
            <h2>
              {view === "overview"
                ? "Recent Submissions"
                : `${filteredRecords.length} Matching Record${filteredRecords.length === 1 ? "" : "s"}`}
            </h2>
            {view === "overview" && (
              <button type="button" className="ds-admin-text-btn" onClick={() => setView("inquiries")}>
                Manage All Inquiries →
              </button>
            )}
          </div>

          {pageRecords.length === 0 ? (
            <div className="ds-adm-empty-card">
              <p>No records match the current filters.</p>
            </div>
          ) : (
            <div className="ds-adm-records">
              {pageRecords.map((r) => (
                <article key={r.id} className="ds-adm-record is-clickable" onClick={() => openDetail(r)}>
                  <div className="ds-adm-record-top">
                    <div>
                      <span className="ds-adm-ref">{r.reference}</span>
                      <h3>{r.customerName}</h3>
                      <p className="ds-adm-sub">
                        {SOURCE_LABELS[r.source] || r.source} · {formatDate(r.createdAt)}
                      </p>
                    </div>
                    <span className={`ds-adm-badge status-${r.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {r.status}
                    </span>
                  </div>

                  <dl className="ds-adm-details">
                    <div>
                      <dt>Event / Purpose</dt>
                      <dd>{r.eventName ? `${r.eventType} — ${r.eventName}` : r.eventType}</dd>
                    </div>
                    <div>
                      <dt>Location</dt>
                      <dd>{[r.city, r.venue].filter(Boolean).join(" · ") || "—"}</dd>
                    </div>
                    <div>
                      <dt>{r.kind === "join" ? "Availability" : "Event Date"}</dt>
                      <dd>{r.kind === "join" ? r.availability || "—" : r.eventDate || "—"}</dd>
                    </div>
                    <div>
                      <dt>{r.kind === "join" ? "Preferred Roles" : "Required Manpower"}</dt>
                      <dd>{r.kind === "join" ? r.roles || "—" : r.totalStaff > 0 ? `${r.totalStaff} staff` : "—"}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}

          {view !== "overview" && totalPages > 1 && (
            <div className="ds-adm-pager">
              <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span>Page {safePage} of {totalPages}</span>
              <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Dedicated Inquiry Detail Side Drawer */}
      {selectedRecord && (
        <div className="ds-adm-drawer-backdrop" onClick={() => setSelectedId(null)} role="dialog" aria-modal="true">
          <div className="ds-adm-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ds-adm-drawer-head">
              <div>
                <span className="ds-adm-ref">{selectedRecord.reference}</span>
                <h2>{selectedRecord.customerName}</h2>
              </div>
              <button type="button" aria-label="Close detail panel" onClick={() => setSelectedId(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="ds-adm-actions">
              {selectedRecord.phone && (
                <a href={`tel:${selectedRecord.phone.replace(/\s+/g, "")}`} className="ds-adm-act-btn">
                  <Phone size={14} /> Call
                </a>
              )}
              {selectedRecord.whatsappDigits && (
                <a
                  href={`https://wa.me/${selectedRecord.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-adm-act-btn wa"
                >
                  <MessageCircle size={14} /> WhatsApp
                </a>
              )}
              {selectedRecord.email && (
                <a href={`mailto:${selectedRecord.email}`} className="ds-adm-act-btn">
                  <Mail size={14} /> Email
                </a>
              )}
            </div>

            <dl className="ds-adm-drawer-grid">
              <div><dt>Phone</dt><dd>{selectedRecord.phone || "—"}</dd></div>
              <div><dt>Email</dt><dd>{selectedRecord.email || "—"}</dd></div>
              <div><dt>Organization</dt><dd>{selectedRecord.company || "—"}</dd></div>
              <div><dt>Source</dt><dd>{SOURCE_LABELS[selectedRecord.source] || selectedRecord.source}</dd></div>
              <div><dt>Event Type</dt><dd>{selectedRecord.eventType || "—"}</dd></div>
              <div><dt>Event Name</dt><dd>{selectedRecord.eventName || "—"}</dd></div>
              <div><dt>City</dt><dd>{selectedRecord.city || "—"}</dd></div>
              <div><dt>Venue</dt><dd>{selectedRecord.venue || "—"}</dd></div>
              <div><dt>Date</dt><dd>{selectedRecord.eventDate || "—"}{selectedRecord.endDate && selectedRecord.endDate !== selectedRecord.eventDate ? ` to ${selectedRecord.endDate}` : ""}</dd></div>
              <div><dt>Reporting / Shift</dt><dd>{[selectedRecord.reportingTime, selectedRecord.duration].filter(Boolean).join(" · ") || "—"}</dd></div>
              <div><dt>Staff Breakdown</dt><dd>{selectedRecord.totalStaff > 0 ? `${selectedRecord.totalStaff} total (M: ${selectedRecord.maleCount}, F: ${selectedRecord.femaleCount}, Open: ${selectedRecord.anyCount})` : selectedRecord.roles || "—"}</dd></div>
              <div><dt>Service</dt><dd>{selectedRecord.service || "—"}</dd></div>
              {selectedRecord.uniform && <div className="wide"><dt>Dress Code</dt><dd>{selectedRecord.uniform}</dd></div>}
              {selectedRecord.travel && <div className="wide"><dt>Food / Transport / Stay</dt><dd>{selectedRecord.travel}</dd></div>}
              {selectedRecord.skills && <div className="wide"><dt>Skills / Breakdown</dt><dd>{selectedRecord.skills}</dd></div>}
              {selectedRecord.message && <div className="wide"><dt>Customer Notes / Message</dt><dd>{selectedRecord.message}</dd></div>}
            </dl>

            {/* Status Update Workflow */}
            <form
              action={updateStatus}
              className="ds-adm-drawer-form"
              onSubmit={(e) => {
                if (pendingStatus === "Cancelled" && !window.confirm("Are you sure you want to mark this inquiry as Cancelled?")) {
                  e.preventDefault();
                }
              }}
            >
              <input type="hidden" name="id" value={selectedRecord.id} />
              <label>
                Update Status
                <select
                  name="status"
                  value={pendingStatus}
                  onChange={(e) => setPendingStatus(e.target.value)}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label>
                Optional Note
                <input name="note" type="text" placeholder="Reason or follow-up note..." />
              </label>
              <button type="submit" className="button ds-btn-gold">Save Status</button>
            </form>

            {/* Private Internal Note Form */}
            <form action={addInquiryNote} className="ds-adm-drawer-form">
              <input type="hidden" name="id" value={selectedRecord.id} />
              <label>
                Add Private Internal Note
                <textarea name="note" rows={2} placeholder="Quotation details, call notes, follow-up date..." required />
              </label>
              <button type="submit" className="ds-adm-act-btn">Save Internal Note</button>
            </form>

            {/* Chronological Status & Notes History */}
            <div className="ds-adm-history">
              <h3>Status &amp; Notes History</h3>
              {selectedRecord.history.length === 0 ? (
                <p className="ds-adm-empty">No history entries yet.</p>
              ) : (
                <ul>
                  {selectedRecord.history.map((h) => (
                    <li key={h.id}>
                      <strong>{h.previousStatus && h.previousStatus !== h.newStatus ? `${h.previousStatus} → ${h.newStatus}` : h.newStatus}</strong>
                      <span>{h.changedBy} · {formatDate(h.createdAt)}</span>
                      {h.note && <p>{h.note}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
