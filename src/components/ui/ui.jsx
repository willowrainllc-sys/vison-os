import React from 'react';
import {motion} from 'framer-motion';
// Vision glass primitives — Button3D spec: layered shadows, specular
// glint sweep, press physics. Variants: primary / neon / buy / danger
// (+ teal / gold / ghost). Legacy names map onto the spec.
export const cn=(...a)=>a.filter(Boolean).join(' ');
const BTN={primary:'btn-primary',neon:'btn-neon',buy:'btn-buy',danger:'btn-danger',
  teal:'btn-teal',gold:'btn-gold',ghost:'btn-ghost',
  default:'btn-teal',violet:'btn-primary',sell:'btn-danger'};
export function Button3D({variant='primary',className='',children,...p}){
  return <motion.button whileHover={{y:-2}} whileTap={{y:2,scale:.975}}
    transition={{type:'spring',stiffness:560,damping:20}}
    className={cn('btn3d px-4 py-2.5 text-xs',BTN[variant]||BTN.primary,className)} {...p}>
    <span>{children}</span></motion.button>;
}
export const Button=Button3D;
export function Button3DLink({variant='primary',className='',children,...p}){
  return <motion.a whileHover={{y:-2}} whileTap={{y:2,scale:.975}}
    transition={{type:'spring',stiffness:560,damping:20}}
    className={cn('btn3d inline-flex items-center justify-center px-4 py-2.5 text-xs no-underline',BTN[variant]||BTN.primary,className)} {...p}>
    <span>{children}</span></motion.a>;
}
export function Card({className='',children,...p}){
  return <motion.div initial={{opacity:0,y:14}} animate={{opacity:1,y:0}}
    transition={{type:'spring',stiffness:300,damping:26}}
    className={cn('glass panel-lift rounded-3xl p-4 overflow-hidden',className)} {...p}>{children}</motion.div>;
}
export function Input({className='',...p}){
  return <input className={cn('input3d w-full px-3.5 py-2.5 text-sm',className)} {...p}/>;
}
export function Badge({className='',children}){
  return <span className={cn('text-[10px] font-black tracking-wide px-2.5 py-1 rounded-full bg-[#14e0c8]/15 text-[#14e0c8] border border-[#14e0c8]/35 shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_4px_12px_rgba(0,0,0,.4)]',className)}>{children}</span>;
}
export function Switch({on,onClick,label}){
  return <button aria-label={label} onClick={onClick}
    className={`relative w-16 h-8 rounded-full cursor-pointer transition-all border ${on
      ?'bg-gradient-to-b from-[#5ff2dc] to-[#0a8f80] border-white/40 shadow-[0_4px_0_#065f55,0_0_20px_rgba(20,224,200,.55),inset_0_1px_0_rgba(255,255,255,.8)]'
      :'bg-gradient-to-b from-[#3a3f4d] to-[#171a21] border-white/15 shadow-[0_4px_0_rgba(0,0,0,.6),inset_0_2px_8px_rgba(0,0,0,.8)]'}`}>
    <motion.span layout transition={{type:'spring',stiffness:620,damping:26}}
      className={`absolute top-[3px] w-[26px] h-[26px] rounded-full shadow-[0_3px_8px_rgba(0,0,0,.6),inset_0_1px_0_rgba(255,255,255,.9)] bg-gradient-to-b from-white to-zinc-300 ${on?'right-[3px]':'left-[3px]'}`}/>
    <span className={`absolute inset-y-0 flex items-center text-[9px] font-black ${on?'left-2.5 text-black':'right-2 text-zinc-400'}`}>{on?'ON':'OFF'}</span>
  </button>;
}
// Agent avatar medallion — generated CSS/SVG: gradient ring, initials core,
// live dot. Deterministic palette per agent name.
const PALETTES=[['#8b3dff','#22d3ee'],['#ff2ea6','#ffb020'],['#14e0c8','#d8ff3d'],['#22d3ee','#8b3dff'],
  ['#ffb020','#ff2e63'],['#d8ff3d','#14e0c8'],['#ff2ea6','#8b3dff'],['#14e0c8','#22d3ee']];
export function agentPalette(name){let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))>>>0;return PALETTES[h%PALETTES.length]}
export function initials(name){const w=name.split(/\s+/).filter(Boolean);
  return (w.length>1?w[0][0]+w[1][0]:name.slice(0,2)).toUpperCase()}
export function AvatarMedallion({name,size=64,dot=true}){
  const[a,b]=agentPalette(name);const ring=Math.max(3,Math.round(size*.07));
  return <span className="medallion" style={{width:size,height:size,padding:ring,
      background:`conic-gradient(from 210deg,${a},${b},#f7f8f2,${a})`}} aria-label={name}>
    <span className="medallion-core" style={{width:'100%',height:'100%',fontSize:Math.round(size*.32)}}>{initials(name)}</span>
    {dot&&<span className="medallion-dot"/>}</span>;
}
