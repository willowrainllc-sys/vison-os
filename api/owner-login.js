// POST /api/owner-login {passcode} — owner only. Sets signed httpOnly cookie.
// Passcode = env VISION_OWNER_PASSCODE (Anthony seats it in Vercel env / Secure
// Vault flow, never chat) or env VISION_OWNER_APPROVAL_TOKEN for team CLI use.
// Rate-limited per IP (+ global ceiling); generic failure; nothing echoed.
// Success also issues a revocable saved session (vision_session) bound to the
// owner cookie (v2) when the session secret is seated, so /api/auth/me and
// logout work for passcode sign-in exactly like Google/GitHub/phone.
// Cross-site posts are refused (Origin must be this site when sent).
'use strict';
const {issueCookie,eq,keyMaterial}=require('./_lib/owner');
const sessions=require('./_lib/sessions');
const userAuth=require('./_lib/user-auth'); // /api/auth/* rewrites here (Hobby 12-function limit)
const g=globalThis; if(!g.__visionLogin)g.__visionLogin={byIp:new Map(),all:[]};
function originOk(req){
  const h=(req&&req.headers)||{};
  if(h['x-vision-auth']==='1')return true; // custom header: not settable cross-site by a form
  const origin=h.origin;
  if(!origin)return true; // non-browser clients (team CLI) send no Origin
  try{const u=new URL(origin);
    return u.host===String(h.host||'')||origin==='https://vision.anthonyasi.com';}
  catch(_){return false;}
}
const clientIp=req=>String(((req.headers&&req.headers['x-forwarded-for'])||'')).split(',')[0].trim()||'unknown';
module.exports=async(req,res)=>{
  // User login (Google/GitHub/phone) rides this function via rewrites so the
  // deployment stays within the Hobby 12-function limit. Owner passcode flow
  // below is unchanged in contract; user sessions never grant owner access.
  try{const u=new URL(req.url||'/','https://vision.anthonyasi.com');
    const a=u.searchParams.get('action')||'';
    if(a.startsWith('auth-')){u.searchParams.set('action',a.slice(5));req.url=u.pathname+'?'+u.searchParams.toString();return userAuth(req,res);}
  }catch(_){}
  res.setHeader('Cache-Control','no-store');
  if(req.method==='GET')return res.status(200).json({ok:true,owner_login:'POST passcode from /owner',passcode_env_seated:!!process.env.VISION_OWNER_PASSCODE,owner_key_env_seated:!!process.env.VISION_OWNER_APPROVAL_TOKEN,session_secret_seated:!!process.env.VISION_USER_SESSION_SECRET,session_store:sessions.storeKind(),session_durable:sessions.durable()});
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'method_not_allowed'});
  if(!originOk(req))return res.status(403).json({ok:false,error:'cross_site_post_refused'});
  const now=Date.now(),ip=clientIp(req),L=g.__visionLogin;
  L.all=L.all.filter(t=>now-t<600000);
  const mine=(L.byIp.get(ip)||[]).filter(t=>now-t<600000);
  // Per-IP cap stops guessing without letting one attacker lock Anthony out
  // globally; the global ceiling is only a flood brake.
  if(mine.length>=10||L.all.length>=120)return res.status(429).json({ok:false,error:'too_many_attempts_retry_later',hint:'Too many passcode attempts — wait a few minutes, then try again.'});
  let b=req.body; if(typeof b==='string'){try{b=JSON.parse(b)}catch{b={}}} b=b||{};
  const supplied=String(b.passcode||'');
  const ok=keyMaterial()&&(eq(supplied,process.env.VISION_OWNER_PASSCODE||'')||eq(supplied,process.env.VISION_OWNER_APPROVAL_TOKEN||''));
  if(!ok){mine.push(now);L.byIp.set(ip,mine);L.all.push(now);
    if(L.byIp.size>5000)L.byIp.clear();
    await new Promise(r=>setTimeout(r,600));
    return res.status(401).json({ok:false,error:'invalid_passcode',hint:process.env.VISION_OWNER_PASSCODE?'Check the owner passcode.':'Owner passcode env not seated yet — seat VISION_OWNER_PASSCODE in Vercel env (never in chat), then sign in.'});}
  L.byIp.delete(ip); // success clears this IP's failure count
  const cookies=[];
  let session=null;
  if(process.env.VISION_USER_SESSION_SECRET){
    try{
      const record=await sessions.createSession({
        user:{sub:'owner:passcode',provider:'owner-passcode',email:null,name:'Anthony (owner)'},
        role:'owner',
        deviceRaw:(req.headers&&req.headers.cookie||'').match(/vision_device=([^;]+)/)?.[1]||'',
        userAgent:(req.headers&&req.headers['user-agent'])||''});
      cookies.push(sessions.cookieHeader(record),issueCookie(record.sid));
      session={durable:sessions.durable(),store:sessions.storeKind(),revocable:true};
    }catch(_){cookies.length=0;session=null;}
  }
  if(!cookies.length)cookies.push(issueCookie()); // legacy v1 fallback, still owner-only
  res.setHeader('Set-Cookie',cookies);
  return res.status(200).json({ok:true,owner:true,next:'/command',session});
};
module.exports._test={originOk,clientIp};
