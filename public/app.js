(function () {
  const SERVER_URL = String(window.TUFA_SERVER_URL || '').trim().replace(/\/$/, '');
  const socket = SERVER_URL ? io(SERVER_URL) : io();
  const sound = window.TufaSound;
  const avatars = window.TufaAvatars;

  // Crisp inline Lucide icons (16px, stroke 1.5, currentColor)
  const ICONS = {
    volumeOn:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volumeOff:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
    key: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
    hash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>',
    clock:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    target:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    search:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    check:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    alert:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    close:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    sparkles:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M3 12h18"/><path d="m5.6 5.6 12.8 12.8"/><path d="m18.4 5.6-12.8 12.8"/></svg>',
  };

  const savedAvatar = localStorage.getItem('tufa_avatar');
  const appState = {
    roomState: null,
    selectedAvatar: avatars.has(savedAvatar) ? savedAvatar : 'fox',
    clockOffsetMs: 0,
    phaseDurationMs: 45000,
    lastPhaseKey: null,
    lanAddresses: [],
    port: 3000,
  };

  const screens = {
    home: document.getElementById('screen-home'),
    lobby: document.getElementById('screen-lobby'),
    writing: document.getElementById('screen-writing'),
    voting: document.getElementById('screen-voting'),
    reveal: document.getElementById('screen-reveal'),
    scoreboard: document.getElementById('screen-scoreboard'),
    finished: document.getElementById('screen-finished'),
  };

  const els = {
    topbarMeta: document.getElementById('topbar-meta'),
    soundToggle: document.getElementById('sound-toggle'),
    leaveRoomBtn: document.getElementById('leave-room-btn'),
    toastContainer: document.getElementById('toast-container'),

    // Home
    nameInput: document.getElementById('player-name-input'),
    avatarSelectedName: document.getElementById('avatar-selected-name'),
    avatarPicker: document.getElementById('avatar-picker'),
    createRoomBtn: document.getElementById('create-room-btn'),
    joinRoomForm: document.getElementById('join-room-form'),
    roomCodeInput: document.getElementById('room-code-input'),

    // Lobby
    lobbyRoomCode: document.getElementById('lobby-room-code'),
    copyCodeBtn: document.getElementById('copy-code-btn'),
    copyLinkBtn: document.getElementById('copy-link-btn'),
    lanHint: document.getElementById('lan-hint'),
    lobbyPlayerCount: document.getElementById('lobby-player-count'),
    lobbyPlayerList: document.getElementById('lobby-player-list'),
    lobbyMinNote: document.getElementById('lobby-min-note'),
    addBotBtn: document.getElementById('add-bot-btn'),
    settingsRoleTag: document.getElementById('settings-role-tag'),
    startGameBtn: document.getElementById('start-game-btn'),
    waitingHostBox: document.getElementById('waiting-host-box'),

    // Writing
    writingTimerBar: document.getElementById('writing-timer-bar'),
    writingTargetPill: document.getElementById('writing-target-pill'),
    writingQuestionText: document.getElementById('writing-question-text'),
    writingRoleBanner: document.getElementById('writing-role-banner'),
    writingFormCard: document.getElementById('writing-form-card'),
    writingAlert: document.getElementById('writing-alert'),
    answerForm: document.getElementById('answer-form'),
    answerInput: document.getElementById('answer-input'),
    answerCharCount: document.getElementById('answer-char-count'),
    submitAnswerBtn: document.getElementById('submit-answer-btn'),
    writingLockedBox: document.getElementById('writing-locked-box'),
    writingLockedAnswer: document.getElementById('writing-locked-answer'),
    writingStatusChips: document.getElementById('writing-status-chips'),

    // Voting
    votingTimerBar: document.getElementById('voting-timer-bar'),
    votingTargetPill: document.getElementById('voting-target-pill'),
    votingQuestionText: document.getElementById('voting-question-text'),
    votingRoleBanner: document.getElementById('voting-role-banner'),
    votingOptionsGrid: document.getElementById('voting-options-grid'),
    votingStatusChips: document.getElementById('voting-status-chips'),
    targetRevealBtn: document.getElementById('target-reveal-btn'),

    // Reveal
    revealVerdictBanner: document.getElementById('reveal-verdict-banner'),
    revealBluffBonus: document.getElementById('reveal-bluff-bonus'),
    revealRoundLabel: document.getElementById('reveal-round-label'),
    revealQuestionText: document.getElementById('reveal-question-text'),
    revealOptionsList: document.getElementById('reveal-options-list'),
    nextRoundBtn: document.getElementById('next-round-btn'),
    revealWaitingHost: document.getElementById('reveal-waiting-host'),

    // Scoreboard
    midScoreRoundLabel: document.getElementById('mid-score-round-label'),
    midScoreboard: document.getElementById('mid-scoreboard'),
    scoreboardNextBtn: document.getElementById('scoreboard-next-btn'),
    scoreboardWaitingHost: document.getElementById('scoreboard-waiting-host'),

    // Finished
    finishWinnerSub: document.getElementById('finish-winner-sub'),
    finishPodium: document.getElementById('finish-podium'),
    finishAwards: document.getElementById('finish-awards'),
    finishScoreboard: document.getElementById('finish-scoreboard'),
    playAgainBtn: document.getElementById('play-again-btn'),
    finishWaitingHost: document.getElementById('finish-waiting-host'),
  };

  // --- Utilities ---
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function renderAvatar(avatarId, size = 'md') {
    return avatars.render(avatarId, size);
  }

  function showToast(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    els.toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function saveSession(code, playerId) {
    sessionStorage.setItem('tufa_session', JSON.stringify({ code, playerId }));
  }

  function loadSession() {
    try {
      return JSON.parse(sessionStorage.getItem('tufa_session') || 'null');
    } catch {
      return null;
    }
  }

  function clearSession() {
    sessionStorage.removeItem('tufa_session');
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, node]) => {
      node.classList.toggle('hidden', key !== name);
    });
    els.leaveRoomBtn.classList.toggle('hidden', name === 'home');
  }

  function triggerShake(node) {
    node.classList.remove('shake');
    void node.offsetWidth;
    node.classList.add('shake');
  }

  // --- Confetti ---
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiPieces = [];
  let confettiAnimating = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function launchConfetti(count = 48) {
    const colors = ['#e6a825', '#f3ece0', '#4cc38a', '#d97257', '#aaa398'];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * confettiCanvas.width,
        y: -16 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.5 + Math.random() * 4,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.16,
        color: colors[i % colors.length],
        life: 1,
      });
    }
    if (!confettiAnimating) {
      confettiAnimating = true;
      requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.y < confettiCanvas.height + 24 && p.life > 0);
    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vrot;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
      confettiCtx.restore();
    }
    if (confettiPieces.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
      confettiAnimating = false;
    }
  }

  // --- Avatar Picker ---
  function renderAvatarPicker() {
    const current = avatars.get(appState.selectedAvatar);
    els.avatarSelectedName.textContent = current.label;
    els.avatarPicker.innerHTML = avatars.list
      .map(
        (av) => `
      <button
        type="button"
        class="avatar-choice ${av.id === appState.selectedAvatar ? 'selected' : ''}"
        data-avatar="${av.id}"
        aria-label="${av.label}"
        title="${av.label}"
      >
        ${avatars.render(av.id, 'md')}
      </button>`
      )
      .join('');
  }

  els.avatarPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('.avatar-choice');
    if (!btn) return;
    appState.selectedAvatar = btn.dataset.avatar;
    localStorage.setItem('tufa_avatar', appState.selectedAvatar);
    sound.pop();
    renderAvatarPicker();
  });

  // --- Sound Toggle ---
  function updateSoundIcon() {
    els.soundToggle.innerHTML = sound.muted ? ICONS.volumeOff : ICONS.volumeOn;
  }
  updateSoundIcon();
  els.soundToggle.addEventListener('click', () => {
    sound.toggleMute();
    updateSoundIcon();
    if (!sound.muted) sound.pop();
  });

  // --- Home Handlers ---
  const savedName = localStorage.getItem('tufa_name');
  if (savedName) els.nameInput.value = savedName;

  const urlParams = new URLSearchParams(window.location.search);
  const inviteCode = urlParams.get('oda');
  if (inviteCode) {
    els.roomCodeInput.value = inviteCode.toUpperCase().slice(0, 4);
  }

  els.roomCodeInput.addEventListener('input', () => {
    els.roomCodeInput.value = els.roomCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  });

  function persistProfile() {
    const name = els.nameInput.value.trim();
    if (name) localStorage.setItem('tufa_name', name);
    return name;
  }

  els.createRoomBtn.addEventListener('click', () => {
    const name = persistProfile();
    if (!name) {
      showToast('Önce bir takma ad yaz', 'error');
      els.nameInput.focus();
      return;
    }
    sound.pop();
    socket.emit('room:create', { name, avatar: appState.selectedAvatar }, (res) => {
      if (!res || !res.ok) {
        sound.buzz();
        showToast(res?.message || 'Oda kurulamadı', 'error');
        return;
      }
      saveSession(res.code, res.playerId);
      handleStateUpdate(res.state);
      showToast(`Oda ${res.code} kuruldu`, 'success');
    });
  });

  els.joinRoomForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = persistProfile();
    const code = els.roomCodeInput.value.trim().toUpperCase();
    if (!name) {
      showToast('Önce bir takma ad yaz', 'error');
      els.nameInput.focus();
      return;
    }
    if (code.length < 4) {
      showToast('4 harfli oda kodunu gir', 'error');
      els.roomCodeInput.focus();
      return;
    }
    sound.pop();
    socket.emit('room:join', { code, name, avatar: appState.selectedAvatar }, (res) => {
      if (!res || !res.ok) {
        sound.buzz();
        showToast(res?.message || 'Odaya katılınamadı', 'error');
        return;
      }
      saveSession(res.code, res.playerId);
      handleStateUpdate(res.state);
      showToast(`Oda ${res.code} odasına katıldın`, 'success');
    });
  });

  // --- Leave Room ---
  function leaveRoom() {
    socket.emit('room:leave', {}, () => {
      clearSession();
      appState.roomState = null;
      appState.lastPhaseKey = null;
      els.topbarMeta.innerHTML = '';
      showScreen('home');
    });
  }
  els.leaveRoomBtn.addEventListener('click', leaveRoom);

  // --- Lobby Handlers ---
  els.copyCodeBtn.addEventListener('click', async () => {
    if (!appState.roomState) return;
    try {
      await navigator.clipboard.writeText(appState.roomState.code);
      sound.pop();
      showToast(`Oda kodu (${appState.roomState.code}) kopyalandı`, 'success');
    } catch {
      showToast(`Oda kodu: ${appState.roomState.code}`, 'info');
    }
  });

  els.copyLinkBtn.addEventListener('click', async () => {
    if (!appState.roomState) return;
    const url = `${window.location.origin}/?oda=${appState.roomState.code}`;
    try {
      await navigator.clipboard.writeText(url);
      sound.pop();
      showToast('Davet linki kopyalandı', 'success');
    } catch {
      showToast(url, 'info');
    }
  });

  els.addBotBtn.addEventListener('click', () => {
    sound.pop();
    socket.emit('room:addBot', {}, (res) => {
      if (!res?.ok) showToast(res?.message || 'Bot eklenemedi', 'error');
    });
  });

  document.querySelectorAll('.chip-group').forEach((group) => {
    group.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip || chip.disabled) return;
      const key = group.dataset.setting;
      const val = Number(chip.dataset.value);
      sound.pop();
      socket.emit('room:settings', { [key]: val }, (res) => {
        if (!res?.ok) showToast(res?.message || 'Ayar güncellenemedi', 'error');
      });
    });
  });

  els.startGameBtn.addEventListener('click', () => {
    sound.pop();
    socket.emit('game:start', {}, (res) => {
      if (!res?.ok) {
        sound.buzz();
        showToast(res?.message || 'Oyun başlatılamadı', 'error');
      }
    });
  });

  // --- Writing Handlers ---
  els.answerInput.addEventListener('input', () => {
    els.answerCharCount.textContent = `${els.answerInput.value.length}/80`;
  });

  els.answerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = els.answerInput.value.trim();
    if (!text) {
      sound.buzz();
      triggerShake(els.writingFormCard);
      return;
    }

    els.submitAnswerBtn.disabled = true;
    socket.emit('round:submitAnswer', { text }, (res) => {
      els.submitAnswerBtn.disabled = false;
      if (!res || !res.ok) {
        sound.buzz();
        const msg = res?.message || 'Cevap gönderilemedi';
        els.writingAlert.innerHTML = `${ICONS.alert}<span>${escapeHtml(msg)}</span>`;
        els.writingAlert.classList.remove('hidden');
        triggerShake(els.writingFormCard);
        showToast(msg, 'error');
        els.answerInput.select();
        els.answerInput.focus();
        return;
      }
      sound.pop();
      els.writingAlert.classList.add('hidden');
    });
  });

  els.targetRevealBtn.addEventListener('click', () => {
    sound.pop();
    socket.emit('round:revealNow', {}, (res) => {
      if (!res?.ok) showToast(res?.message || 'Sonuçlar açılamadı', 'error');
    });
  });

  // --- Reveal / Scoreboard / Finish Handlers ---
  function advanceRound() {
    sound.pop();
    socket.emit('round:next', {}, (res) => {
      if (!res?.ok) showToast(res?.message || 'İlerlenemedi', 'error');
    });
  }

  els.nextRoundBtn.addEventListener('click', advanceRound);
  els.scoreboardNextBtn.addEventListener('click', advanceRound);

  els.playAgainBtn.addEventListener('click', () => {
    sound.pop();
    socket.emit('game:playAgain', {}, (res) => {
      if (!res?.ok) showToast(res?.message || 'Lobiye dönülemedi', 'error');
    });
  });

  // --- Rendering ---
  function renderTopbar(state) {
    if (!state) {
      els.topbarMeta.innerHTML = '';
      return;
    }
    const parts = [`<span class="meta-item">${ICONS.key}<span>${escapeHtml(state.code)}</span></span>`];
    if (state.phase !== 'lobby' && state.roundNumber > 0) {
      parts.push(
        `<span class="meta-item">${ICONS.hash}<span>${pad2(state.roundNumber)} / ${pad2(state.totalRounds)}</span></span>`
      );
    }
    if (state.phaseEndsAt && (state.phase === 'writing' || state.phase === 'voting')) {
      parts.push(`<span class="meta-item meta-timer" id="topbar-timer">${ICONS.clock}<span>-- sn</span></span>`);
    }
    els.topbarMeta.innerHTML = parts.join('');
  }

  function renderLobby(state) {
    els.lobbyRoomCode.innerHTML = state.code
      .split('')
      .map((ch) => `<span class="keycap">${escapeHtml(ch)}</span>`)
      .join('');
    els.lobbyPlayerCount.textContent = `${state.players.length} / 12`;

    if (appState.lanAddresses.length > 0 && window.location.hostname === 'localhost') {
      const lanUrl = `http://${appState.lanAddresses[0]}:${appState.port}/?oda=${state.code}`;
      els.lanHint.innerHTML = `Aynı Wi-Fi bağlantısı: <code>${escapeHtml(lanUrl)}</code>`;
      els.lanHint.classList.remove('hidden');
    } else {
      els.lanHint.classList.add('hidden');
    }

    els.addBotBtn.classList.toggle('hidden', !state.isHost);
    els.settingsRoleTag.textContent = state.isHost ? 'Kurucu' : 'Salt okunur';

    els.lobbyPlayerList.innerHTML = state.players
      .map((p) => {
        const isSelf = p.id === state.selfId;
        const canKick = state.isHost && !isSelf;
        return `
          <div class="player-row ${isSelf ? 'is-self' : ''} ${!p.connected && !p.isBot ? 'disconnected' : ''}">
            <div class="player-ident">
              ${renderAvatar(p.avatar, 'md')}
              <div class="player-name">${escapeHtml(p.name)}</div>
            </div>
            <div class="player-badges">
              ${p.isHost ? '<span class="status-tag tag-accent">Kurucu</span>' : ''}
              ${p.isBot ? '<span class="status-tag tag-muted">Bot</span>' : ''}
              ${isSelf ? '<span class="status-tag">Sen</span>' : ''}
              ${canKick ? `<button class="kick-btn" data-kick="${p.id}" title="Odadan çıkar" aria-label="Odadan çıkar">${ICONS.close}</button>` : ''}
            </div>
          </div>
        `;
      })
      .join('');

    els.lobbyPlayerList.querySelectorAll('.kick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        socket.emit('room:kick', { targetPlayerId: btn.dataset.kick });
      });
    });

    const missing = Math.max(0, state.minPlayers - state.players.length);
    if (missing > 0) {
      els.lobbyMinNote.textContent = `Başlamak için en az ${missing} oyuncu daha gerekli. Tek başına denemek için test botu ekleyebilirsin.`;
    } else {
      els.lobbyMinNote.textContent = 'Masa hazır, kurucu oyunu başlatabilir.';
    }

    document.querySelectorAll('.chip-group').forEach((group) => {
      const key = group.dataset.setting;
      const currentVal = state.settings[key];
      group.querySelectorAll('.chip').forEach((chip) => {
        chip.classList.toggle('active', Number(chip.dataset.value) === currentVal);
        chip.disabled = !state.isHost;
      });
    });

    els.startGameBtn.classList.toggle('hidden', !state.isHost);
    els.startGameBtn.disabled = state.players.length < state.minPlayers;
    els.waitingHostBox.classList.toggle('hidden', state.isHost);
  }

  function renderWriting(state, isNewPhase) {
    const r = state.round;
    els.writingTargetPill.innerHTML = `${renderAvatar(r.targetAvatar, 'sm')} <span>Soru hedefi: ${escapeHtml(r.targetName)}</span>`;
    els.writingQuestionText.textContent = r.questionText;

    if (r.isTarget) {
      els.writingRoleBanner.className = 'role-strip role-target';
      els.writingRoleBanner.innerHTML = `
        ${ICONS.target}
        <div><strong>Sıra sende.</strong> Gerçek cevabını yaz. Sistem bunu doğru cevap kabul edecek ve tüm cevapları küçük harfe çevirecek.</div>
      `;
      els.submitAnswerBtn.textContent = 'Gerçek cevabı kilitle';
    } else {
      els.writingRoleBanner.className = 'role-strip role-bluffer';
      els.writingRoleBanner.innerHTML = `
        ${ICONS.edit}
        <div><strong>Yalan uydur.</strong> ${escapeHtml(r.targetName)} yazmış gibi inandırıcı bir cevap gir. Gerçek cevabı tutturursan sistem engeller.</div>
      `;
      els.submitAnswerBtn.textContent = 'Yalanı kilitle';
    }

    if (isNewPhase) {
      els.answerInput.value = '';
      els.answerCharCount.textContent = '0/80';
      els.answerInput.placeholder = r.placeholder ? r.placeholder.toLocaleLowerCase('tr-TR') : 'Cevabın';
      els.writingAlert.classList.add('hidden');
      setTimeout(() => {
        if (!r.mySubmitted) els.answerInput.focus();
      }, 80);
    }

    if (r.collisionNotice && !r.mySubmitted) {
      els.writingAlert.innerHTML = `${ICONS.alert}<span>${escapeHtml(r.collisionNotice)}</span>`;
      els.writingAlert.classList.remove('hidden');
    }

    els.answerForm.classList.toggle('hidden', r.mySubmitted);
    els.writingLockedBox.classList.toggle('hidden', !r.mySubmitted);
    if (r.mySubmitted) {
      els.writingLockedAnswer.textContent = r.myAnswerText || '';
    }

    const submittedSet = new Set(r.submittedIds);
    els.writingStatusChips.innerHTML = state.players
      .map((p) => {
        const done = submittedSet.has(p.id);
        return `
          <div class="status-row ${done ? 'done' : ''}">
            <div class="status-row-left">
              ${renderAvatar(p.avatar, 'sm')}
              <span>${escapeHtml(p.name)}</span>
            </div>
            <span class="status-dot ${done ? 'dot-positive' : ''}" title="${done ? 'Hazır' : 'Yazıyor'}"></span>
          </div>
        `;
      })
      .join('');
  }

  function renderVoting(state) {
    const r = state.round;
    els.votingTargetPill.innerHTML = `${renderAvatar(r.targetAvatar, 'sm')} <span>${escapeHtml(r.targetName)} hakkında</span>`;
    els.votingQuestionText.textContent = r.questionText;

    if (r.isTarget) {
      if (r.allVoted) {
        els.votingRoleBanner.className = 'role-strip role-target';
        els.votingRoleBanner.innerHTML = `
          ${ICONS.check}
          <div><strong>Herkes oy verdi.</strong> Şıkları incelediysen aşağıdan sonuçları açabilirsin (süre bitince otomatik açılır).</div>
        `;
      } else {
        els.votingRoleBanner.className = 'role-strip';
        els.votingRoleBanner.innerHTML = `
          ${ICONS.eye}
          <div><strong>İzleme modu.</strong> Arkadaşların senin gerçek cevabını bulmaya çalışıyor. Şıkları aşağıdan takip edebilirsin.</div>
        `;
      }
    } else if (r.allVoted) {
      els.votingRoleBanner.className = 'role-strip role-target';
      els.votingRoleBanner.innerHTML = `
        ${ICONS.check}
        <div><strong>Herkes oy verdi.</strong> ${escapeHtml(r.targetName)} şıkları inceliyor, sonuçlar birazdan açılacak.</div>
      `;
    } else if (r.myVoteOptionId) {
      els.votingRoleBanner.className = 'role-strip role-target';
      els.votingRoleBanner.innerHTML = `
        ${ICONS.check}
        <div><strong>Oyun kilitlendi.</strong> Diğer oyuncuların seçimi bekleniyor.</div>
      `;
    } else {
      els.votingRoleBanner.className = 'role-strip role-bluffer';
      els.votingRoleBanner.innerHTML = `
        ${ICONS.search}
        <div><strong>Gerçeği bul.</strong> ${escapeHtml(r.targetName)} tarafından yazılan gerçek cevabı seç, arkadaşlarının yalanına düşme.</div>
      `;
    }

    const canRevealNow = Boolean(r.allVoted) && (r.isTarget || state.isHost);
    els.targetRevealBtn.classList.toggle('hidden', !canRevealNow);

    const oddCount = r.options.length % 2 === 1;
    els.votingOptionsGrid.innerHTML = r.options
      .map((opt, idx) => {
        const isSelected = r.myVoteOptionId === opt.id;
        const disabled = r.isTarget || Boolean(r.myVoteOptionId) || opt.isMine;
        const spanFull = oddCount && idx === r.options.length - 1;
        return `
          <button
            type="button"
            class="option-card ${isSelected ? 'selected' : ''} ${opt.isMine ? 'is-mine' : ''} ${spanFull ? 'span-full' : ''}"
            data-option-id="${opt.id}"
            ${disabled ? 'disabled' : ''}
          >
            <div class="option-card-head">
              <span class="paper-index">${pad2(idx + 1)}</span>
              ${opt.isMine ? '<span class="paper-tag">Senin kartın</span>' : ''}
              ${isSelected ? '<span class="paper-tag paper-tag-real">Seçimin</span>' : ''}
            </div>
            <span class="option-text">${escapeHtml(opt.text)}</span>
            ${opt.isMine ? '<span class="option-note">Seçilemez</span>' : ''}
          </button>
        `;
      })
      .join('');

    els.votingOptionsGrid.querySelectorAll('.option-card:not(:disabled)').forEach((card) => {
      card.addEventListener('click', () => {
        sound.pop();
        socket.emit('round:vote', { optionId: card.dataset.optionId }, (res) => {
          if (!res?.ok) {
            sound.buzz();
            showToast(res?.message || 'Oy gönderilemedi', 'error');
          }
        });
      });
    });

    const votedSet = new Set(r.votedIds);
    els.votingStatusChips.innerHTML = state.players
      .filter((p) => p.id !== r.targetId)
      .map((p) => {
        const done = votedSet.has(p.id);
        return `
          <div class="status-row ${done ? 'done' : ''}">
            <div class="status-row-left">
              ${renderAvatar(p.avatar, 'sm')}
              <span>${escapeHtml(p.name)}</span>
            </div>
            <span class="status-dot ${done ? 'dot-positive' : ''}" title="${done ? 'Oy verdi' : 'Düşünüyor'}"></span>
          </div>
        `;
      })
      .join('');
  }

  function renderReveal(state, isNewPhase) {
    const r = state.round;
    const v = r.myVerdict;

    if (v) {
      els.revealVerdictBanner.className = `verdict-panel ${v.outcome}`;
      els.revealVerdictBanner.innerHTML = `
        <div>
          <div class="verdict-title">${escapeHtml(v.headline)}</div>
          <div class="verdict-detail">${escapeHtml(v.detail)}</div>
        </div>
        <div class="verdict-right">
          ${v.outcome === 'tufalandin' ? '<span class="stamp-verdict" aria-hidden="true">TUFALANDIN</span>' : ''}
          ${v.totalRoundPoints > 0 ? `<div class="verdict-points">+${v.totalRoundPoints} puan</div>` : ''}
        </div>
      `;

      if (v.fooledNames && v.fooledNames.length > 0) {
        els.revealBluffBonus.innerHTML = `<span><strong>Tufa ustası:</strong> ${escapeHtml(v.fooledNames.join(', '))} senin yalanını seçti</span><span class="mono-meta" style="color: var(--accent)">+${v.pointsFromBluffs} puan</span>`;
        els.revealBluffBonus.classList.remove('hidden');
      } else {
        els.revealBluffBonus.classList.add('hidden');
      }

      if (isNewPhase) {
        if (v.outcome === 'tufalandin') {
          sound.tufalandin();
          triggerShake(els.revealVerdictBanner);
        } else if (v.outcome === 'correct' || (v.fooledNames && v.fooledNames.length > 0)) {
          sound.correct();
          launchConfetti(32);
        } else {
          sound.pop();
        }
      }
    }

    els.revealRoundLabel.textContent = `Soru ${pad2(r.number)} / ${pad2(state.totalRounds)}`;
    els.revealQuestionText.textContent = r.questionText;

    const oddReveal = r.options.length % 2 === 1;
    els.revealOptionsList.innerHTML = r.options
      .map((opt, idx) => {
        const hasVictims = !opt.isReal && opt.voters.length > 0;
        const spanFull = oddReveal && idx === r.options.length - 1;
        const stampHtml = opt.isReal
          ? '<span class="inline-stamp stamp-real" aria-hidden="true">GERÇEK</span>'
          : hasVictims
          ? '<span class="inline-stamp stamp-tufa" aria-hidden="true">TUFA</span>'
          : '<span class="paper-tag">Blöf</span>';

        const pointsTag =
          !opt.isReal && hasVictims
            ? `<span class="paper-tag paper-tag-tufa">+${opt.voters.length * 500}</span>`
            : '';

        const voterHtml =
          opt.voters.length > 0
            ? opt.voters
                .map(
                  (voter) =>
                    `<span class="voter-tag">${renderAvatar(voter.avatar, 'sm')} ${escapeHtml(voter.name)}</span>`
                )
                .join('')
            : '<span class="paper-index">0 oy</span>';

        return `
          <div class="paper-card reveal-card ${opt.isReal ? 'is-real' : ''} ${hasVictims ? 'has-victims' : ''} ${spanFull ? 'span-full' : ''}">
            <div class="reveal-card-top">
              <div class="reveal-card-top-left">
                <span class="paper-index">${pad2(idx + 1)}</span>
                ${pointsTag}
              </div>
              ${stampHtml}
            </div>
            <div class="reveal-answer-text">${escapeHtml(opt.text)}</div>
            <div class="reveal-card-meta">
              <span class="author-inline">
                ${renderAvatar(opt.authorAvatar, 'sm')}
                <span>${escapeHtml(opt.authorName)}</span>
              </span>
              <div class="voter-pills">${voterHtml}</div>
            </div>
          </div>
        `;
      })
      .join('');

    els.nextRoundBtn.classList.toggle('hidden', !state.isHost);
    els.nextRoundBtn.textContent = r.isLastRound ? 'Final sonuçlarını gör' : 'Puan durumunu gör';
    els.revealWaitingHost.classList.toggle('hidden', state.isHost);
    els.revealWaitingHost.textContent = r.isLastRound
      ? 'Oda kurucusunun final sonuçlarını açması bekleniyor'
      : 'Oda kurucusunun puan durumuna geçmesi bekleniyor';
  }

  function renderScoreboardScreen(state) {
    const r = state.round;
    els.midScoreRoundLabel.textContent = `Soru ${pad2(r.number)} / ${pad2(state.totalRounds)} tamamlandı`;

    const maxScore = Math.max(1, ...state.players.map((p) => p.score));
    els.midScoreboard.innerHTML = state.players
      .map((p, idx) => {
        const delta = r.roundPoints ? r.roundPoints[p.id] || 0 : 0;
        const ratio = Math.max(0.04, p.score / maxScore);
        return `
          <div class="score-row ${p.id === state.selfId ? 'is-self' : ''}">
            <div class="score-row-main">
              <div class="score-left">
                <span class="rank-num">${pad2(idx + 1)}</span>
                ${renderAvatar(p.avatar, 'sm')}
                <span class="player-name">${escapeHtml(p.name)}</span>
              </div>
              <div class="score-right">
                ${delta > 0 ? `<span class="round-delta">+${delta}</span>` : ''}
                <span class="score-val">${p.score}</span>
              </div>
            </div>
            <div class="score-bar-track">
              <div class="score-bar-fill" style="transform: scaleX(${ratio.toFixed(3)})"></div>
            </div>
          </div>
        `;
      })
      .join('');

    els.scoreboardNextBtn.classList.toggle('hidden', !state.isHost);
    els.scoreboardNextBtn.textContent = r.isLastRound ? 'Final sonuçlarını gör' : 'Sonraki soruya geç';
    els.scoreboardWaitingHost.classList.toggle('hidden', state.isHost);
  }

  function renderFinished(state, isNewPhase) {
    if (isNewPhase) {
      sound.fanfare();
      launchConfetti(64);
    }

    const winner = state.players[0];
    els.finishWinnerSub.textContent = winner
      ? `${winner.name}, ${winner.score} puanla birinci oldu`
      : 'Final sonuçları';

    const top3 = state.players.slice(0, 3);
    els.finishPodium.innerHTML = top3
      .map(
        (p, idx) => `
      <div class="podium-slot place-${idx + 1}">
        <span class="podium-rank">${pad2(idx + 1)}. sıra</span>
        <div class="podium-person">
          ${renderAvatar(p.avatar, 'md')}
          <span class="podium-name">${escapeHtml(p.name)}</span>
        </div>
        <div class="podium-score">${p.score} puan</div>
      </div>`
      )
      .join('');

    els.finishAwards.innerHTML = (state.awards || [])
      .map(
        (a) => `
      <div class="award-card">
        <div class="award-head">
          ${ICONS[a.icon] || ICONS.sparkles}
          <span>${escapeHtml(a.title)}</span>
        </div>
        <div class="award-winner">
          ${renderAvatar(a.playerAvatar, 'sm')}
          <span>${escapeHtml(a.playerName)}</span>
        </div>
        <div class="award-desc">${escapeHtml(a.desc)}</div>
      </div>`
      )
      .join('');

    renderScoreboard(els.finishScoreboard, state.players, state.selfId, null);

    els.playAgainBtn.classList.toggle('hidden', !state.isHost);
    els.finishWaitingHost.classList.toggle('hidden', state.isHost);
  }

  function renderScoreboard(container, players, selfId, roundPoints) {
    container.innerHTML = players
      .map((p, idx) => {
        const delta = roundPoints ? roundPoints[p.id] || 0 : 0;
        return `
          <div class="score-row ${p.id === selfId ? 'is-self' : ''}">
            <div class="score-left">
              <span class="rank-num">${pad2(idx + 1)}</span>
              ${renderAvatar(p.avatar, 'sm')}
              <span class="player-name">${escapeHtml(p.name)}</span>
            </div>
            <div class="score-right">
              ${delta > 0 ? `<span class="round-delta">+${delta}</span>` : ''}
              <span class="score-val">${p.score}</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function handleStateUpdate(state) {
    if (!state) return;
    appState.roomState = state;
    if (state.serverNow) {
      appState.clockOffsetMs = state.serverNow - Date.now();
    }

    const phaseKey = `${state.phase}:${state.roundNumber}`;
    const isNewPhase = phaseKey !== appState.lastPhaseKey;
    appState.lastPhaseKey = phaseKey;

    if (isNewPhase) {
      if (state.phase === 'writing') {
        appState.phaseDurationMs = state.settings.writeSeconds * 1000;
      } else if (state.phase === 'voting') {
        appState.phaseDurationMs = state.settings.voteSeconds * 1000;
      }
    }

    renderTopbar(state);
    showScreen(state.phase);

    if (state.phase === 'lobby') renderLobby(state);
    if (state.phase === 'writing') renderWriting(state, isNewPhase);
    if (state.phase === 'voting') renderVoting(state);
    if (state.phase === 'reveal') renderReveal(state, isNewPhase);
    if (state.phase === 'scoreboard') renderScoreboardScreen(state);
    if (state.phase === 'finished') renderFinished(state, isNewPhase);
  }

  // --- Live Countdown Loop ---
  setInterval(() => {
    const state = appState.roomState;
    if (!state || !state.phaseEndsAt) return;
    if (state.phase !== 'writing' && state.phase !== 'voting') return;

    const nowServer = Date.now() + appState.clockOffsetMs;
    const remainingMs = Math.max(0, state.phaseEndsAt - nowServer);
    const secs = Math.ceil(remainingMs / 1000);
    const ratio = Math.min(1, Math.max(0, remainingMs / Math.max(1000, appState.phaseDurationMs)));
    const urgent = secs <= 10;

    const timerPill = document.getElementById('topbar-timer');
    if (timerPill) {
      timerPill.innerHTML = `${ICONS.clock}<span>${secs} sn</span>`;
      timerPill.classList.toggle('urgent', urgent);
    }

    const bar = state.phase === 'writing' ? els.writingTimerBar : els.votingTimerBar;
    if (bar) {
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      bar.classList.toggle('urgent', urgent);
    }
  }, 200);

  // --- Socket Listeners ---
  socket.on('room:state', (state) => {
    handleStateUpdate(state);
  });

  socket.on('room:toast', ({ message, type }) => {
    showToast(message, type || 'info');
  });

  socket.on('round:answerRejected', ({ message }) => {
    sound.buzz();
    const msg = message || 'Doğru cevabı yazdınız. Lütfen başka bir cevap yazınız';
    els.writingAlert.innerHTML = `${ICONS.alert}<span>${escapeHtml(msg)}</span>`;
    els.writingAlert.classList.remove('hidden');
    els.answerForm.classList.remove('hidden');
    els.writingLockedBox.classList.add('hidden');
    els.answerInput.value = '';
    els.answerCharCount.textContent = '0/80';
    triggerShake(els.writingFormCard);
    els.answerInput.focus();
    showToast(msg, 'error');
  });

  socket.on('room:kicked', ({ message }) => {
    sound.buzz();
    clearSession();
    appState.roomState = null;
    showScreen('home');
    showToast(message || 'Odadan çıkarıldın', 'error');
  });

  socket.on('connect', () => {
    const sess = loadSession();
    if (sess && sess.code && sess.playerId && !appState.roomState) {
      socket.emit('room:join', { code: sess.code, playerId: sess.playerId }, (res) => {
        if (res && res.ok) {
          handleStateUpdate(res.state);
        } else {
          clearSession();
        }
      });
    }
  });

  renderAvatarPicker();
  fetch(`${SERVER_URL}/api/meta`)
    .then((r) => r.json())
    .then((meta) => {
      appState.lanAddresses = meta.lanAddresses || [];
      appState.port = meta.port || 3000;
    })
    .catch(() => {});
})();
