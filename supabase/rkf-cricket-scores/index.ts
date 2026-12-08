import {createClient} from "jsr:@supabase/supabase-js@2";
import {validate} from "./validate.mjs";
import {spectator} from "./public.mjs";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-desk-code","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
const reply=(out:unknown,status=200)=>Response.json(out,{status,headers:cors});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method==="GET" && new URL(req.url).searchParams.get("view")==="public"){
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
  const {data,error}=await db.from("rkf_gfg_cricket_scorebook").select("book,revision,updated_at").eq("id","dec12-2026").single();
  return error?reply({error:"unavailable"},503):reply(spectator(data));
 }
 if(req.method!=="POST")return reply({error:"post_only"},405);
 const code=req.headers.get("x-desk-code")||"",hash=Deno.env.get("GFG_SCORE_DESK_SHA256");
 if(!code||!hash||Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code))),b=>b.toString(16).padStart(2,"0")).join("")!==hash)return reply({error:"desk_required"},401);
 const raw=await req.text();if(raw.length>1500000)return reply({error:"too_large"},413);
 let p;try{p=JSON.parse(raw)}catch{return reply({error:"invalid"},400)}
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
 const tbl="rkf_gfg_cricket_scorebook",id="dec12-2026";
 if(p.action==="load"){
  const {data,error}=await db.from(tbl).select("revision,updated_at,write_id").eq("id",id).single();
  if(error)return reply({error:"unavailable"},503);
  if(p.revision===data.revision)return reply(data);
  const r=await db.from(tbl).select("revision,book,write_id,updated_at").eq("id",id).single();return r.error?reply({error:"unavailable"},503):reply(r.data);
 }
 if(p.action!=="save"||!Number.isSafeInteger(p.revision)||p.revision<0||!/^\w{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(p.write_id||""))return reply({error:"invalid"},400);
 try{validate(p.book)}catch{return reply({error:"invalid_scorebook"},422)}
 const {data,error}=await db.from(tbl).update({book:p.book,revision:p.revision+1,write_id:p.write_id,updated_at:new Date().toISOString()}).eq("id",id).eq("revision",p.revision).select("revision,updated_at,write_id").maybeSingle();
 if(error)return reply({error:"unavailable"},503);
 if(data)return reply(data);
 const r=await db.from(tbl).select("revision,write_id,updated_at").eq("id",id).single();
 if(!r.error&&r.data.write_id===p.write_id)return reply(r.data);
 return reply({error:"revision_conflict"},409);
});
