// Vision owner gate — 2026-12-25 security seal.
// Owner = header x-vision-approval-token matching env VISION_OWNER_APPROVAL_TOKEN,
// OR httpOnly signed cookie issued by /api/owner-login after the owner passcode
// (env VISION_OWNER_PASSCODE, or the owner token) is entered on /owner.
// No secret values in code/responses/logs. Fail closed when env not seated.
'use strict';
const crypto=require('crypto');
const sha=v=>crypto.createHash('sha256').update(String(v)).digest();
const keyMaterial=()=>process.env.VISION_OWNER_APPROVAL_TOKEN||process.env.VISION_OWNER_PASSCODE||'';
function eq(a,b){return !!a&&!!b&&crypto.timingSafeEqual(sha(a),sha(b));}
function cookieValue(req){
  const c=(req.headers&&req.headers.cookie)||'';
  const m=c.match(/(?:^|;\s*)vision_owner=([^;]+)/);
  return m?decodeURIComponent(m[1]):'';
}
function verifyCookie(val){
  const key=keyMaterial(); if(!key||!val)return false;
  const p=String(val).split('.');
  if(p[0]==='v1'){ // legacy passcode cookie
    if(p.length!==3)return false;
    const exp=Number(p[1]); if(!exp||Date.now()>exp)return false;
    const mac=crypto.createHmac('sha256',key).update('vision-owner:'+p[1]).digest('hex');
    return eq(mac,p[2]);
  }
  if(p[0]==='v2'){ // bound to a revocable saved session (sid); server APIs
    // re-check the session record, logout revokes it (2026-12-26).
    if(p.length!==4)return false;
    const exp=Number(p[2]); if(!exp||Date.now()>exp)return false;
    const mac=crypto.createHmac('sha256',key).update('vision-owner:'+p[1]+':'+p[2]).digest('hex');
    return eq(mac,p[3]);
  }
  return false;
}
function ownerSid(req){
  const p=cookieValue(req).split('.');
  return p[0]==='v2'&&p.length===4?p[1]:'';
}
function isOwner(req){
  const h=(req&&req.headers)||{};
  if(eq(String(h['x-vision-approval-token']||''),process.env.VISION_OWNER_APPROVAL_TOKEN||''))return true;
  return verifyCookie(cookieValue(req));
}
function issueCookie(sid){
  const exp=Date.now()+365*24*3600*1000; // stay logged in unless logged out (sliding via session)
  if(sid){
    const mac=crypto.createHmac('sha256',keyMaterial()).update('vision-owner:'+sid+':'+exp).digest('hex');
    return 'vision_owner=v2.'+sid+'.'+exp+'.'+mac+'; Path=/; Max-Age='+(365*24*3600)+'; HttpOnly; Secure; SameSite=Lax';
  }
  const mac=crypto.createHmac('sha256',keyMaterial()).update('vision-owner:'+exp).digest('hex');
  return 'vision_owner=v1.'+exp+'.'+mac+'; Path=/; Max-Age='+(365*24*3600)+'; HttpOnly; Secure; SameSite=Lax';
}
const clearCookie=()=>'vision_owner=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
function requireOwner(req,res){
  if(isOwner(req))return true;
  res.setHeader('Cache-Control','no-store');
  res.status(401).json({ok:false,executed:false,error:'owner_sign_in_required',next_step:'Vision owner sign-in at /owner. Public chat on the home page does not enter the owner system.'});
  return false;
}
module.exports={isOwner,requireOwner,issueCookie,clearCookie,ownerSid,verifyCookie,cookieValue,eq,keyMaterial};
