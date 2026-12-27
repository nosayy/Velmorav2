/**
 * Bilingual SK / EN Localization & Narrative Story Module
 * Includes exact sample dialogue lines from DIALOGUES.md and Chapter 1 triggers.
 */
const LOCALES = {
  sk: {
    'ui.subtitle': 'FILMOVÁ 3D AKČNÁ ADVENTÚRA',
    'ui.chapter1': 'Kapitola 1: Prerušená expedícia',
    'ui.solo': 'NOVÁ EXPEDÍCIA (SOLO)',
    'ui.continue': 'POKRAČOVAŤ',
    'ui.coop_host': 'HOST CO-OP',
    'ui.coop_join': 'PRIPOJIŤ SA',
    'ui.join_placeholder': 'KÓD (4 ZNAKY)',
    'ui.settings': 'NASTAVENIA',
    'ui.journal': 'DENNÍK & STOPY',
    'ui.pause': 'POZASTAVENÉ',
    'ui.resume': 'POKRAČOVAŤ',
    'ui.restart_cp': 'NAČÍTAŤ CHECKPOINT',
    'ui.main_menu': 'HLAVNÉ MENU',
    'ui.skip': 'Preskočiť',
    'ui.close': 'Zavrieť',
    'ui.quality': 'Grafický profil',
    'ui.language': 'Jazyk',
    'ui.subtitle_size': 'Veľkosť titulkov',
    'ui.sensitivity': 'Citlivosť kamery',
    'ui.shake': 'Otras kamery',
    'ui.vol_music': 'Hudba',
    'ui.vol_sfx': 'Efekty',
    'ui.vol_dialogue': 'Dialógy / signály',
    'ui.nat_note': 'P2P spojenie cez PeerJS. Niektoré mobilné siete/NAT môžu vyžadovať TURN server.',
    'ui.ch1_done_title': 'Kapitola 1 dokončená',
    'ui.ch1_done_body': 'Mara a Adam dosiahli kamenný úkryt nad tiesňavou. Dr. Elena Ward zatajila varovania o podzemnom systéme. Pokračovanie v Kapitole 2: Stratené údolie.',
    'char.mara.role': 'Terénna archeologička',
    'char.adam.role': 'Expedičný inžinier',
    'action.jump': 'Skok',
    'action.crouch': 'Prikrčiť',
    'action.stand': 'Vstať',
    'action.climb': 'Vytiahnuť sa',
    'action.drop': 'Pustiť',
    'action.inspect_log': 'Prečítať záznam',
    'action.inspect_clue': 'Preskúmať stopu',
    'action.take_weight': 'Vziať protizávažie',
    'action.use_winch': 'Ovládať navijak',
    'action.revive': 'Oživiť partnera',
    'action.continue_ch2': 'Vstúpiť do priechodu',
    'hud.downed': 'Zranený — podrž sa na mieste',
    'hud.checkpoint': 'Checkpoint uložený',
    'hud.clue_added': 'Nová stopa v denníku',
    'hud.bridge_missing_weight': 'Navijaku chýba ťažké protizávažie (skalný výklenok vpravo).',
    'hud.bridge_lowered': 'Most je spustený a zaistený.',
    'hud.rockslide_warn': 'Zosuv skál! Utekaj do úkrytu vpredu!',
    'obj.reach_camp_log': 'Skontroluj vysielačku a záznam v tábore',
    'obj.cross_river': 'Prejdi lesným údolím cez rieku',
    'obj.reach_gorge': 'Dostaň sa k poškodenému mostu cez tiesňavu',
    'obj.find_weight': 'Nájdi protizávažie a spusti most',
    'obj.reach_shelter': 'Preži zosuv a dostaň sa do kamenného úkrytu',
    'obj.finish_ch1': 'Vstúp do priechodu do Strateného údolia',
    'clue.ward_memo.title': 'Odkaz Dr. Eleny Ward',
    'clue.ward_memo.text': '„Aktivácia hlavného kanála prebehla o 04:15. Senzory tlaku prudko stúpajú. Neinformujte vedenie, kým nepotvrdíme prvé merania.“',
    'clue.water_marks.title': 'Staroveké vodné značky',
    'clue.water_marks.text': 'Na skale nad riekou sú presné rysky hladiny z dávneho obdobia. Niekto systém vedome vypustil a zapečatil.',
    'clue.ward_audio.title': 'Poškodený hlasový záznam',
    'clue.ward_audio.text': '„Niektoré veci sme mali nechať pod zemou. Ak sa niekto dostane až sem, choďte smerom k starej reléovej stanici.“',
    'item.rope': 'Horolezecké lano',
    'item.lantern': 'Expedičný lampáš',
    'item.counterweight': 'Železné protizávažie',
    'item.bandage': 'Terénny obväz',
    'dlg.mara_001': 'Tá cesta na mape vyzerala jednoduchšie.',
    'dlg.adam_001': 'Mapa nepočíta s tým, že sa pohne celý svah.',
    'dlg.mara_002': 'Najprv nájdeme ostatných. Potom zistíme, čo sa stalo.',
    'dlg.ward_001': 'Niektoré veci sme mali nechať pod zemou.',
    'dlg.bridge_hint': 'Tento most potrebuje protizávažie. Pozri sa do výklenku napravo.',
    'dlg.shelter_found': 'Úkryt drží. Vpredu vedie chodba hlbšie do údolia.'
  },
  en: {
    'ui.subtitle': 'CINEMATIC 3D ACTION ADVENTURE',
    'ui.chapter1': 'Chapter 1: Interrupted Expedition',
    'ui.solo': 'NEW EXPEDITION (SOLO)',
    'ui.continue': 'CONTINUE',
    'ui.coop_host': 'HOST CO-OP',
    'ui.coop_join': 'JOIN ROOM',
    'ui.join_placeholder': 'CODE (4 CHARS)',
    'ui.settings': 'SETTINGS',
    'ui.journal': 'JOURNAL & CLUES',
    'ui.pause': 'PAUSED',
    'ui.resume': 'RESUME',
    'ui.restart_cp': 'LOAD CHECKPOINT',
    'ui.main_menu': 'MAIN MENU',
    'ui.skip': 'Skip',
    'ui.close': 'Close',
    'ui.quality': 'Quality Profile',
    'ui.language': 'Language',
    'ui.subtitle_size': 'Subtitle Size',
    'ui.sensitivity': 'Camera Sensitivity',
    'ui.shake': 'Camera Shake',
    'ui.vol_music': 'Music',
    'ui.vol_sfx': 'Effects',
    'ui.vol_dialogue': 'Dialogue / Cues',
    'ui.nat_note': 'PeerJS P2P connection. Strict mobile networks/NAT may require an external TURN server.',
    'ui.ch1_done_title': 'Chapter 1 Complete',
    'ui.ch1_done_body': 'Mara and Adam reached the stone shelter above the gorge. Dr. Elena Ward concealed warnings about the underground system. Continues in Chapter 2: Lost Valley.',
    'char.mara.role': 'Field Archaeologist',
    'char.adam.role': 'Expedition Engineer',
    'action.jump': 'Jump',
    'action.crouch': 'Crouch',
    'action.stand': 'Stand',
    'action.climb': 'Climb Up',
    'action.drop': 'Drop',
    'action.inspect_log': 'Read Log',
    'action.inspect_clue': 'Inspect Clue',
    'action.take_weight': 'Take Counterweight',
    'action.use_winch': 'Operate Winch',
    'action.revive': 'Revive Partner',
    'action.continue_ch2': 'Enter Passage',
    'hud.downed': 'Injured — waiting for recovery',
    'hud.checkpoint': 'Checkpoint Saved',
    'hud.clue_added': 'Clue added to Journal',
    'hud.bridge_missing_weight': 'The winch needs a heavy counterweight (rock alcove to the right).',
    'hud.bridge_lowered': 'Bridge lowered and locked.',
    'hud.rockslide_warn': 'Rockslide! Run to the shelter ahead!',
    'obj.reach_camp_log': 'Check the radio table and camp log',
    'obj.cross_river': 'Follow the forest valley across the river',
    'obj.reach_gorge': 'Reach the damaged bridge across the gorge',
    'obj.find_weight': 'Find the counterweight and lower the bridge',
    'obj.reach_shelter': 'Survive the rockslide and reach the shelter',
    'obj.finish_ch1': 'Enter the passage toward Lost Valley',
    'clue.ward_memo.title': 'Dr. Elena Ward’s Memo',
    'clue.ward_memo.text': '“Main channel activation logged at 04:15. Pressure gauges spiking. Do not alert headquarters until baseline readings stabilize.”',
    'clue.water_marks.title': 'Ancient Water Markings',
    'clue.water_marks.text': 'Carved level gauges above the river reveal deliberate ancient drainage. Someone shut this valley system down on purpose.',
    'clue.ward_audio.title': 'Damaged Voice Log',
    'clue.ward_audio.text': '“Some things should have stayed buried. If anyone makes it past the gorge, head for the old relay station.”',
    'item.rope': 'Climbing Rope',
    'item.lantern': 'Field Lantern',
    'item.counterweight': 'Iron Counterweight',
    'item.bandage': 'Field Bandage',
    'dlg.mara_001': 'That route looked easier on the map.',
    'dlg.adam_001': "The map didn't account for the whole hillside moving.",
    'dlg.mara_002': 'We find the others first. Then we find out what happened.',
    'dlg.ward_001': 'Some things should have stayed buried.',
    'dlg.bridge_hint': 'That bridge needs a counterweight. Check the alcove on the right.',
    'dlg.shelter_found': 'The shelter holds. The passage ahead leads deeper into the valley.'
  }
};

