// POST /api/owner-login {passcode} — owner only. Sets signed httpOnly cookie.
// Passcode = env VISION_OWNER_PASSCODE (Anthony seats it in Vercel env / Secure
// Vault flow, never chat) or env VISION_OWNER_APPROVAL_TOKEN for team CLI use.
// Rate-limited per instance; generic failure; nothing echoed.
'use strict';
const {issueCookie,eq,keyMaterial}=require('./_lib/owner');
const userAuth=require('./_lib/user-auth'); // /api/auth/* rewrites here (Hobby 12-function limit)
const g=globalThis; if(!g.__visionLogin)g.__visionLogin=[];
module.exports=async(req,res)=>{
  // User login (Google/GitHub/phone) rides this function via rewrites so the
  // deployment stays within the Hobby 12-function limit. Owner passcode flow
  // below is unchanged; user sessions never grant owner access.
  try{const u=new URL(req.url||'/','https://vision.anthonyasi.com');
    const a=u.searchParams.get('action')||'';
    if(a.startsWith('auth-')){u.searchParams.set('action',a.slice(5));req.url=u.pathname+'?'+u.searchParams.toString();return userAuth(req,res);}
  }catch(_){}
  res.setHeader('Cache-Control','no-store');
  if(req.method==='GET')return res.status(200).json({ok:true,owner_login:'POST passcode from /owner',passcode_env_seated:!!process.env.VISION_OWNER_PASSCODE,owner_key_env_seated:!!process.env.VISION_OWNER_APPROVAL_TOKEN});
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'method_not_allowed'});
  const now=Date.now(); g.__visionLogin=g.__visionLogin.filter(t=>now-t<600000);
  if(g.__visionLogin.length>=10)return res.status(429).json({ok:false,error:'too_many_attempts_retry_later'});
  let b=req.body; if(typeof b==='string'){try{b=JSON.parse(b)}catch{b={}}} b=b||{};
  const supplied=String(b.passcode||'');
  const ok=keyMaterial()&&(eq(supplied,process.env.VISION_OWNER_PASSCODE||'')||eq(supplied,process.env.VISION_OWNER_APPROVAL_TOKEN||''));
  if(!ok){g.__visionLogin.push(now);await new Promise(r=>setTimeout(r,600));
    return res.status(401).json({ok:false,error:'invalid_passcode',hint:process.env.VISION_OWNER_PASSCODE?'Check the owner passcode.':'Owner passcode env not seated yet — seat VISION_OWNER_PASSCODE in Vercel env (never in chat), then sign in.'});}
  res.setHeader('Set-Cookie',issueCookie());
  return res.status(200).json({ok:true,owner:true});
};
