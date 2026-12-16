(() => {
  'use strict';

  // ==================== FELT PUPPET AVATARS ====================
  const AVATARS = [
    { id: 'bear', name: '小熊', main: '#d48d53', ear: '#b8723d', inner: '#f3caa2', belly: '#fae3c6' },
    { id: 'bunny', name: '兔兔', main: '#f6ede0', ear: '#e5d4be', inner: '#f4b4bd', belly: '#fffaf3' },
    { id: 'cat', name: '橘猫', main: '#f09e52', ear: '#d98134', inner: '#ffd1a6', belly: '#fff1dd' },
    { id: 'fox', name: '狐狸', main: '#de673b', ear: '#b64823', inner: '#f9d3b8', belly: '#fff3e6' },
    { id: 'frog', name: '蛙蛙', main: '#7bb66c', ear: '#5d954f', inner: '#b9dfae', belly: '#dff2d3' },
    { id: 'shiba', name: '柴犬', main: '#e2a957', ear: '#be8436', inner: '#fae0b9', belly: '#fff5e4' },
    { id: 'penguin', name: '企鹅', main: '#5d7b9b', ear: '#435d7a', inner: '#a5bdd6', belly: '#f7fbff' },
    { id: 'sheep', name: '小羊', main: '#efe8dd', ear: '#c5b8a7', inner: '#e6c8ba', belly: '#fffdf9' }
  ];

  function renderPuppetSVG(avatarId, exploded = false, withMysteryCard = false) {
    const av = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
    const main = exploded ? '#6f6560' : av.main;
    const ear = exploded ? '#544b47' : av.ear;
    const inner = exploded ? '#8b817c' : av.inner;
    const belly = exploded ? '#918781' : av.belly;

    let earsMarkup = '';
    if (avatarId === 'bunny') {
      earsMarkup = `
        <ellipse cx="32" cy="24" rx="10" ry="20" transform="rotate(-12 32 24)" fill="${main}" stroke="${ear}" stroke-width="2"/>
        <ellipse cx="32" cy="25" rx="5" ry="13" transform="rotate(-12 32 25)" fill="${inner}"/>
        <ellipse cx="68" cy="24" rx="10" ry="20" transform="rotate(12 68 24)" fill="${main}" stroke="${ear}" stroke-width="2"/>
        <ellipse cx="68" cy="25" rx="5" ry="13" transform="rotate(12 68 25)" fill="${inner}"/>
      `;
    } else if (avatarId === 'cat' || avatarId === 'fox' || avatarId === 'shiba') {
      earsMarkup = `
        <polygon points="18,46 25,18 44,36" fill="${main}" stroke="${ear}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="24,42 28,25 39,36" fill="${inner}"/>
        <polygon points="82,46 75,18 56,36" fill="${main}" stroke="${ear}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="76,42 72,25 61,36" fill="${inner}"/>
      `;
    } else if (avatarId === 'frog') {
      earsMarkup = `
        <circle cx="31" cy="34" r="12" fill="${main}" stroke="${ear}" stroke-width="2"/>
        <circle cx="69" cy="34" r="12" fill="${main}" stroke="${ear}" stroke-width="2"/>
      `;
    } else if (avatarId === 'penguin') {
      earsMarkup = `
        <ellipse cx="18" cy="68" rx="8" ry="16" transform="rotate(18 18 68)" fill="${ear}"/>
        <ellipse cx="82" cy="68" rx="8" ry="16" transform="rotate(-18 82 68)" fill="${ear}"/>
      `;
    } else if (avatarId === 'sheep') {
      earsMarkup = `
        <circle cx="24" cy="48" r="11" fill="${ear}"/>
        <circle cx="76" cy="48" r="11" fill="${ear}"/>
        <circle cx="36" cy="30" r="10" fill="${main}"/>
        <circle cx="50" cy="26" r="11" fill="${main}"/>
        <circle cx="64" cy="30" r="10" fill="${main}"/>
      `;
    } else {
      earsMarkup = `
        <circle cx="26" cy="36" r="12" fill="${ear}"/>
        <circle cx="26" cy="36" r="6.5" fill="${inner}"/>
        <circle cx="74" cy="36" r="12" fill="${ear}"/>
        <circle cx="74" cy="36" r="6.5" fill="${inner}"/>
      `;
    }

    const eyesMarkup = exploded
      ? `
        <path d="M33 52 L41 60 M41 52 L33 60" stroke="#2c170f" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M59 52 L67 60 M67 52 L59 60" stroke="#2c170f" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="50" cy="70" r="5" fill="#2c170f"/>
        <circle cx="24" cy="22" r="5" fill="#aaa" opacity="0.7"/>
        <circle cx="78" cy="18" r="6" fill="#bbb" opacity="0.65"/>
        <circle cx="50" cy="12" r="4.5" fill="#999" opacity="0.6"/>
      `
      : `
        <circle cx="37" cy="56" r="5" fill="#2a1810"/>
        <circle cx="35.3" cy="54.2" r="1.7" fill="#fff"/>
        <circle cx="63" cy="56" r="5" fill="#2a1810"/>
        <circle cx="61.3" cy="54.2" r="1.7" fill="#fff"/>
        <ellipse cx="28" cy="64" rx="5.5" ry="3.2" fill="#ea7e75" opacity="0.55"/>
        <ellipse cx="72" cy="64" rx="5.5" ry="3.2" fill="#ea7e75" opacity="0.55"/>
        ${
          avatarId === 'penguin'
            ? `<polygon points="44,62 56,62 50,70" fill="#f29b38"/>`
            : `<ellipse cx="50" cy="63" rx="4.5" ry="3.2" fill="#492817"/>
               <path d="M44 70 Q50 75 56 70" fill="none" stroke="#492817" stroke-width="2.5" stroke-linecap="round"/>`
        }
      `;

    const cardMarkup = withMysteryCard
      ? `
        <g transform="translate(50, 26) rotate(-7)">
          <rect x="-20" y="-14" width="40" height="28" rx="6" fill="#fdf6e7" stroke="#c89554" stroke-width="2.5"/>
          <text x="0" y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#d95d39">?</text>
        </g>
      `
      : '';

    return `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        ${earsMarkup}
        <ellipse cx="50" cy="62" rx="34" ry="30" fill="${main}" stroke="${ear}" stroke-width="2.2"/>
        <ellipse cx="50" cy="62" rx="30" ry="26" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.4" stroke-dasharray="4 3"/>
        <ellipse cx="50" cy="71" rx="18" ry="14" fill="${belly}"/>
        ${eyesMarkup}
        ${cardMarkup}
      </svg>
    `;
  }

  // ==================== WEB AUDIO SOUND ENGINE ====================
  const Sound = (() => {
    let ctx = null;
    let muted = localStorage.getItem('som_muted') === '1';

    function getCtx() {
      if (muted) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function tone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      isMuted: () => muted,
      toggleMute: () => {
        muted = !muted;
        localStorage.setItem('som_muted', muted ? '1' : '0');
        return muted;
      },
      flip() {
        tone(420, 0.06, 'triangle', 0.11);
        tone(560, 0.05, 'sine', 0.07, 0.025);
      },
      pop() {
        tone(520, 0.08, 'sine', 0.1);
        tone(760, 0.09, 'sine', 0.09, 0.05);
      },
      turn() {
        tone(523.25, 0.1, 'triangle', 0.11);
        tone(659.25, 0.14, 'triangle', 0.11, 0.08);
      },
      boom() {
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime;
        // Low explosion thump
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.45);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.5);

        // White noise burst
        const bufferSize = c.sampleRate * 0.35;
        const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }
        const noise = c.createBufferSource();
        const nGain = c.createGain();
        noise.buffer = buffer;
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        noise.connect(nGain);
        nGain.connect(c.destination);
        noise.start(now);
      },
      win() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => tone(n, 0.22, 'triangle', 0.14, idx * 0.1));
      }
    };
  })();

  // ==================== APP STATE ====================
  const state = {
    ws: null,
    reconnectTimer: null,
    playerId: localStorage.getItem('som_player_id') || generateId(),
    name: localStorage.getItem('som_player_name') || '',
    avatar: localStorage.getItem('som_player_avatar') || 'bear',
    roomCode: '',
    room: null,
    guessMode: false,
    pendingGuessCard: null,
    onlyShowAlive: false,
    manualLeave: false
  };

  localStorage.setItem('som_player_id', state.playerId);

  function generateId() {
    return 'p-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  // ==================== DOM HELPERS ====================
  const $ = (id) => document.getElementById(id);

  function showScreen(name) {
    ['home', 'lobby', 'game'].forEach((s) => {
      $(`screen-${s}`).classList.toggle('active', s === name);
    });
  }

  function showToast(message, tone = 'info') {
    const container = $('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${tone}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  function launchConfetti(count = 45) {
    const layer = $('fx-layer');
    const colors = ['#f5ba45', '#ee7647', '#5da97d', '#e57b99', '#6ca6df', '#fdf5e6'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.top = -10 - Math.random() * 30 + 'px';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.55 + 's';
      p.style.animationDuration = 1.8 + Math.random() * 1.2 + 's';
      layer.appendChild(p);
      setTimeout(() => p.remove(), 3300);
    }
  }

  function shakeScreen() {
    document.body.classList.remove('shake-screen');
    void document.body.offsetWidth;
    document.body.classList.add('shake-screen');
  }

  function syncMuteButtons() {
    const icon = Sound.isMuted() ? '🔇' : '🔊';
    document.querySelectorAll('.mute-btn').forEach((btn) => {
      btn.textContent = icon;
    });
  }

  // ==================== WEBSOCKET CONNECTION ====================
  function getWsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${location.host}/ws`;
  }

  function connectAndSend(initialPayload) {
    state.manualLeave = false;
    if (state.ws && (state.ws.readyState === WebSocket.OPEN || state.ws.readyState === WebSocket.CONNECTING)) {
      if (state.ws.readyState === WebSocket.OPEN) {
        state.ws.send(JSON.stringify(initialPayload));
        return;
      }
      state.ws.close();
    }

    const ws = new WebSocket(getWsUrl());
    state.ws = ws;

    ws.addEventListener('open', () => {
      ws.send(JSON.stringify(initialPayload));
      clearInterval(state.pingTimer);
      state.pingTimer = setInterval(() => {
        if (state.ws && state.ws.readyState === WebSocket.OPEN) {
          state.ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, 15000);
    });

    ws.addEventListener('message', (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      handleServerMessage(msg);
    });

    ws.addEventListener('close', () => {
      clearInterval(state.pingTimer);
      if (state.manualLeave || !state.roomCode) return;
      showToast('网络波动，正在尝试重新回到圆桌...', 'info');
      clearTimeout(state.reconnectTimer);
      state.reconnectTimer = setTimeout(() => {
        if (!state.manualLeave && state.roomCode) {
          connectAndSend({
            type: 'join_room',
            roomCode: state.roomCode,
            name: state.name,
            avatar: state.avatar,
            playerId: state.playerId
          });
        }
      }, 1800);
    });

    ws.addEventListener('error', () => {
      // handled by close
    });
  }

  function sendWS(payload) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(payload));
    } else {
      showToast('连接已断开，正在重连...', 'error');
    }
  }

  // ==================== SERVER MESSAGE HANDLER ====================
  function handleServerMessage(msg) {
    switch (msg.type) {
      case 'error':
        showToast(msg.message || '操作失败', 'error');
        break;

      case 'toast':
        showToast(msg.message, msg.tone || 'info');
        break;

      case 'joined':
        state.playerId = msg.playerId;
        state.roomCode = msg.roomCode;
        localStorage.setItem('som_player_id', state.playerId);
        sessionStorage.setItem('som_active_room', state.roomCode);
        const url = new URL(location.href);
        url.searchParams.set('room', state.roomCode);
        history.replaceState(null, '', url.toString());
        Sound.pop();
        break;

      case 'room_state':
        state.room = msg.room;
        renderRoomState();
        break;

      case 'board_sync':
        if (state.room) {
          state.room.myEliminatedIds = msg.myEliminatedIds || [];
          renderCardsGrid();
        }
        break;

      case 'player_progress':
        if (state.room) {
          const p = state.room.players.find((x) => x.id === msg.playerId);
          if (p) {
            p.eliminatedCount = msg.eliminatedCount;
            const sub = document.querySelector(`.puppet-seat[data-pid="${p.id}"] .puppet-sub`);
            if (sub && !p.exploded) {
              sub.textContent = `剩 ${24 - p.eliminatedCount} 张`;
            }
          }
        }
        break;

      case 'game_started':
        state.guessMode = false;
        state.onlyShowAlive = false;
        $('modal-finish').classList.add('hidden');
        $('modal-boom').classList.add('hidden');
        Sound.turn();
        showToast(`第 ${msg.roundNumber} 局开始！卡包：${msg.deckName}`, 'success');
        break;

      case 'turn_changed':
        Sound.turn();
        if (msg.playerId === state.playerId) {
          showToast('🎤 轮到你提问啦！', 'success');
        } else {
          showToast(`轮到 ${msg.playerName} 提问`, 'info');
        }
        break;

      case 'player_reaction':
        Sound.pop();
        showPuppetReaction(msg.playerId, `${msg.emoji} ${msg.label}`);
        break;

      case 'guess_result':
        handleGuessResult(msg);
        break;
    }
  }

  function handleGuessResult(msg) {
    state.guessMode = false;
    if (msg.correct) {
      Sound.win();
      launchConfetti(60);
      showToast(`🎉 ${msg.playerName} 猜中了【${msg.actualCard.name}】！`, 'success');
      return;
    }

    // Wrong guess!
    Sound.boom();
    shakeScreen();

    if (msg.exploded) {
      $('boom-puppet-wrap').innerHTML = renderPuppetSVG(msg.avatar, true);
      $('boom-title').textContent = `${msg.playerName} 爆掉了！`;
      const actualName = msg.actualCard ? `【${msg.actualCard.emoji} ${msg.actualCard.name}】` : '神秘牌';
      $('boom-desc').innerHTML = `TA 大胆猜了 <strong>${msg.guessedCard.emoji} ${msg.guessedCard.name}</strong>，结果额头上其实贴着 <strong>${actualName}</strong>！`;
      $('modal-boom').classList.remove('hidden');
    } else {
      showToast(
        `💥 ${msg.playerName} 猜【${msg.guessedCard.name}】错啦！还剩 ${msg.remainingLives} 条命`,
        'error'
      );
    }
  }

  function showPuppetReaction(playerId, text) {
    const seat = document.querySelector(`.puppet-seat[data-pid="${playerId}"]`);
    if (!seat) return;
    const old = seat.querySelector('.reaction-bubble');
    if (old) old.remove();
    const bubble = document.createElement('div');
    bubble.className = 'reaction-bubble';
    bubble.textContent = text;
    seat.appendChild(bubble);
    setTimeout(() => bubble.remove(), 3300);
  }

  // ==================== RENDERING ====================
  function renderHomeAvatars() {
    $('home-mascot').innerHTML = renderPuppetSVG(state.avatar, false, true);
    const picker = $('avatar-picker');
    picker.innerHTML = AVATARS.map(
      (av) => `
      <button type="button" class="avatar-option ${av.id === state.avatar ? 'selected' : ''}" data-avatar="${av.id}">
        ${renderPuppetSVG(av.id)}
        <span>${av.name}</span>
      </button>
    `
    ).join('');

    picker.querySelectorAll('.avatar-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.avatar = btn.dataset.avatar;
        localStorage.setItem('som_player_avatar', state.avatar);
        Sound.flip();
        renderHomeAvatars();
      });
    });
  }

  function renderRoomState() {
    const room = state.room;
    if (!room) return;

    if (room.phase === 'lobby') {
      $('modal-finish').classList.add('hidden');
      $('modal-boom').classList.add('hidden');
      showScreen('lobby');
      renderLobby(room);
    } else {
      showScreen('game');
      renderGame(room);
      if (room.phase === 'finished') {
        // If boom modal is currently showing, wait until user closes it to reveal finish summary
        if ($('modal-boom').classList.contains('hidden')) {
          renderFinishModal(room);
        }
      } else {
        $('modal-finish').classList.add('hidden');
      }
    }
  }

  function renderLobby(room) {
    const isHost = room.hostId === state.playerId;
    const humans = room.players.filter((p) => !p.isBot);

    $('lobby-room-code').textContent = room.code;
    $('lobby-count-badge').textContent = `${humans.length} / 8 人`;
    $('host-setting-hint').textContent = isHost ? '你是房主，可随时调整' : '仅房主可调整';

    // Seated players grid (show players + empty cushions up to max 8)
    const seats = [];
    for (const p of humans) {
      const isMe = p.id === state.playerId;
      seats.push(`
        <div class="lobby-seat ${isMe ? 'is-me' : ''}" data-me="${isMe ? '1' : '0'}">
          ${p.isHost ? '<span class="seat-badge">房主</span>' : ''}
          ${renderPuppetSVG(p.avatar)}
          <div class="seat-name">${escapeHtml(p.name)}${isMe ? ' (你)' : ''}</div>
          ${p.wins > 0 ? `<div class="seat-wins">🏆 ${p.wins} 胜</div>` : ''}
        </div>
      `);
    }
    const emptySlots = Math.max(0, Math.min(8, Math.max(4, humans.length + 1)) - humans.length);
    for (let i = 0; i < emptySlots; i++) {
      seats.push(`<div class="lobby-seat empty">等待好友<br/>入座...</div>`);
    }
    $('lobby-players').innerHTML = seats.join('');

    // Clicking own seat cycles puppet avatar!
    const mySeat = document.querySelector('.lobby-seat.is-me');
    if (mySeat) {
      mySeat.addEventListener('click', () => {
        const idx = AVATARS.findIndex((a) => a.id === state.avatar);
        const next = AVATARS[(idx + 1) % AVATARS.length];
        state.avatar = next.id;
        localStorage.setItem('som_player_avatar', state.avatar);
        Sound.flip();
        sendWS({ type: 'update_profile', avatar: next.id });
      });
    }

    // Lives mode chips
    document.querySelectorAll('#lives-mode-toggle .mode-chip').forEach((btn) => {
      const val = Number(btn.dataset.lives);
      btn.classList.toggle('active', room.livesMode === val);
      btn.disabled = !isHost;
    });

    // Deck list
    $('deck-list').innerHTML = room.decks
      .map(
        (d) => `
        <button type="button" class="deck-card ${d.id === room.deckId ? 'selected' : ''}" data-deck="${d.id}" ${isHost ? '' : 'disabled'}>
          <div class="deck-head">
            <span class="deck-icon">${d.icon}</span>
            <span class="deck-title">${escapeHtml(d.name)}</span>
          </div>
          <div class="deck-desc">${escapeHtml(d.description)}</div>
        </button>
      `
      )
      .join('');

    if (isHost) {
      $('deck-list').querySelectorAll('.deck-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          Sound.flip();
          sendWS({ type: 'update_settings', deckId: btn.dataset.deck });
        });
      });
    }

    // Bottom start bar
    $('host-start-controls').classList.toggle('hidden', !isHost);
    $('guest-wait-banner').classList.toggle('hidden', isHost);

    if (isHost) {
      const startBtn = $('btn-start-game');
      const practiceBtn = $('btn-start-practice');
      const connectedCount = humans.filter((p) => p.connected).length;
      startBtn.disabled = connectedCount < 2;
      startBtn.textContent = connectedCount < 2 ? '🚀 开始游戏（至少 2 人）' : `🚀 开始游戏（${connectedCount} 人已就位）`;
      practiceBtn.classList.toggle('hidden', connectedCount >= 2);
    }
  }

  function renderGame(room) {
    const isHost = room.hostId === state.playerId;
    const me = room.players.find((p) => p.id === state.playerId);
    const currentTurnPlayer = room.players.find((p) => p.id === room.currentTurnId);
    const isMyTurn = room.currentTurnId === state.playerId;

    $('game-room-chip').textContent = room.code;
    $('game-deck-chip').textContent = `${room.deckIcon} ${room.deckName}`;
    $('btn-back-lobby-game').classList.toggle('hidden', !isHost);

    // Put other players first so their forehead cards are immediately visible, and your own seat on the left or right (let's put YOU first or last? Putting other players FIRST on small screens makes seeing friends' forehead cards effortless, and put YOU at the end or first! Actually putting YOU first with a small mystery card + everyone else right next to you is very intuitive!)
    const orderedPlayers = [...room.players].sort((a, b) => {
      if (a.id === state.playerId) return -1;
      if (b.id === state.playerId) return 1;
      return 0;
    });

    $('game-players-strip').innerHTML = orderedPlayers
      .map((p) => {
        const isMe = p.id === state.playerId;
        const isTurn = room.currentTurnId === p.id && room.phase === 'playing';
        let cardHtml = '';

        if (p.card) {
          cardHtml = `
            <div class="forehead-card" data-inspect="${p.id}">
              <span class="fc-emoji">${p.card.emoji}</span>
              <span class="fc-name">${escapeHtml(p.card.name)}</span>
            </div>
          `;
        } else {
          cardHtml = `
            <div class="forehead-card mystery">
              <span class="fc-emoji">❓</span>
              <span class="fc-name">你自己</span>
            </div>
          `;
        }

        const hearts = p.maxLives > 1 && !p.exploded ? '❤️'.repeat(p.lives) + ' ' : '';
        const statusSub = p.exploded
          ? '💥 已爆掉'
          : !p.connected && !p.isBot
          ? '离线重连中'
          : p.isBot
          ? '🤖 围观机器人'
          : `${hearts}剩 ${24 - (p.eliminatedCount || 0)} 张`;

        return `
          <div class="puppet-seat ${isTurn ? 'active-turn' : ''} ${isMe ? 'is-me' : ''} ${p.exploded ? 'exploded' : ''}" data-pid="${p.id}">
            ${isTurn ? '<span class="turn-tag">🎤 提问中</span>' : ''}
            ${cardHtml}
            <div class="puppet-svg-box">${renderPuppetSVG(p.avatar, p.exploded)}</div>
            <div class="puppet-meta">
              <div class="puppet-name">${escapeHtml(p.name)}${isMe ? ' (你)' : ''}</div>
              <div class="puppet-sub">${statusSub}</div>
            </div>
          </div>
        `;
      })
      .join('');

    // Bind inspect forehead card click
    $('game-players-strip').querySelectorAll('.forehead-card[data-inspect]').forEach((el) => {
      el.addEventListener('click', () => {
        const p = room.players.find((x) => x.id === el.dataset.inspect);
        if (!p || !p.card) return;
        $('inspect-owner').textContent = `${p.name} 额头上贴着`;
        $('inspect-emoji').textContent = p.card.emoji;
        $('inspect-name').textContent = p.card.name;
        $('inspect-hint').textContent = p.card.hint ? `特征小提示：${p.card.hint}` : '';
        $('modal-inspect').classList.remove('hidden');
      });
    });

    // Turn status bar
    if (room.phase === 'finished') {
      $('turn-status-text').innerHTML = '🎉 本局已结束，看看大家额头上都是谁！';
    } else if (me && me.exploded) {
      $('turn-status-text').innerHTML = '💥 你已经爆掉啦，现在是快乐围观视角！';
    } else if (room.isPractice) {
      $('turn-status-text').innerHTML = '🧸 <span class="highlight-turn">单人练习模式</span>：点击翻牌排除，随时点右侧猜词！';
    } else if (isMyTurn) {
      $('turn-status-text').innerHTML = '🎤 <span class="highlight-turn">轮到你提问啦！</span>问完点下一位或直接猜词';
    } else if (currentTurnPlayer) {
      $('turn-status-text').innerHTML = `👂 轮到 <span class="highlight-turn">${escapeHtml(currentTurnPlayer.name)}</span> 提问，听完给TA回应吧`;
    } else {
      $('turn-status-text').textContent = '游戏进行中...';
    }

    const canAdvance = room.phase === 'playing' && (isMyTurn || isHost) && !room.isPractice;
    $('btn-next-turn').classList.toggle('hidden', !canAdvance);
    $('btn-next-turn').textContent = isMyTurn ? '问完了，下一位 →' : '房主切下一位 →';

    const canGuess = room.phase === 'playing' && me && !me.exploded;
    $('btn-toggle-guess').classList.toggle('hidden', !canGuess);
    $('btn-toggle-guess').textContent = state.guessMode ? '取消猜词' : '🎯 我要猜词';
    $('guess-mode-banner').classList.toggle('hidden', !state.guessMode || !canGuess);

    renderCardsGrid();
  }

  function renderCardsGrid() {
    const room = state.room;
    if (!room) return;
    const eliminatedSet = new Set(room.myEliminatedIds || []);
    const total = room.boardCards.length;
    const remaining = total - eliminatedSet.size;

    $('remaining-count').textContent = String(remaining);
    $('btn-filter-alive').classList.toggle('active', state.onlyShowAlive);

    const grid = $('cards-grid');
    grid.classList.toggle('guess-mode', state.guessMode);

    const visibleCards = state.onlyShowAlive
      ? room.boardCards.filter((c) => !eliminatedSet.has(c.id))
      : room.boardCards;

    grid.innerHTML = visibleCards
      .map((card) => {
        const isElim = eliminatedSet.has(card.id);
        return `
          <button type="button" class="board-card ${isElim ? 'eliminated' : ''}" data-card-id="${card.id}">
            <span class="bc-emoji">${card.emoji}</span>
            <span class="bc-name">${escapeHtml(card.name)}</span>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('.board-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cardId = btn.dataset.cardId;
        const card = room.boardCards.find((c) => c.id === cardId);
        if (!card) return;

        if (state.guessMode) {
          openConfirmGuess(card);
        } else {
          Sound.flip();
          // Optimistic UI update
          const idx = room.myEliminatedIds.indexOf(cardId);
          if (idx >= 0) room.myEliminatedIds.splice(idx, 1);
          else room.myEliminatedIds.push(cardId);
          renderCardsGrid();
          sendWS({ type: 'toggle_card', cardId });
        }
      });
    });
  }

  function openConfirmGuess(card) {
    const room = state.room;
    const me = room ? room.players.find((p) => p.id === state.playerId) : null;
    state.pendingGuessCard = card;
    $('confirm-guess-emoji').textContent = card.emoji;
    $('confirm-guess-name').textContent = card.name;
    if (me && me.lives > 1) {
      $('confirm-guess-warn').textContent = `❤️ 你当前有 ${me.lives} 条命，猜错将扣除 1 条命！`;
    } else {
      $('confirm-guess-warn').textContent = '⚠️ 猜错你的毛毡玩偶就会「嘭」地爆掉哦！';
    }
    $('modal-confirm-guess').classList.remove('hidden');
  }

  function renderFinishModal(room) {
    const isHost = room.hostId === state.playerId;
    const winner = room.players.find((p) => p.id === room.winnerId);

    if (room.finishReason === 'guessed' && winner) {
      $('finish-icon').textContent = '🏆';
      $('finish-title').textContent = `${winner.name} 猜中啦！`;
      $('finish-subtitle').textContent = `神探附体！精准猜出了额头上的【${winner.card ? winner.card.name : ''}】！`;
    } else if (room.finishReason === 'last_standing' && winner) {
      $('finish-icon').textContent = '👑';
      $('finish-title').textContent = `${winner.name} 笑到最后！`;
      $('finish-subtitle').textContent = '其他毛毡玩偶全都爆掉啦，唯一幸存者获胜！';
    } else {
      $('finish-icon').textContent = '💥';
      $('finish-title').textContent = '全军覆没啦！';
      $('finish-subtitle').textContent = '这局太烧脑，来看看大家额头上到底贴了啥吧！';
    }

    $('finish-reveal-list').innerHTML = room.players
      .map((p) => {
        const cardText = p.card ? `${p.card.emoji} ${escapeHtml(p.card.name)}` : '未参与';
        const tag = p.id === room.winnerId ? ' 👑' : p.exploded ? ' 💥' : '';
        return `
          <div class="reveal-item">
            <div class="reveal-left">
              ${renderPuppetSVG(p.avatar, p.exploded)}
              <span class="reveal-player">${escapeHtml(p.name)}${tag}</span>
            </div>
            <span class="reveal-card-pill">${cardText}</span>
          </div>
        `;
      })
      .join('');

    $('finish-host-actions').classList.toggle('hidden', !isHost);
    $('finish-guest-wait').classList.toggle('hidden', isHost);
    $('modal-finish').classList.remove('hidden');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(okMsg, 'success');
        return;
      }
    } catch {
      // fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(okMsg, 'success');
    } catch {
      showToast('复制失败，请手动长按复制', 'error');
    }
    ta.remove();
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    $('input-name').value = state.name;

    // Auto-fill room code from URL query (?room=XXXX)
    const params = new URLSearchParams(location.search);
    const urlRoom = (params.get('room') || '').trim().toUpperCase().slice(0, 4);
    if (urlRoom) {
      $('input-room-code').value = urlRoom;
    }

    $('btn-create-room').addEventListener('click', () => {
      const name = $('input-name').value.trim();
      if (!name) {
        showToast('先起个好听的昵称吧！', 'error');
        $('input-name').focus();
        return;
      }
      state.name = name;
      localStorage.setItem('som_player_name', name);
      connectAndSend({
        type: 'create_room',
        name,
        avatar: state.avatar,
        playerId: state.playerId
      });
    });

    $('btn-join-room').addEventListener('click', () => {
      const name = $('input-name').value.trim();
      const code = $('input-room-code').value.trim().toUpperCase();
      if (!name) {
        showToast('先输入你的昵称哦！', 'error');
        $('input-name').focus();
        return;
      }
      if (code.length < 4) {
        showToast('请输入 4 位房间号', 'error');
        $('input-room-code').focus();
        return;
      }
      state.name = name;
      localStorage.setItem('som_player_name', name);
      connectAndSend({
        type: 'join_room',
        roomCode: code,
        name,
        avatar: state.avatar,
        playerId: state.playerId
      });
    });

    // Leave lobby
    $('btn-leave-lobby').addEventListener('click', () => {
      state.manualLeave = true;
      sendWS({ type: 'leave_room' });
      if (state.ws) state.ws.close();
      state.roomCode = '';
      state.room = null;
      sessionStorage.removeItem('som_active_room');
      const url = new URL(location.href);
      url.searchParams.delete('room');
      history.replaceState(null, '', url.toString());
      showScreen('home');
    });

    // Copy invite link & room code
    $('btn-copy-link').addEventListener('click', () => {
      if (!state.room) return;
      const inviteUrl = `${location.origin}/?room=${state.room.code}`;
      const inviteMsg = `🧸 来玩《贴我头上》手机联机版！\n房间号：${state.room.code}\n点链接直接进房：${inviteUrl}`;
      copyText(inviteMsg, '邀请文案与链接已复制，快发给微信好友！');
    });

    $('btn-copy-code').addEventListener('click', () => {
      if (!state.room) return;
      copyText(state.room.code, `房间号 ${state.room.code} 已复制！`);
    });

    // Lives mode toggle
    document.querySelectorAll('#lives-mode-toggle .mode-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        Sound.flip();
        sendWS({ type: 'update_settings', livesMode: Number(btn.dataset.lives) });
      });
    });

    // Start game / Practice
    $('btn-start-game').addEventListener('click', () => {
      sendWS({ type: 'start_game', practice: false });
    });

    $('btn-start-practice').addEventListener('click', () => {
      sendWS({ type: 'start_game', practice: true });
    });

    // Game controls
    $('btn-next-turn').addEventListener('click', () => {
      sendWS({ type: 'next_turn' });
    });

    $('btn-toggle-guess').addEventListener('click', () => {
      state.guessMode = !state.guessMode;
      Sound.pop();
      renderGame(state.room);
    });

    $('btn-cancel-guess').addEventListener('click', () => {
      state.guessMode = false;
      renderGame(state.room);
    });

    $('btn-filter-alive').addEventListener('click', () => {
      state.onlyShowAlive = !state.onlyShowAlive;
      Sound.flip();
      renderCardsGrid();
    });

    $('btn-reset-board').addEventListener('click', () => {
      if (!state.room) return;
      Sound.flip();
      state.room.myEliminatedIds = [];
      renderCardsGrid();
      sendWS({ type: 'reset_board' });
    });

    // Quick reactions
    document.querySelectorAll('.react-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sendWS({ type: 'react', reaction: btn.dataset.react });
      });
    });

    // Back to lobby from game (host)
    $('btn-back-lobby-game').addEventListener('click', () => {
      sendWS({ type: 'back_to_lobby' });
    });

    // Confirm Guess Modal
    $('btn-confirm-guess-cancel').addEventListener('click', () => {
      state.pendingGuessCard = null;
      $('modal-confirm-guess').classList.add('hidden');
    });

    $('btn-confirm-guess-ok').addEventListener('click', () => {
      const card = state.pendingGuessCard;
      state.pendingGuessCard = null;
      $('modal-confirm-guess').classList.add('hidden');
      if (card) {
        sendWS({ type: 'make_guess', cardId: card.id });
      }
    });

    // Boom Modal
    const closeBoomModal = () => {
      $('modal-boom').classList.add('hidden');
      if (state.room && state.room.phase === 'finished') {
        renderFinishModal(state.room);
      }
    };
    $('btn-close-boom').addEventListener('click', closeBoomModal);

    // Finish Modal
    $('btn-play-again').addEventListener('click', () => {
      const practice = Boolean(state.room && state.room.isPractice);
      sendWS({ type: 'start_game', practice });
    });

    $('btn-finish-lobby').addEventListener('click', () => {
      sendWS({ type: 'back_to_lobby' });
    });

    // Inspect Modal
    $('btn-close-inspect').addEventListener('click', () => {
      $('modal-inspect').classList.add('hidden');
    });

    // Mute buttons
    document.querySelectorAll('.mute-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isMuted = Sound.toggleMute();
        syncMuteButtons();
        showToast(isMuted ? '已静音' : '音效已开启', 'info');
      });
    });

    // Rules & PWA tip modals
    const openRules = () => $('modal-rules').classList.remove('hidden');
    $('btn-open-rules-home').addEventListener('click', openRules);
    $('btn-rules-lobby').addEventListener('click', openRules);
    $('btn-rules-game').addEventListener('click', openRules);
    $('btn-close-rules').addEventListener('click', () => $('modal-rules').classList.add('hidden'));

    $('btn-open-pwa-tip').addEventListener('click', () => $('modal-pwa').classList.remove('hidden'));
    $('btn-close-pwa').addEventListener('click', () => $('modal-pwa').classList.add('hidden'));

    // Close modals by clicking backdrop (except finish modal)
    ['modal-confirm-guess', 'modal-inspect', 'modal-rules', 'modal-pwa'].forEach((id) => {
      $(id).addEventListener('click', (e) => {
        if (e.target.id === id) {
          $(id).classList.add('hidden');
        }
      });
    });
    $('modal-boom').addEventListener('click', (e) => {
      if (e.target.id === 'modal-boom') closeBoomModal();
    });

    // Handle mobile tab resume reconnect
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.roomCode && !state.manualLeave) {
        if (!state.ws || state.ws.readyState !== WebSocket.OPEN) {
          connectAndSend({
            type: 'join_room',
            roomCode: state.roomCode,
            name: state.name,
            avatar: state.avatar,
            playerId: state.playerId
          });
        }
      }
    });
  }

  // ==================== INIT ====================
  function init() {
    renderHomeAvatars();
    syncMuteButtons();
    bindEvents();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // If user refreshed inside an active room and already has a saved nickname, auto-rejoin!
    const activeRoom = sessionStorage.getItem('som_active_room');
    const urlRoom = (new URLSearchParams(location.search).get('room') || '').trim().toUpperCase();
    if (activeRoom && state.name && (!urlRoom || urlRoom === activeRoom)) {
      connectAndSend({
        type: 'join_room',
        roomCode: activeRoom,
        name: state.name,
        avatar: state.avatar,
        playerId: state.playerId
      });
    }
  }

  init();
})();
