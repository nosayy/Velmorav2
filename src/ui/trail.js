// North is up. This field sketch reveals locations with campaign progress.
// The player marker uses live coordinates; it is not a teleport control.
export function drawTrail(loc,flags,pos,next,items) {
  const box=document.getElementById('trail');
  const sk=loc.locale==='sk';
  const landmarks=[
    [2,sk?'Tábor':'Camp',true],
    [-20,sk?'Brod':'Ford',flags.signalFound],
    [-39,sk?'Vývrat':'Log',flags.riverCrossed],
    [-52,sk?'Most':'Bridge',flags.gorgeReached],
    [-74,sk?'Hrebeň':'Ridge',flags.ridgeReached],
    [-97,sk?'Úkryt':'Shelter',flags.shelterReached]
  ];
  const limit=landmarks.filter(row=>row[2]).at(-1)[0]-14;
  const x=v=>Math.min(112,Math.max(14,63+v*3.5));
  const y=v=>Math.min(239,Math.max(11,213+1.86*v));
  const target=items.find(it=>!['weak_anchor','marks','recorder'].includes(it.id)&&it.isAvailable())?.pos;
  const point=target||({
    riverCrossed:{x:0,z:-32},gorgeReached:{x:0,z:-48},
    ridgeReached:{x:0,z:-72},shelterReached:{x:0,z:-94}
  })[next];
  const distance=point?Math.round(Math.hypot(point.x-pos.x,point.z-pos.z)):0;
  const route=landmarks.filter(row=>row[2]).map(([z,label])=>
    '<circle cx="63" cy="'+y(z)+'" r="3" fill="#c69e64"/><text x="115" y="'+(y(z)+4)+'">'+label+'</text>').join('');
  const cache=items.find(it=>it.id==='recorder');
  const discovered=!items.find(it=>it.id==='marks')?.isAvailable();
  const top=Math.max(0,Math.min(discovered?y(-44):239,y(limit),y(pos.z),y(point?.z??pos.z))-18);
  const marker=discovered&&cache?.isAvailable()?'<text x="26" y="'+y(cache.pos.z)+'">?</text>':'';
  box.innerHTML='<svg viewBox="0 '+top+' 188 '+(249-top)+'" aria-label="'+(sk?'Mapa údolia':'Valley map')+'" role="img">'+
    '<path d="M63 231V'+y(limit)+'" stroke="#cfb489" stroke-width="2" stroke-dasharray="4 4"/>'+
    (flags.signalFound?'<path d="M6 156 Q33 177 63 165 T111 164" stroke="#5f9099" stroke-width="6" fill="none"/>':'')+
    route+(point?'<circle cx="'+x(point.x)+'" cy="'+y(point.z)+'" fill="none" r="8" stroke="#ffce74" stroke-width="2"/>':'')+
    '<circle cx="'+x(pos.x)+'" cy="'+y(pos.z)+'" r="5" fill="#9dedce" stroke="#121d1b"/>'+
    marker+'<text x="8" y="'+(top+16)+'">↑ '+(sk?'S':'N')+'</text></svg>'+
    '<small>'+(sk?'● Ty':'● You')+(point?' &nbsp; ◯ '+(sk?'Cieľ':'Goal')+' · '+distance+' m':'')+'</small>';
}
