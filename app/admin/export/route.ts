import {getAdmin} from "../../../lib/admin";
import {db} from "../../../lib/db";
function cell(value:unknown){
  let string=String(value??"");
  if(/^[\s\u0000-\u001f]*[=+\-@]|^[\t\r\n]/.test(string)) string="'"+string;
  return '"'+string.replaceAll('"','""')+'"';
}
export async function GET(req:Request){
  if(!await getAdmin()) return new Response("Unauthorized",{status:401});
  if(!db) return new Response("Database unavailable",{status:503});
  const kind=new URL(req.url).searchParams.get("kind")||"";
  if(!["hire","join","contact"].includes(kind)) return new Response("Invalid export type",{status:400});
  const rows=await db`select reference,status,data,opportunity_id,created_at from submissions where kind=${kind} order by created_at desc`;
  const fields=[...new Set(rows.flatMap(row=>Object.keys(row.data)))];
  const csv=[["Reference","Status","Opportunity ID","Created at",...fields],...rows.map(row=>[row.reference,row.status,row.opportunity_id,row.created_at.toISOString(),...fields.map(field=>row.data[field])])].map(row=>row.map(cell).join(",")).join("\r\n");
  return new Response(csv,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="dev-satya-'+kind+'.csv"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
