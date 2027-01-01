"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authenticate, requireAdmin, sessionKey } from "../../lib/admin";
import { db, publicCollections } from "../../lib/db";

const statuses = ["New", "Contacted", "Under Review", "Confirmed", "Completed", "Cancelled"] as const;
const id = z.uuid();
const string = (f: FormData, name: string) => String(f.get(name) || "").trim();
const contentStatus = z.enum(["draft", "published", "closed", "archived"]);

// Lightweight per-process login rate limiter (6 attempts / 15 min per email)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + 900_000 });
    return true;
  }
  if (entry.count >= 6) return false;
  entry.count += 1;
  return true;
}

export async function signIn(form: FormData) {
  const email = z.email().max(254).safeParse(string(form, "email").toLowerCase());
  const password = form.get("password");
  if (!email.success || typeof password !== "string" || password.length > 256) {
    redirect("/admin/login?error=login");
  }
  if (!checkLoginLimit(email.data)) {
    redirect("/admin/login?error=rate");
  }
  const ok = await authenticate(email.data, password);
  if (!ok) redirect("/admin/login?error=login");
  loginAttempts.delete(email.data);
  redirect("/admin");
}

export async function requestPasswordReset(form: FormData) {
  const email = z.email().max(254).safeParse(string(form, "email").toLowerCase());
  if (!email.success) redirect("/admin/login?error=reset");
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (base && key) {
    await fetch(`${base}/auth/v1/recover`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.data }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }).catch(() => {});
  }
  // Always show neutral success to avoid account enumeration
  redirect("/admin/login?reset=sent");
}

export async function signOut() {
  (await cookies()).delete(sessionKey);
  redirect("/admin/login");
}

export async function updateStatus(form: FormData) {
  const admin = await requireAdmin();
  const record = id.safeParse(form.get("id"));
  const status = z.enum(statuses).safeParse(form.get("status"));
  const note = string(form, "note").slice(0, 600);
  if (!record.success || !status.success) return;

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();

  if (supabaseUrl && secretKey) {
    const headers = {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    };
    const prevRes = await fetch(
      `${supabaseUrl}/rest/v1/submissions?id=eq.${encodeURIComponent(record.data)}&select=status&limit=1`,
      { headers },
    );
    const prevRows = prevRes.ok ? ((await prevRes.json()) as { status?: string }[]) : [];
    const previousStatus = prevRows[0]?.status || null;

    await fetch(`${supabaseUrl}/rest/v1/submissions?id=eq.${encodeURIComponent(record.data)}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status: status.data, updated_at: new Date().toISOString() }),
    });

    await fetch(`${supabaseUrl}/rest/v1/inquiry_status_history`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        submission_id: record.data,
        previous_status: previousStatus,
        new_status: status.data,
        note: note || `Status updated to ${status.data}`,
        changed_by: admin.email,
      }),
    });
  } else if (db) {
    await db`update submissions set status=${status.data},updated_at=now() where id=${record.data}`;
  }
  revalidatePath("/admin");
}

export async function addInquiryNote(form: FormData) {
  const admin = await requireAdmin();
  const record = id.safeParse(form.get("id"));
  const note = string(form, "note").slice(0, 1200);
  if (!record.success || !note) return;

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!supabaseUrl || !secretKey) return;

  const headers = {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
    "Content-Type": "application/json",
  };
  const prevRes = await fetch(
    `${supabaseUrl}/rest/v1/submissions?id=eq.${encodeURIComponent(record.data)}&select=status&limit=1`,
    { headers },
  );
  const prevRows = prevRes.ok ? ((await prevRes.json()) as { status?: string }[]) : [];
  const currentStatus = prevRows[0]?.status || "New";

  await fetch(`${supabaseUrl}/rest/v1/inquiry_status_history`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      submission_id: record.data,
      previous_status: currentStatus,
      new_status: currentStatus,
      note,
      changed_by: admin.email,
    }),
  });
  revalidatePath("/admin");
}

export async function saveContent(form: FormData) {
  await requireAdmin();
  const kind = z.enum(publicCollections).safeParse(form.get("kind"));
  const status = contentStatus.safeParse(form.get("status"));
  const record = string(form, "id");
  if (!db || !kind.success || !status.success) return;
  const raw = string(form, "data");
  let data: Record<string, string>;
  try {
    if (raw.length > 14000) throw Error();
    data = z.record(z.string().max(60), z.string().max(3000)).parse(JSON.parse(raw));
    if (!data.title?.trim()) throw Error();
    if (
      kind.data === "opportunities" &&
      status.data === "published" &&
      (!data.city ||
        !data.role ||
        !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(data.date) ||
        !data.category ||
        !data.time ||
        !data.duration ||
        !data.eligibility)
    ) {
      throw Error();
    }
  } catch {
    redirect("/admin?tab=" + kind.data + "&error=data");
  }
  if (record) {
    if (!id.safeParse(record).success) return;
    await db`update content set data=${db.json(data)},status=${status.data},updated_at=now() where id=${record} and kind=${kind.data}`;
  } else {
    await db`insert into content(kind,status,data) values(${kind.data},${status.data},${db.json(data)})`;
  }
  revalidatePath("/", "layout");
  redirect("/admin?tab=" + kind.data);
}

export async function assign(form: FormData) {
  await requireAdmin();
  const worker = id.safeParse(form.get("worker"));
  const enquiry = id.safeParse(form.get("enquiry"));
  if (db && worker.success && enquiry.success) {
    await db`insert into assignments(worker_id,enquiry_id)
      select w.id,e.id from submissions w, submissions e where w.id=${worker.data} and w.kind='join' and e.id=${enquiry.data} and e.kind='hire'
      on conflict(worker_id,enquiry_id) do nothing`;
  }
  revalidatePath("/admin");
}

export async function assignmentStatus(form: FormData) {
  await requireAdmin();
  const record = id.safeParse(form.get("id"));
  const status = z.enum(["Assigned", "Confirmed", "Completed", "Cancelled"]).safeParse(form.get("status"));
  if (db && record.success && status.success) {
    await db`update assignments set status=${status.data} where id=${record.data}`;
  }
  revalidatePath("/admin");
}
