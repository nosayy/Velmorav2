import {sites,objective} from './survey.js';

// North is -Z. Show the real player position and camera bearing, including
// the approach from the terrace. Unvisited landmarks are leads, not pickups.
export function journal(p,cam,flags,earned,sentinelDown){
  const root=document.querySelector('#journal');
  root.hidden=p.z> -68;
  if(root.hidden)return;
  const svg=root.querySelector('svg');
  svg.querySelector('#ridge-pin').textContent=sentinelDown?'Porazený':'Strážca';
  const place=(node,x,z)=>node.setAttribute('transform','translate('+((x+38)*3)+' '+((z+170)*2)+')');
  for(const s of sites){
    const node=svg.querySelector('#pin-'+s.id);
    place(node,s.x,s.z);
    node.classList.toggle('found',flags[s.id]);
  }
  place(svg.querySelector('#map-self'),p.x,p.z);
  svg.querySelector('#bearing').setAttribute('transform','rotate('+(-cam.yaw*180/Math.PI)+')');
  root.querySelector('h2').textContent=flags.complete?'Mapa zostavená':'Roztrhnutá mapa';
  root.querySelector('p').textContent=objective(flags);
  root.querySelector('[data-papers]').textContent='Časti mapy  '+(+flags.ruin + +flags.tower)+'/2  ·  '+(flags.camp?'Tábor aktívny':'Tábor neaktívny');
  root.querySelector('[data-skill]').textContent=earned?'100 XP · Krok prieskumníka · beh v údolí +15 %':'Odmena · 100 XP a rýchlejší beh v údolí';
}
