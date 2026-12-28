import {capacity,flow,ports} from '../game/mechanisms.js';

const copy = {
  radio:[
    ['Núdzový prijímač','Emergency receiver'],
    ['Na zázname je čas závalu. Prvé číslo kanála je hodina. Druhé dolaď podľa sily signálu.','The log records the landslide. Set the first digit to the hour, then tune the second for peak signal.'],
    ['Wardová zaznamenala pretlak o 04:15. Skús štvrté pásmo.','Ward logged the pressure surge at 04:15. Try band four.'],
    ['Nastav pásmo 4 a dolaď na 7.','Select band 4 and tune to 7.']
  ],
  pump:[
    ['Núdzový obtok','Emergency bypass'],
    ['Vyrovnaj tlak v A a B na 4 litre. Vyber zdroj a potom cieľ. Kvapalina tečie až po okraj alebo do vyprázdnenia.','Balance A and B at 4 litres each. Pick a source and destination. Flow stops when one empties or the other fills.'],
    ['Naplň B z A, potom z B naplň C. V B ostanú dva litre.','Fill B from A, then C from B. Two litres remain in B.'],
    ['Z pôvodného stavu prelej A → B → C → A, potom B → C, A → B, B → C, C → A.','From reset pour A → B → C → A, then B → C, A → B, B → C, C → A.']
  ],
  winch:[
    ['Brzda navijaka','Winch brake'],
    ['Rozdeľ sedem závitov medzi bubny. Ľavý ťahá silou 3 na závit, pravý 4. Ťah musí byť rovnaký.','Split seven turns between the drums. Each left turn pulls with force 3, each right turn with 4. Equalise the pull.'],
    ['Slabší ľavý bubon potrebuje viac závitov.','The weaker left drum needs more turns.'],
    ['Vľavo nastav 4 a vpravo 3.','Set 4 on the left and 3 on the right.']
  ],
  door:[
    ['Odtok pod prahom','Threshold drain'],
    ['Otáčaj kamenné kanáliky. Odveď vodu zľava hore k výpustu vpravo dole. Tlak drží dvere zatvorené.','Rotate the stone channels. Drain water from the upper left to the lower right to release the door.'],
    ['Začni vodorovne. Na konci prvého radu zíď o rad nižšie.','Start horizontally. Turn down at the end of the first row.'],
    ['Veď vodu cez všetky tri rady striedavo doprava, doľava a doprava.','Snake across all three rows going right, left, then right.']
  ]
};

const stationCopy={
  ladder_anchor:[
    ['Rebrík · protizávažie','Ladder · counterweight'],
    ['Dve ramená rebríka musia niesť rovnakú záťaž. Vyprázdni C a rozdeľ vodu rovnomerne medzi A a B. Vyber zdroj a cieľ. Voda tečie až po okraj alebo do vyprázdnenia.','Balance the ladder arms. Empty C and divide the water equally between A and B. Pick a source and destination. Flow stops when one empties or the other fills.'],
    ['B má päť litrov. Ako v ňom necháš presne jeden?','B holds five litres. How could you leave exactly one in it?'],
    ['Z plného B naplň C, vráť C do A. Presuň zvyšok B do C a znovu naplň B.','From full B fill C, then return C to A. Transfer the remainder of B into C and refill B.']
  ],
  side_latch:[
    ['Západka · hydraulický zámok','Latch · hydraulic lock'],
    ['Nechaj polovicu vody v A a naplň poistný valec C. Vyber zdroj a cieľ. Prelievanie zastaví len plná alebo prázdna nádrž.','Keep half the water in A and fill the safety cylinder C. Pick a source and destination. Flow stops only at a full or empty tank.'],
    ['Koľko musí zostať v B, keď má A štyri litre a C je plné?','How much must remain in B when A holds four litres and C is full?'],
    ['Dvakrát naplň C z A a prelej do B, kým sa B nenaplní. Zvyšok v C si odlož.','Fill C from A twice, pouring into B until B fills. Keep the remainder in C.']
  ]
};

