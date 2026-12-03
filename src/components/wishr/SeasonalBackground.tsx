import { useEffect, useState } from "react";
import { isChristmasSeason } from "@/lib/seasonal-theme";

function ChristmasCorner() {
  return <svg viewBox="0 0 280 360" fill="none" aria-hidden="true">
    <g className="season-pine" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M-15 18Q76 33 164 126M-10 37Q39 112 54 205" />
      {[0,1,2,3,4,5].map((n) => <g key={n} transform={`translate(${n*22} ${n*17})`}><path d="M0 20l-8-18M0 20l17-7M7 27l-6-20M7 27l20-7M13 33l-4-20M13 33l20-4" /></g>)}
      {[0,1,2,3].map((n) => <g key={n} transform={`translate(${n*12} ${65+n*28}) rotate(35)`}><path d="M0 0l-18-15M0 0l18-13M0 7l-18-10M0 7l18-7" /></g>)}
    </g>
    <g className="season-gold" stroke="currentColor" strokeWidth="1.2"><path d="M103 62v63M157 112v42" /><path d="M100 128h6v5h-6zM154 155h6v5h-6z" /></g>
    <g className="season-ribbon" stroke="currentColor" strokeWidth="1.5"><circle cx="103" cy="152" r="20" fill="currentColor" fillOpacity=".14" /><path d="M91 139q12-6 24 0M91 166q12 6 24 0" /><circle cx="157" cy="175" r="15" fill="currentColor" fillOpacity=".12" /></g>
    <g transform="translate(52 254) rotate(-9)" strokeWidth="1.5" strokeLinejoin="round">
      <g className="season-ribbon" stroke="currentColor"><path d="M0 18h82v57H0z" fill="currentColor" fillOpacity=".1" /><path d="M-4 10h90v13H-4z" fill="currentColor" fillOpacity=".1" /><path d="M34 10v65M46 10v65M40 10C9 12 12-13 29-4l11 14C68-12 79 7 40 10z" /></g>
    </g>
    <g transform="translate(125 275) rotate(6)" className="season-gold" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M0 9h61v44H0z" fill="currentColor" fillOpacity=".1" /><path d="M-3 4h67v11H-3zM26 4v49M35 4v49M30 4C8 5 9-15 22-6l8 10C53-15 61 3 30 4z" /></g>
    <g className="season-gold" stroke="currentColor" strokeWidth="1.2"><path d="M214 189v14M207 196h14M172 240v9M168 244h9M76 228v10M71 233h10M220 302v10M215 307h10" /></g>
  </svg>;
}

export function SeasonalBackground() {
  const [active,setActive] = useState(false);
  useEffect(() => { setActive(isChristmasSeason(new Date())); }, []);
  if (!active) return null;
  return <div className="seasonal-background" aria-hidden="true"><div className="seasonal-corner seasonal-corner--left"><ChristmasCorner /></div><div className="seasonal-corner seasonal-corner--right"><ChristmasCorner /></div></div>;
}