import postgres from "postgres";
export const db = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL,{max:5,connect_timeout:8, idle_timeout:20,prepare:process.env.DATABASE_POOL_MODE!=="transaction"}) : null;
export const publicCollections = ["opportunities","services","gallery","testimonials","settings"] as const;
export async function published(kind:typeof publicCollections[number]) {
  if(!db) return [];
  return db`select id, data from content where kind = ${kind} and status = 'published' order by created_at desc limit 200`;
}
