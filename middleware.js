// Vision owner gate (Edge) — /command, /flow, /mobile are Anthony's system,
// never public. Unauthenticated visitors go to /owner sign-in. Public pages
// (home, download, docs, privacy, terms) and the public MCP connector stay open.
export const config={matcher:['/command','/command.html','/flow','/flow.html','/mobile','/mobile/','/mobile/index.html']};
async function verify(val){
  const key=process.env.VISION_OWNER_APPROVAL_TOKEN||process.env.VISION_OWNER_PASSCODE||'';
  if(!key||!val)return false;
  const p=String(val).split('.');
  let msg,exp,mac;
  if(p[0]==='v1'&&p.length===3){exp=Number(p[1]);msg='vision-owner:'+p[1];mac=p[2];}
  else if(p[0]==='v2'&&p.length===4){exp=Number(p[2]);msg='vision-owner:'+p[1]+':'+p[2];mac=p[3];}
  else return false;
  if(!exp||Date.now()>exp)return false;
  const enc=new TextEncoder();
  const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const sig=await crypto.subtle.sign('HMAC',k,enc.encode(msg));
  const hex=[...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(hex.length!==mac.length)return false;
  let d=0; for(let i=0;i<hex.length;i++)d|=hex.charCodeAt(i)^mac.charCodeAt(i);
  return d===0;
}
export default async function middleware(req){
  const cookie=req.headers.get('cookie')||'';
  const m=cookie.match(/(?:^|;\s*)vision_owner=([^;]+)/);
  if(await verify(m?decodeURIComponent(m[1]):''))return;
  const url=new URL(req.url);
  if(/(?:^|;\s*)vision_session=/.test(cookie))return Response.redirect(new URL('/workspace',req.url),302);
  const next=url.pathname+(url.search||'');
  return Response.redirect(new URL('/owner?next='+encodeURIComponent(next),req.url),302);
}
