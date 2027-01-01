import {cookies} from "next/headers";
import {redirect} from "next/navigation";
export const sessionKey = "dev_satya_session";
const base = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
export const configured = Boolean(base && key && process.env.ADMIN_USER_IDS);
const allowed = () => (process.env.ADMIN_USER_IDS || "").split(",").map(id=>id.trim()).filter(Boolean);

export async function getAdmin() {
  const token = (await cookies()).get(sessionKey)?.value;
  if(!configured || !token) return null;
  try {
    const res=await fetch(base+"/auth/v1/user",{headers:{apikey:key!,Authorization:"Bearer "+token},cache:"no-store",signal:AbortSignal.timeout(8000)});
    if(!res.ok) return null;
    const user = await res.json();
    return allowed().includes(user.id) ? {id:user.id as string,email:user.email as string} : null;
  } catch {return null;}
}
export async function requireAdmin() {
  const user = await getAdmin();
  if(!user) redirect("/admin");
  return user;
}
export async function authenticate(email:string,password:string) {
  if(!configured) return false;
  try {
    const res=await fetch(base+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:key!,"Content-Type":"application/json"},body:JSON.stringify({email,password}),cache:"no-store",signal:AbortSignal.timeout(8000)});
    if(!res.ok) return false;
    const data=await res.json();
    if(!allowed().includes(data.user?.id) || typeof data.access_token!=="string") return false;
    (await cookies()).set(sessionKey,data.access_token,{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production" && !process.env.SITE_URL?.startsWith("http://localhost"),path:"/",maxAge:Math.min(Number(data.expires_in)||3600,3600)});
    return true;
  } catch{return false;}
}