export class Localization {
  constructor(initialLocale = 'sk') {
    this.locale = LOCALES[initialLocale] ? initialLocale : 'sk';
  }

  setLocale(locale) {
    if (LOCALES[locale]) this.locale = locale;
  }

  t(key) {
    return LOCALES[this.locale]?.[key] || LOCALES.en[key] || key;
  }
}

export class StorySystem {
  constructor(events, localization) {
    this.events = events;
    this.loc = localization;
    this.playedLines = new Set();
    this.activeSubtitle = null; // { speaker, text, timer, duration }
    this.openingActive = false;
    this.openingTimer = 0;
    this.openingDuration = 9.5;
  }

  startOpening() {
    this.openingActive = true;
    this.openingTimer = 0;
    this.playedLines.clear();
    this.playLine('mara_001', 'Mara Voss', 'dlg.mara_001', 3.1, true);
  }

  skipOpening() {
    if (!this.openingActive) return false;
    this.openingActive = false;
    this.activeSubtitle = null;
    this.events.emit('story:opening_end');
    return true;
  }

  playLine(id, speaker, key, duration = 4.0, force = false) {
    if (!force && this.playedLines.has(id)) return;
    this.playedLines.add(id);
    this.activeSubtitle = {
      id,
      speaker,
      text: this.loc.t(key),
      key,
      timer: duration,
      duration
    };
    this.events.emit('story:subtitle', this.activeSubtitle);
  }

  refreshLocale() {
    if (this.activeSubtitle && this.activeSubtitle.key) {
      this.activeSubtitle.text = this.loc.t(this.activeSubtitle.key);
      this.events.emit('story:subtitle', this.activeSubtitle);
    }
  }

  update(dt) {
    if (this.openingActive) {
      this.openingTimer += dt;
      if (this.openingTimer >= 3.2 && !this.playedLines.has('adam_001')) {
        this.playLine('adam_001', 'Adam Kováč', 'dlg.adam_001', 3.1);
      }
      if (this.openingTimer >= 6.4 && !this.playedLines.has('mara_002')) {
        this.playLine('mara_002', 'Mara Voss', 'dlg.mara_002', 3.0);
      }
      if (this.openingTimer >= this.openingDuration) {
        this.openingActive = false;
        this.events.emit('story:opening_end');
      }
    }

    if (this.activeSubtitle) {
      this.activeSubtitle.timer -= dt;
      if (this.activeSubtitle.timer <= 0) {
        this.activeSubtitle = null;
        this.events.emit('story:subtitle', null);
      }
    }
  }
}
