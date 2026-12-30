import React from 'react';
import {motion} from 'framer-motion';
// shadcn/ui-style primitives, Vision glass theme
export const cn=(...a)=>a.filter(Boolean).join(' ');
export function Button({variant='default',className='',...p}){
  const v={default:'bg-gradient-to-b from-[#20e0c8] to-[#0d9488] text-black shadow-[0_6px_24px_rgba(20,224,200,.35),inset_0_1px_0_rgba(255,255,255,.6)]',
  violet:'bg-gradient-to-b from-[#a855f7] to-[#6d28ff] text-white shadow-[0_6px_24px_rgba(139,61,255,.45),inset_0_1px_0_rgba(255,255,255,.5)]',
  ghost:'bg-white/5 text-zinc-200 border border-white/10 hover:bg-white/10',
  buy:'bg-gradient-to-b from-[#22c55e] to-[#107C41] text-white shadow-[0_6px_20px_rgba(34,197,94,.4),inset_0_1px_0_rgba(255,255,255,.5)]',
  sell:'bg-gradient-to-b from-[#ef4444] to-[#A82020] text-white shadow-[0_6px_20px_rgba(239,68,68,.4),inset_0_1px_0_rgba(255,255,255,.5)]'}[variant];
  return <motion.button whileHover={{y:-2,scale:1.02}} whileTap={{scale:.96,y:1}} transition={{type:'spring',stiffness:500,damping:22}}
    className={cn('rounded-xl px-4 py-2 text-xs font-bold tracking-wide cursor-pointer disabled:opacity-50',v,className)} {...p}/>;
}
export function Card({className='',children,...p}){
  return <motion.div whileHover={{y:-3}} transition={{type:'spring',stiffness:350,damping:24}}
    className={cn('glass rounded-3xl p-4 relative overflow-hidden',className)} {...p}>{children}</motion.div>;
}
export function Input({className='',...p}){
  return <input className={cn('w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#20e0c8] focus:shadow-[0_0_0_3px_rgba(20,224,200,.2)]',className)} {...p}/>;
}
export function Badge({className='',children}){
  return <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#14e0c8]/15 text-[#14e0c8] border border-[#14e0c8]/30',className)}>{children}</span>;
}
export function Switch({on,onClick,label}){
  return <button aria-label={label} onClick={onClick} className={`relative w-14 h-7 rounded-full cursor-pointer transition-colors ${on?'bg-gradient-to-r from-[#14e0c8] to-[#22d3ee] shadow-[0_0_18px_rgba(20,224,200,.6)]':'bg-zinc-700'}`}>
    <motion.span layout transition={{type:'spring',stiffness:600,damping:28}} className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow ${on?'right-0.5':'left-0.5'}`}/>
    <span className={`absolute inset-y-0 flex items-center text-[9px] font-black ${on?'left-2 text-black':'right-1.5 text-zinc-300'}`}>{on?'ON':'OFF'}</span>
  </button>;
}
