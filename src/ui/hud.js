import { CONFIG } from '../core/config.js';

export class UIController {
  constructor(loc, callbacks) {
    this.loc = loc;
    this.cb = callbacks;

    this.elMenu = document.getElementById('menu-screen');
    this.elHud = document.getElementById('hud-root');
    this.elObjective = document.getElementById('hud-objective');
    this.elHealthBar = document.getElementById('hud-health-fill');
    this.elNetBadge = document.getElementById('hud-net-badge');
    this.elPrompt = document.getElementById('hud-context-prompt');
    this.elPromptKey = document.getElementById('hud-prompt-key');
    this.elPromptText = document.getElementById('hud-prompt-text');
    this.elSubtitleBox = document.getElementById('hud-subtitle');
    this.elSubSpeaker = document.getElementById('sub-speaker');
    this.elSubText = document.getElementById('sub-text');
    this.elSkipBtn = document.getElementById('btn-skip-cinematic');
    this.elToast = document.getElementById('hud-toast');
    this.elDowned = document.getElementById('hud-downed');

    this.elTouchSlotA = document.getElementById('touch-slot-a');
    this.elTouchSlotB = document.getElementById('touch-slot-b');

    this.elSettings = document.getElementById('settings-modal');
    this.elJournal = document.getElementById('journal-modal');
    this.elPause = document.getElementById('pause-modal');
    this.elCh1Done = document.getElementById('chapter-done-modal');
    this.elBootError = document.getElementById('boot-error');

    this.elBtnContinue = document.getElementById('btn-continue');
    this.elRoomInput = document.getElementById('join-code-input');
    this.elRoomStatus = document.getElementById('menu-net-status');

    this._toastTimer = 0;
    this._bind();
  }

