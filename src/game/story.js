/**
 * Bilingual SK / EN Localization & Narrative Story Module
 * Includes exact sample dialogue lines from DIALOGUES.md and Chapter 1 triggers.
 */
const LOCALES = {
  sk: {
    'bow.refill':'Doplniť šípy', 'bow.full':'Tulec je plný · 8', 'bow.practice':'Terč zasiahnutý · Šípy doplníš pri debne',
    'bow.pick':'Vziať luk',
    'bow.find':'Luk je na debne vľavo od vysielačky. Môžeš pokračovať aj bez neho.',
    'bow.help':'V podrepe zvoľ Mieriť. Plný kruh znamená dlhší dostrel. Ďalším stlačením vystrelíš.',
    'bow.aim':'Mieriť',
    'bow.fire':'Vystreliť',
    'bow.cancel':'Zrušiť',
    'bow.down':'Strážca vyradený',
    'bow.hit':'Zásah · Strážca dočasne omráčený · 1/2',
    'bow.miss':'Bez zásahu hliadky',
    'bow.empty':'Šípy sa minuli',

    'slice.rockfall_approach':'Za mostom pokračuj ku skalnému úkrytu. Západný chodník je krytý.',
    'slice.rockfall_warning':'Pozor, padajú skaly! Krytý chodník je vľavo; úkryt je za závalom.',
    'slice.rockfall_recorder':'Prečítaj snímač otrasov',
    'slice.recorder_read':'Snímač: včasné varovanie pred padajúcimi skalami.',
    'slice.rockfall_shelter':'Preskúmaj bezpečný úkryt',
    'slice.intake_approach':'Nájdi vstup do podzemného odberu vody na juhovýchode',
    'slice.intake_divert':'Presmeruj prítok',
    'slice.intake_drain':'Otvor odtok',
    'slice.intake_divert_hint':'Presmeruj prítok ľavým ventilom.',
    'slice.intake_drain_hint':'Otvor odtok pravým ventilom.',
    'slice.intake_wait':'Voda odteká; počkaj, kým sa brána otvorí.',
    'slice.intake_cross':'Prejdi otvorenou bránou a preskúmaj záznamy.',
    'slice.intake_evidence':'Prečítaj záznam odberu',
    'slice.intake_clue':'Záznam odberu: merania potvrdzujú poruchu podložia pod údolím.',
    'slice.chapter_exit':'Ukonči prieskum kapitoly',
    'slice.complete_body':'Technik je zachránený. Záznamy z píly, lomu a odberu vody odhalili poruchu podložia. Môžeš ďalej skúmať túto vývojovú mapu.',
    'slice.explore':'Pokračovať v prieskume',

    'slice.gorge_approach':'Nájdi poškodený most v rokline',
    'slice.gorge_brake':'Zaisti brzdu',
    'slice.gorge_hook':'Pripoj lano kladky',
    'slice.gorge_cart':'Posuň vozík',
    'slice.gorge_pulley':'Otáčaj kladkou',
    'slice.gorge_release':'Spusti most',
    'slice.gorge_cross_cart':'Preskúmaj druhý breh',
    'slice.gorge_cross_pulley':'Preskúmaj druhý breh',
    'slice.gorge_brake_hint':'Zaisti brzdu pri pravom stĺpiku pred pohybom závažia.',
    'slice.gorge_choice':'Presuň závažie po koľajnici alebo pripoj lano kladky.',
    'slice.gorge_follow':'Kráčaj vedľa vozíka, kým závažie dosiahne doraz.',
    'slice.gorge_crank':'Použi kladku a zostaň pri nej, kým sa závažie presunie.',
    'slice.gorge_release_hint':'Závažie je na doraze. Použi páku pri moste.',
    'slice.gorge_lowering':'Most sa spúšťa. Zostaň mimo jeho dráhy.',
    'slice.gorge_blocked':'Dráha mechanizmu je blokovaná. Ustúp alebo obnov kontrolný bod.',
    'slice.gorge_cross_hint':'Most je zaistený. Prejdi na druhý breh a preskúmaj chodník.',
    'slice.gorge_cart_evidence':'Za mostom sú stopy čerstvého závalu. Hľadaj úkryt pod skalnou stenou.',
    'slice.gorge_pulley_evidence':'Z druhej strany mosta vedie poškodená cesta k skalnému úkrytu.',
    'slice.ridge_approach':'Nájdi žlté značky pri výstupe na hrebeň',
    'slice.ridge_climb':'Vylez po troch skalných stupňoch. Skoč k žltej hrane a vytiahni sa.',
    'slice.ridge_choice':'Voľba: prezri značky na hrebeni alebo sa pripoj na lano pri južnej hrane.',
    'slice.ridge_survey':'Preskúmaj geologické značky na hrebeni',
    'slice.quarry_survey':'Preskúmaj značky v lome',
    'slice.rope_attach':'Pripoj sa na lano',
    'slice.rope_release':'Odpoj lano',
    'slice.rope_end':'Smerom hore/dole pohybuj joystickom; na pevnej ploche môžeš lano odpojiť.',
    'slice.rope_move':'Joystick hore = výstup, dole = zlaňovanie. Uvoľni ho pre zastavenie.',
    'slice.rope_blocked':'Prekážka na lane. Vráť sa opačným smerom alebo obnov checkpoint.',
    'slice.quarry_ridge':'Značky na hrebeni ukazujú poruchu v skalnom podloží smerujúcu k rokline.',
    'slice.quarry_rope_descent':'V lome sú viditeľné stopy merania poruchy podložia. Pokračovanie vedie k rokline.',
    'slice.climb':'Skoč k žltej hrane a po zachytení zvoľ Vytiahnuť sa.',
    'slice.temple':'BRÁNA ZATMENIA',
    'slice.menu':'TEST · Celá kapitola 1',
    'slice.back':'Späť na pôvodnú kampaň',
    'slice.note':'Vývojová trasa · sólo · dočasné modely. Sleduj žlté značky. Nový pokus prepíše iba testovaciu pozíciu.',
    'slice.new':'Nový pokus · Kapitola 1',
    'slice.camp_radio':'Prijmi SOS',
    'slice.forest_high_trail':'Horná cesta',
    'slice.forest_stream':'Brod',
    'slice.station_ladder':'Upevni rebrík',
    'slice.station_latch':'Otvor západku',
    'slice.station_assist':'Pomôž technikovi',
    'slice.escort':'Veď technika stredom na breh k žltej značke',
    'slice.station_bank':'Odovzdaj technika',
    'slice.done':'Kapitola dokončená · Voľný prieskum',
    'slice.evidence_office':'Kniha zásielok: po uzavretí stanice odviezli meracie prístroje do lomu za hrebeňom.',
    'slice.evidence_exterior_cache':'V skrýši je kópia mapy zásobovania. Vyznačuje cestu cez hrebeň do lomu.',
    'slice.mill_office':'Prehľadaj kanceláriu píly',
    'slice.mill_cache':'Skontroluj vonkajšiu skrýšu',
    'slice.mill_noise':'Zapni generátor',
    'slice.noise_active':'Hluk pri generátore odvádza pozornosť hliadok.',
    'melee.recover':'Počkaj', 'melee.strike':'Udrieť', 'melee.dodge':'Úskok',
    'melee.hit':'Zásah · Strážca zaváhal', 'melee.miss':'Úder minul cieľ',
    'slice.defend':'Odraz útok',
    'slice.defend_hint':'Na mieste odraz útok, v pohybe uskoč.',
    'slice.defended':'Útok odrazený. Otoč sa k strážcovi a udri.',
    'slice.guard_alert':'Hliadka ťa zbadala. Ustúp za krytie.',
    'slice.return_station':'Vráť sa k vodnej stanici a zachráň technika.',
    'action.recorder':'Pripojiť snímač',
    'dlg.cache':'Na západ od padnutého stromu zostal môj snímač otrasov. Spoznáš ho podľa antény.',
    'dlg.recorder':'Už mám údaje. Vyznačím ti miesta dopadu skôr, než sa skaly odtrhnú.',
    'clue.recorder.title':'Snímač T-2 · 03:52',
    'clue.recorder.text':'Prvé otrasy prišli 23 minút pred aktiváciou kanála. Záznam obsahuje aj potvrdenie, že Wardová varovanie prijala.',
    'ui.evidence':'T-2 porovnal oba záznamy. Wardová prijala varovanie už o 03:52. Prečo o 04:15 otvorila kanál? Odpoveď môže byť v reléovej stanici.',

    'ui.gear':'Výbava',
    'ui.notes':'Stopy',
    'action.anchor':'Uviazať lano',
    'obj.secure':'Zaisti rebrík lanom o pevné oko vyššie na brehu',
    'hud.weak':'Stĺpik je zlomený. Skús oceľové oko v skale na druhej strane chodníka.',
    'dlg.line':'Rebrík sa kýve! Nad čerpadlom sú dve kotvy. Uviaž lano o tú, ktorá vydrží ťah.',

    'clue.rescue.text': "Za mostom sa rozsvietili svetlá až po závale. Výprava sa mohla ukryť v horách.",
    'clue.rescue.title': "Technik je v bezpečí",
    'clue.sos.text': "Technik uviazol pri rebríku v zatopenej šachte. Na tomto brehu treba vyrovnať tlak vľavo a otvoriť výpust vpravo.",
    'clue.sos.title': "Tiesňové volanie · T-2",
    'dlg.answer': "Zachytil som druhý vysielač. Volajú spod starej reléovej stanice.",
    'dlg.deck': "Drží. Na druhom brehu sa stále sype svah.",
    'dlg.winch': "Lano je celé. Musíme vyrovnať ťah na oboch bubnoch.",
    'dlg.log': "Na skale napravo sú rysky. Ďalej chodník zavalil strom.",
    'dlg.safe': "Som vonku. Videl som svetlá za mostom. Niekto tam ešte je.",
    'dlg.release': "Tlak klesol. Teraz otvor výpust na druhej strane chodníka!",
    'dlg.sos': "Tu T-2. Voda stúpa až po rebrík. Pri brode je čerpadlo, naľavo od chodníka!",
    'dlg.memo': "04:15. Svah sa pohol. Núdzové pásmo sme nastavili podľa hodiny závalu.",
    'hud.save_failed': "Hru sa nepodarilo uložiť. Skontroluj úložisko.",
    'hud.opening': "Brána sa otvára…",
    'obj.complete': "Prerušená expedícia · Voľný prieskum",
    'obj.passage': "Uvoľni tlak vody pod kamennou bránou",
    'obj.recording': "Preskúmaj záznam na zemi pri kamennej bráne",
    'obj.bridge': "Po dosadnutí mosta prejdi na druhú stranu",
    'obj.rig': "Upevni závažie na navijak vľavo od mosta",
    'obj.evacuate': "Otvor drevený výpust napravo na tomto brehu",
    'obj.pump': "Pri rieke nájdi čerpadlo na ľavej strane chodníka",
    'obj.signal': "Nalaď núdzový kanál na vysielačke",
    'action.door': "Odtok",
    'action.release': "Otvoriť výpust",
    'action.pump': "Vyrovnať tlak",
    'action.radio': "Ladiť signál",
    'ui.subtitle': 'FILMOVÁ 3D AKČNÁ ADVENTÚRA',
    'ui.chapter1': 'Kapitola 1: Prerušená expedícia',
    'ui.solo': 'NOVÁ EXPEDÍCIA (SOLO)',
    'ui.campaign': 'HLAVNÁ KAMPAŇ',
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
    'ui.ch1_done_title': "Prerušená expedícia · Za prahom",
    'ui.ch1_done_body': "Technik sa dostal zo šachty. Spoza kamennej brány prichádza prerušovaný signál spod reléovej stanice. Ďalšia stopa vedie do Strateného údolia.",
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
    'hud.rockslide_warn': "Zosuv! Vyhni sa miestam dopadu.",
    'obj.reach_camp_log': "Choď k vysielačke na stole vpravo od ohňa",
    'obj.cross_river': "Prejdi na druhý breh po skalách alebo cez brod",
    'obj.reach_gorge': "Podlez kmeň alebo ho obíď. Pokračuj k mostu.",
    'obj.find_weight': "Vpravo od mosta hľadaj pri lampáši závažie",
    'obj.reach_shelter': 'Preži zosuv a dostaň sa do kamenného úkrytu',
    'obj.finish_ch1': 'Prejdi za bránu k svetlu v chodbe',
    'clue.ward_memo.title': 'Odkaz Dr. Eleny Ward',
    'clue.ward_memo.text': '„Aktivácia hlavného kanála prebehla o 04:15. Senzory tlaku prudko stúpajú. Neinformujte vedenie, kým nepotvrdíme prvé merania.“',
    'clue.water_marks.title': 'Staroveké vodné značky',
    'clue.water_marks.text': "Tri rady rýh sa na okrajoch spájajú. Voda tiekla najprv doprava, potom doľava a opäť doprava.",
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
    'bow.refill':'Refill arrows', 'bow.full':'Quiver full · 8', 'bow.practice':'Target hit · Refill at the crate',
    'bow.pick':'Take bow',
    'bow.find':'Optional bow on the crate left of the radio.',
    'bow.help':'Crouch and choose Aim. A full ring gives longer range. Tap again to shoot.',
    'bow.aim':'Aim',
    'bow.fire':'Shoot',
    'bow.cancel':'Cancel',
    'bow.down':'Guard incapacitated',
    'bow.hit':'Hit · Guard briefly stunned · 1/2',
    'bow.miss':'No guard hit',
    'bow.empty':'Out of arrows',

    'slice.rockfall_approach':'Follow the trail to the rock shelter. The western route is covered.',
    'slice.rockfall_warning':'Rockfall! Take the covered trail on the left; shelter is beyond the fall.',
    'slice.rockfall_recorder':'Read tremor recorder',
    'slice.recorder_read':'Recorder: advance warning of falling rocks.',
    'slice.rockfall_shelter':'Inspect the safe shelter',
    'slice.intake_approach':'Find the underground water intake to the southeast',
    'slice.intake_divert':'Divert inlet',
    'slice.intake_drain':'Open drain',
    'slice.intake_divert_hint':'Divert the inlet using the left valve.',
    'slice.intake_drain_hint':'Open the drain using the right valve.',
    'slice.intake_wait':'Water is draining; wait for the gate to open.',
    'slice.intake_cross':'Cross the open gate and inspect the records.',
    'slice.intake_evidence':'Read intake records',
    'slice.intake_clue':'Intake records: measurements confirm a bedrock fault beneath the valley.',
    'slice.chapter_exit':'Finish chapter exploration',
    'slice.complete_body':'The technician is safe. Records from the sawmill, quarry and intake reveal a bedrock fault. You may continue exploring this development map.',
    'slice.explore':'Continue exploring',

    'slice.gorge_approach':'Find the damaged bridge in the gorge',
    'slice.gorge_brake':'Secure brake',
    'slice.gorge_hook':'Attach pulley line',
    'slice.gorge_cart':'Move cart',
    'slice.gorge_pulley':'Crank pulley',
    'slice.gorge_release':'Lower bridge',
    'slice.gorge_cross_cart':'Inspect far bank',
    'slice.gorge_cross_pulley':'Inspect far bank',
    'slice.gorge_brake_hint':'Secure the brake by the right post before moving the load.',
    'slice.gorge_choice':'Move the weight along the track or attach the pulley line.',
    'slice.gorge_follow':'Walk beside the cart until the weight reaches its stop.',
    'slice.gorge_crank':'Use the pulley and stay by it while the weight moves.',
    'slice.gorge_release_hint':'The weight has reached the stop. Use the lever by the bridge.',
    'slice.gorge_lowering':'The bridge is lowering. Stay clear of its path.',
    'slice.gorge_blocked':'Mechanism path blocked. Step away or restore the checkpoint.',
    'slice.gorge_cross_hint':'The bridge is secured. Cross and inspect the far bank.',
    'slice.gorge_cart_evidence':'Fresh rockfall marks lie beyond the bridge. Look for shelter beneath the cliff.',
    'slice.gorge_pulley_evidence':'A damaged trail beyond the bridge leads toward a rock shelter.',
    'slice.ridge_approach':'Find the yellow markers at the ridge ascent',
    'slice.ridge_climb':'Climb the three rock steps. Jump toward the yellow edge and mantle.',
    'slice.ridge_choice':'Choose: inspect the ridge markings or attach to the rope at the south edge.',
    'slice.ridge_survey':'Inspect geological markings on the ridge',
    'slice.quarry_survey':'Inspect the quarry markings',
    'slice.rope_attach':'Attach to rope',
    'slice.rope_release':'Detach rope',
    'slice.rope_end':'Use the stick up/down to move; detach on the solid landing.',
    'slice.rope_move':'Stick up = ascend, down = descend. Release it to stop.',
    'slice.rope_blocked':'Rope path blocked. Reverse or restore the checkpoint.',
    'slice.quarry_ridge':'The ridge markings reveal a fault in the rock leading toward the gorge.',
    'slice.quarry_rope_descent':'Survey marks in the quarry trace the fault below ground. The route leads toward the gorge.',
    'slice.climb':'Jump toward the yellow edge, then choose Climb Up.',
    'slice.temple':'ECLIPSE GATE',
    'slice.menu':'TEST · Full Chapter 1',
    'slice.back':'Back to original campaign',
    'slice.note':'Solo development route · temporary models. Follow yellow markers. Restart replaces only the test save.',
    'slice.new':'New run · Chapter 1',
    'slice.camp_radio':'Receive SOS',
    'slice.forest_high_trail':'High trail',
    'slice.forest_stream':'Ford',
    'slice.station_ladder':'Secure ladder',
    'slice.station_latch':'Open latch',
    'slice.station_assist':'Help technician',
    'slice.escort':'Lead the technician down the centre to the yellow bank marker',
    'slice.station_bank':'Bring to safety',
    'slice.done':'Chapter complete · Free exploration',
    'slice.evidence_office':'Delivery ledger: after the station closed, survey equipment was moved to the quarry beyond the ridge.',
    'slice.evidence_exterior_cache':'The cache holds a copy of the supply map. It marks a route over the ridge to the quarry.',
    'slice.mill_office':'Search sawmill office',
    'slice.mill_cache':'Check exterior cache',
    'slice.mill_noise':'Start generator',
    'slice.noise_active':'Generator noise draws patrol attention.',
    'melee.recover':'Recovering', 'melee.strike':'Strike', 'melee.dodge':'Dodge',
    'melee.hit':'Hit · Guard staggered', 'melee.miss':'Strike missed',
    'slice.defend':'Deflect attack',
    'slice.defend_hint':'Stand still to deflect or move to dodge.',
    'slice.defended':'Deflected. Face the guard to strike.',
    'slice.guard_alert':'A patrol spotted you. Retreat behind cover.',
    'slice.return_station':'Return to the flood station and rescue the technician.',
    'action.recorder':'Link sensor',
    'dlg.cache':'I left my seismic sensor west of the fallen tree. Look for its antenna.',
    'dlg.recorder':'I have a reading. I can mark the impacts before the rocks break loose.',
    'clue.recorder.title':'T-2 sensor · 03:52',
    'clue.recorder.text':'Tremors began 23 minutes before activation. A receipt confirms that Ward saw the warning.',
    'ui.evidence':'T-2 compared both logs. Ward acknowledged the warning at 03:52. Why did she open the channel at 04:15? The relay station may hold the answer.',

    'ui.gear':'Equipment',
    'ui.notes':'Clues',
    'action.anchor':'Tie rope',
    'obj.secure':'Secure the ladder to a solid anchor uphill on the bank',
    'hud.weak':'The post is split. Try the steel eye in the rock across the trail.',
    'dlg.line':'The ladder is loose! Two anchors uphill from the pump. Use the one that can take the load.',

    'clue.rescue.text': "The lights beyond the bridge came on after the slide. The team may have taken shelter in the mountains.",
    'clue.rescue.title': "Technician safe",
    'clue.sos.text': "A technician is trapped at the ladder in a flooded shaft. Balance the pump on the left and open the outlet on the right.",
    'clue.sos.title': "Distress call · T-2",
    'dlg.answer': "I picked up another transmitter. They’re calling from under the old relay station.",
    'dlg.deck': "It’s holding. That slope across the gorge is still moving.",
    'dlg.winch': "The cable is intact. We need equal tension on both drums.",
    'dlg.log': "There are markings on the rock to the right. A tree fell across the trail ahead.",
    'dlg.safe': "I’m out. I saw lights beyond the bridge. Someone is still there.",
    'dlg.release': "Pressure is down. Open the spillway across the trail!",
    'dlg.sos': "T-2 here. Water is up to the ladder. The ford pump is left of the trail!",
    'dlg.memo': "04:15. The slope gave way. We set the emergency band to the hour of the slide.",
    'hud.save_failed': "Save failed. Check device storage.",
    'hud.opening': "The door is opening…",
    'obj.complete': "Interrupted Expedition · Free exploration",
    'obj.passage': "Release the water pressure under the stone door",
    'obj.recording': "Read the recorder on the floor by the stone door",
    'obj.bridge': "Wait for the deck to settle, then cross the bridge",
    'obj.rig': "Rig the winch left of the bridge",
    'obj.evacuate': "Open the wooden spillway on the right of this bank",
    'obj.pump': "Find the pump left of the river trail",
    'obj.signal': "Tune the radio to the emergency channel",
    'action.door': "Drain",
    'action.release': "Open spillway",
    'action.pump': "Balance pump",
    'action.radio': "Tune radio",
    'ui.subtitle': 'CINEMATIC 3D ACTION ADVENTURE',
    'ui.chapter1': 'Chapter 1: Interrupted Expedition',
    'ui.solo': 'NEW EXPEDITION (SOLO)',
    'ui.campaign': 'MAIN CAMPAIGN',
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
    'ui.ch1_done_title': "Interrupted Expedition · Beyond the threshold",
    'ui.ch1_done_body': "The technician escaped the shaft. Beyond the door, a faint transmission comes from beneath the relay station. The trail leads into the Lost Valley.",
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
    'hud.rockslide_warn': "Rockslide! Avoid the marked impacts.",
    'obj.reach_camp_log': "Check the radio table right of the fire",
    'obj.cross_river': "Cross on the rocks or wade through the ford",
    'obj.reach_gorge': "Crouch under the log or go around it to the bridge",
    'obj.find_weight': "Find the weight by the lantern right of the bridge",
    'obj.reach_shelter': 'Survive the rockslide and reach the shelter',
    'obj.finish_ch1': 'Follow the light through the corridor',
    'clue.ward_memo.title': 'Dr. Elena Ward’s Memo',
    'clue.ward_memo.text': '“Main channel activation logged at 04:15. Pressure gauges spiking. Do not alert headquarters until baseline readings stabilize.”',
    'clue.water_marks.title': 'Ancient Water Markings',
    'clue.water_marks.text': "Three channels join at the edges. Water ran right, then left, then right again.",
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