export function createInstruments(loc,send,leave,variant='') {
  const panel=document.createElement('dialog');
  panel.className='instrument';
  const titleId=variant?'station-instrument-title':'instrument-title';
  panel.setAttribute('aria-labelledby',titleId);
  document.body.append(panel);
  let id=null, selected=-1, hint=0, values;
  const t=(sk,en)=>loc.locale==='sk'?sk:en;
  const btn=(text,action,label=text)=>'<button type="button" data-do="'+action+'" aria-label="'+label+'">'+text+'</button>';
  function draw(v) {
    values=v;
    const focus=document.activeElement?.dataset.do;
    const [a,b]=v;
    let controls='', readout='';
    if(id==='door') {
      const wet=flow(v);
      controls='<div class="channels">'+v.map((_,i)=>{
        const mask=ports(v,i);
        const symbol=({3:'└',5:'│',6:'┌',9:'┘',10:'─',12:'┐'})[mask];
        return btn('<span class="'+(wet.has(i)?'wet':'')+'">'+symbol+'</span>',i,t('Otočiť ','Rotate ')+(i+1));
      }).join('')+'</div>';
      readout=t('Prietok','Flow')+'  ·  '+wet.size+' / 9';
    } else if(id==='pump') {
      controls=v.map((n,i)=>btn('<span class="tank '+(selected===i?'source':'')+'" style="--level:'+n/capacity[i]*100+'%">'+
        'ABC'[i]+'<br>'+n+' / '+capacity[i]+'</span>',i,'ABC'[i]+' '+n+' L')).join('');
      readout=selected<0?t('Vyber nádrž s kvapalinou','Select a nonempty tank'):t('Presun z ','Transfer from ')+'ABC'[selected]+' → ?';
    } else {
      controls=v.map((n,i)=>'<div class="wheel">'+btn('−',2*i,t('Ubrať ','Decrease ')+(i+1))+'<b>'+n+'</b>'+btn('+',2*i+1,t('Pridať ','Increase ')+(i+1))+'</div>').join('');
      const strength=100-Math.abs(4-a)*12-Math.abs(7-b)*5;
      readout=id==='radio'? t('Signál ','Signal ')+strength+'% <meter min="0" max="100" value="'+strength+'"></meter>':
        t('Závity ','Turns ')+(a+b)+'/7  ·  '+t('Ťah ','Pull ')+3*a+' / '+4*b;
    }
    const words=variant&&id==='pump'?stationCopy[variant]:copy[id];
    panel.innerHTML='<section><small>VELMORA &nbsp; / &nbsp; 01</small><h2 id="'+titleId+'">'+t(...words[0])+'</h2><p>'+t(...words[1+hint])+
      '</p><footer>'+btn(t('Pomoc','Hint'),'hint')+btn(t('Obnoviť','Reset'),'reset')+btn(t('Odísť','Leave'),'exit')+
      '</footer></section><section><div class="mechanism">'+controls+'</div><output>'+readout+'</output></section>';
    panel.querySelector('[data-do="'+(focus||'0')+'"]')?.focus({preventScroll:true});
  }
  function close() {
    if(!id)return;
    id=null;
    panel.close();
    if(variant)panel.remove();
    leave();
  }
  panel.oncancel=e=>{e.preventDefault();close();};
  panel.onkeydown=e=>e.stopPropagation();
  panel.onclick=e=>{
    const action=e.target.closest('button')?.dataset.do;
    if(!action)return;
    if(action==='exit')return close();
    if(action==='hint'){hint=(hint+1)%3;return draw(values);}
    let command=action==='reset'?action:Number(action);
    if(id==='pump' && command!=='reset') {
      if(selected===-1) {
        if(values[command])selected=command;
        return draw(values);
      }
      command=selected*3+command;
    }
    selected=-1;
    draw(values);
    send(id,command);
  };
  return {
    open(key,v){id=key;selected=-1;hint=0;panel.showModal();draw(v);},
    refresh(key,v){if(id===key){selected=-1;draw(v);}},
    get current(){return id;},close
  };
}