  _bind() {
    document.getElementById('btn-solo')?.addEventListener('click', () => this.cb.onStartSolo());
    this.elBtnContinue?.addEventListener('click', () => this.cb.onContinue());
    document.getElementById('btn-host')?.addEventListener('click', () => this.cb.onHost());
    document.getElementById('btn-join')?.addEventListener('click', () => this.cb.onJoin(this.elRoomInput?.value || ''));

    document.querySelectorAll('[data-protagonist]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-protagonist');
        this.setSelectedProtagonist(id);
        this.cb.onSelectProtagonist(id);
      });
    });

    document.getElementById('btn-open-settings')?.addEventListener('click', () => this.openModal('settings'));
    document.getElementById('btn-pause-settings')?.addEventListener('click', () => this.openModal('settings'));
    document.getElementById('btn-close-settings')?.addEventListener('click', () => this.elHud.classList.contains('hidden') ? this.closeModals() : this.openModal('pause'));
    document.getElementById('btn-hud-journal')?.addEventListener('click', () => this.cb.onToggleJournal());
    document.getElementById('btn-hud-pause')?.addEventListener('click', () => this.cb.onTogglePause());
    document.getElementById('btn-close-journal')?.addEventListener('click', () => this.cb.onResume());
    document.getElementById('btn-resume')?.addEventListener('click', () => this.cb.onResume());
    document.getElementById('btn-load-cp')?.addEventListener('click', () => this.cb.onLoadCheckpoint());
    document.getElementById('btn-main-menu')?.addEventListener('click', () => this.cb.onReturnMenu());
    document.getElementById('btn-ch1-menu')?.addEventListener('click', () => this.cb.onReturnMenu());
    this.elSkipBtn?.addEventListener('click', () => this.cb.onSkipCinematic());

    document.getElementById('setting-locale')?.addEventListener('change', (e) => this.cb.onSettingChange('locale', e.target.value));
    document.getElementById('setting-quality')?.addEventListener('change', (e) => this.cb.onSettingChange('quality', e.target.value));
    document.getElementById('setting-subsize')?.addEventListener('change', (e) => this.cb.onSettingChange('subtitleSize', e.target.value));
    document.getElementById('setting-sens')?.addEventListener('input', (e) => this.cb.onSettingChange('sensitivity', Number(e.target.value)));
    document.getElementById('setting-shake')?.addEventListener('change', (e) => this.cb.onSettingChange('cameraShake', e.target.checked));
    document.getElementById('setting-vol-music')?.addEventListener('input', (e) => this.cb.onSettingChange('volMusic', Number(e.target.value)));
    document.getElementById('setting-vol-sfx')?.addEventListener('input', (e) => this.cb.onSettingChange('volSfx', Number(e.target.value)));
    document.getElementById('setting-vol-dialogue')?.addEventListener('input', (e) => this.cb.onSettingChange('volDialogue', Number(e.target.value)));
  }

  applyLocalization() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = this.loc.t(el.getAttribute('data-i18n'));
    });
    if (this.elRoomInput) this.elRoomInput.placeholder = this.loc.t('ui.join_placeholder');
  }

  syncSettings(settings) {
    document.body.dataset.subSize = settings.subtitleSize || 'md';
    this.setSelectedProtagonist(settings.protagonist || 'mara');
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('setting-locale', settings.locale);
    setVal('setting-quality', settings.quality);
    setVal('setting-subsize', settings.subtitleSize);
    setVal('setting-sens', settings.sensitivity);
    setVal('setting-vol-music', settings.volMusic);
    setVal('setting-vol-sfx', settings.volSfx);
    setVal('setting-vol-dialogue', settings.volDialogue);
    const shakeEl = document.getElementById('setting-shake');
    if (shakeEl) shakeEl.checked = !!settings.cameraShake;
  }

  setSelectedProtagonist(id) {
    document.querySelectorAll('[data-protagonist]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-protagonist') === id);
    });
  }

  showMenu(hasSave) {
    document.body.classList.add('menu-live');
    this.elMenu.classList.remove('hidden');
    this.elHud.classList.add('hidden');
    this.closeModals();
    this.elBtnContinue?.classList.toggle('hidden', !hasSave);
  }

  showHUD() {
    document.body.classList.remove('menu-live');
    this.elMenu.classList.add('hidden');
    this.elHud.classList.remove('hidden');
    this.closeModals();
  }

  openModal(name) {
    this.closeModals();
    if (name === 'settings') this.elSettings.classList.remove('hidden');
    if (name === 'journal') this.elJournal.classList.remove('hidden');
    if (name === 'pause') this.elPause.classList.remove('hidden');
    if (name === 'ch1done') this.elCh1Done.classList.remove('hidden');
  }

  closeModals() {
    this.elSettings?.classList.add('hidden');
    this.elJournal?.classList.add('hidden');
    this.elPause?.classList.add('hidden');
    this.elCh1Done?.classList.add('hidden');
  }

  isAnyModalOpen() {
    return !this.elSettings.classList.contains('hidden') ||
      !this.elJournal.classList.contains('hidden') ||
      !this.elPause.classList.contains('hidden') ||
      !this.elCh1Done.classList.contains('hidden');
  }

  updateObjective(key) {
    if (this.elObjective) this.elObjective.textContent = this.loc.t(key);
  }

  updateHealth(hp) {
    if(this.lastHP===hp)return;
    this.lastHP=hp;
    const pct = Math.max(0, Math.min(100, (hp / CONFIG.player.maxHealth) * 100));
    if (this.elHealthBar) this.elHealthBar.style.width = `${pct}%`;
  }

  updateDowned(downed) {
    this.elDowned?.classList.toggle('hidden', !downed);
  }

  updateContext(resolved) {
    const {slotA:a,slotB:b,activePrompt:prompt}=resolved;
    const old=this.lastContext;
    if(old&&old.slotA.kind===a.kind&&old.slotB.kind===b.kind&&old.slotA.label===a.label&&old.slotB.label===b.label&&old.activePrompt?.id===prompt?.id)return;
    this.lastContext=resolved;
    if (resolved.activePrompt) {
      this.elPrompt.classList.remove('hidden');
      this.elPromptKey.textContent = resolved.slotA.keyHint || 'E';
      this.elPromptText.textContent = resolved.activePrompt.label;
    } else {
      this.elPrompt.classList.add('hidden');
    }

    if (this.elTouchSlotA) {
      this.elTouchSlotA.textContent = resolved.slotA.label;
      this.elTouchSlotA.dataset.kind = resolved.slotA.kind;
      this.elTouchSlotA.style.visibility=a.kind==='rope_none'?'hidden':'';
    }
    if (this.elTouchSlotB) {
      this.elTouchSlotB.textContent = resolved.slotB.label;
      this.elTouchSlotB.dataset.kind = resolved.slotB.kind;
      this.elTouchSlotB.style.visibility=b.kind==='rope_none'?'hidden':'';
    }
  }

  setSubtitle(sub, showSkip = false) {
    if (!sub) {
      this.elSubtitleBox.classList.add('hidden');
      this.elSkipBtn?.classList.add('hidden');
      return;
    }
    this.elSubSpeaker.textContent = sub.speaker || '';
    this.elSubText.textContent = sub.text || '';
    this.elSubtitleBox.classList.remove('hidden');
    this.elSkipBtn?.classList.toggle('hidden', !showSkip);
  }

  showToast(text, duration = 2.8) {
    if (!this.elToast) return;
    this.elToast.textContent = text;
    this.elToast.classList.remove('hidden');
    this._toastTimer = duration;
  }

  updateNetStatus(info) {
    if (this.elRoomStatus) {
      if (info.status === 'waiting') this.elRoomStatus.textContent = `Room: ${info.roomCode} (waiting...)`;
      else if (info.status === 'connecting') this.elRoomStatus.textContent = `Connecting ${info.roomCode}...`;
      else if (info.status === 'connected') this.elRoomStatus.textContent = `Co-op Connected (${info.roomCode})`;
      else if (info.status === 'disconnected') this.elRoomStatus.textContent = `Partner disconnected (${info.roomCode})`;
      else if (info.status === 'error') this.elRoomStatus.textContent = info.error || 'Connection error';
      else this.elRoomStatus.textContent = '';
    }
    if (this.elNetBadge) {
      if (info.status === 'connected') {
        this.elNetBadge.textContent = `CO-OP · ${info.roomCode}`;
        this.elNetBadge.classList.remove('hidden');
      } else if (info.status === 'waiting') {
        this.elNetBadge.textContent = `HOST · ${info.roomCode}`;
        this.elNetBadge.classList.remove('hidden');
      } else {
        this.elNetBadge.classList.add('hidden');
      }
    }
  }

  renderJournal(inventory) {
    this.cb.onDrawTrail();
    document.getElementById('field-objective').textContent=this.elObjective.textContent;
    const invEl = document.getElementById('journal-items');
    const cluesEl = document.getElementById('journal-clues');
    if (invEl) {
      invEl.innerHTML = '';
      for (const it of inventory.items.values()) {
        const li = document.createElement('li');
        li.textContent = `${this.loc.t(it.nameKey)} ×${it.qty}`;
        if (it.id === 'bandage' && this.cb.onUseBandage) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-secondary';
          btn.style.marginLeft = '8px';
          btn.style.padding = '3px 8px';
          btn.style.fontSize = '0.72rem';
          btn.textContent = this.loc.locale === 'sk' ? 'Použiť' : 'Use';
          btn.addEventListener('click', () => {
            this.cb.onUseBandage();
            this.renderJournal(inventory);
          });
          li.appendChild(btn);
        }
        invEl.appendChild(li);
      }
    }
    if (cluesEl) {
      cluesEl.innerHTML = '';
      if (inventory.clues.size === 0) {
        const p = document.createElement('p');
        p.className = 'muted';
        p.textContent = this.loc.locale === 'sk' ? 'Zatiaľ žiadne nájdené stopy.' : 'No clues discovered yet.';
        cluesEl.appendChild(p);
      } else {
        for (const c of [...inventory.clues.values()].reverse()) {
          const card = document.createElement('div');
          card.className = 'clue-card';
          const h = document.createElement('h4');
          h.textContent = this.loc.t(c.titleKey);
          const p = document.createElement('p');
          p.textContent = this.loc.t(c.textKey);
          card.appendChild(h);
          card.appendChild(p);
          cluesEl.appendChild(card);
        }
      }
    }
  }

  showBootError(message) {
    if (!this.elBootError) return;
    this.elBootError.textContent = message;
    this.elBootError.classList.remove('hidden');
  }

  tick(dt) {
    if (this._toastTimer > 0) {
      this._toastTimer -= dt;
      if (this._toastTimer <= 0) this.elToast?.classList.add('hidden');
    }
  }
}
