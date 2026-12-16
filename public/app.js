(() => {
  'use strict';

  // Official 8 Stuck On Me puppet presets
  const AVATARS = [
    { id: 'gumdrop', name: '软糖', color: '#ab8cd7' },
    { id: 'button', name: '纽扣', color: '#f0e3cd' },
    { id: 'pretzel', name: '椒盐', color: '#dab68b' },
    { id: 'pine', name: '小松', color: '#f3c49d' },
    { id: 'tomato', name: '小番茄', color: '#da562a' },
    { id: 'chestnut', name: '板栗', color: '#7b482f' },
    { id: 'hazel', name: '榛子', color: '#e49c9c' },
    { id: 'caramel', name: '焦糖', color: '#cb8b49' }
  ];

  // ==================== WEB AUDIO ENGINE (SFX + DRUMROLL + COZY RECORD PLAYER BGM) ====================
  const Sound = (() => {
    let ctx = null;
    let muted = localStorage.getItem('som_muted') === '1';
    let bgmTimer = null;
    let bgmPlaying = false;
    let bgmStep = 0;

    function getCtx() {
      if (muted) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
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

    // Gentle acoustic-cabin chord loop for the interactive Record Player!
    const bgmChords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0]   // G6
    ];

    function toggleBgm() {
      if (bgmPlaying) {
        clearInterval(bgmTimer);
        bgmTimer = null;
        bgmPlaying = false;
        return false;
      }
      bgmPlaying = true;
      bgmStep = 0;
      const playStep = () => {
        if (muted) return;
        const chord = bgmChords[Math.floor(bgmStep / 4) % bgmChords.length];
        const note = chord[bgmStep % chord.length];
        tone(note, 0.55, 'triangle', 0.035);
        if (bgmStep % 4 === 0) tone(chord[0] / 2, 0.85, 'sine', 0.04);
        bgmStep++;
      };
      playStep();
      bgmTimer = setInterval(playStep, 480);
      return true;
    }

    return {
      isMuted: () => muted,
      isBgmPlaying: () => bgmPlaying,
      toggleBgm,
      toggleMute: () => {
        muted = !muted;
        localStorage.setItem('som_muted', muted ? '1' : '0');
        return muted;
      },
      flip() {
        tone(310, 0.05, 'triangle', 0.13);
        tone(510, 0.04, 'sine', 0.07, 0.018);
      },
      pop() {
        tone(520, 0.08, 'sine', 0.1);
        tone(760, 0.09, 'sine', 0.09, 0.05);
      },
      purr() {
        tone(185, 0.25, 'sine', 0.08);
        tone(220, 0.22, 'triangle', 0.06, 0.12);
      },
      turn() {
        tone(523.25, 0.1, 'triangle', 0.11);
        tone(659.25, 0.14, 'triangle', 0.11, 0.08);
      },
      drumroll() {
        // Authentic 1.5s accelerating snare drumroll before guess reveal!
        for (let i = 0; i < 16; i++) {
          const delay = i * 0.085;
          tone(140 + (i % 2) * 35 + i * 4, 0.065, 'triangle', 0.08 + i * 0.004, delay);
        }
      },
      balloonPop() {
        tone(420, 0.06, 'square', 0.16);
        tone(120, 0.12, 'sawtooth', 0.18, 0.03);
      },
      boom() {
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(170, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.54);

        const bufferSize = Math.floor(c.sampleRate * 0.38);
        const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }
        const noise = c.createBufferSource();
        const nGain = c.createGain();
        noise.buffer = buffer;
        nGain.gain.setValueAtTime(0.22, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        noise.connect(nGain);
        nGain.connect(c.destination);
        noise.start(now);
      },
      win() {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => tone(n, 0.24, 'triangle', 0.13, idx * 0.095));
      }
    };
  })();

  // ==================== APP STATE ====================
  const savedAvatar = localStorage.getItem('som_player_avatar');
  const validInitialAvatar = AVATARS.some((a) => a.id === savedAvatar) ? savedAvatar : 'gumdrop';

  const state = {
    ws: null,
    pingTimer: null,
    turnTickTimer: null,
    turnRemainingLocal: 120,
    reconnectTimer: null,
    bannerTimer: null,
    playerId: localStorage.getItem('som_player_id') || generateId(),
    name: localStorage.getItem('som_player_name') || '',
    avatar: validInitialAvatar,
    roomCode: '',
    room: null,
    cameraView: 'table', // 'table' | 'board' | 'self'
    guessMode: false,
    pendingGuessCard: null,
    onlyShowAlive: false,
    manualLeave: false,
    scene3d: null
  };

  localStorage.setItem('som_player_id', state.playerId);

  function generateId() {
    return 'p-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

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

  function showResultBanner(kind, mainText, subText, durationMs = 4200) {
    const el = $('result-banner');
    const turnBox = $('turn-header-box');
    clearTimeout(state.bannerTimer);
    el.className = `result-banner ${kind}`;
    el.innerHTML = `<div class="rb-main">${mainText}</div>${subText ? `<div class="rb-sub">${subText}</div>` : ''}`;
    el.classList.remove('hidden');
    if (turnBox) turnBox.style.opacity = '0';
    if (durationMs > 0) {
      state.bannerTimer = setTimeout(() => {
        el.classList.add('hidden');
        if (turnBox) turnBox.style.opacity = '1';
      }, durationMs);
    }
  }

  function syncMuteButtons() {
    const icon = Sound.isMuted() ? '🔇' : '🔊';
    document.querySelectorAll('.mute-btn').forEach((btn) => { btn.textContent = icon; });
  }

  function startTurnCountdown(seconds) {
    clearInterval(state.turnTickTimer);
    state.turnRemainingLocal = Math.max(0, Number(seconds) || 0);
    renderTimerPill();
    state.turnTickTimer = setInterval(() => {
      if (!state.room || state.room.phase !== 'playing') {
        clearInterval(state.turnTickTimer);
        return;
      }
      if (state.turnRemainingLocal > 0) {
        state.turnRemainingLocal--;
        renderTimerPill();
      }
    }, 1000);
  }

  function renderTimerPill() {
    const pill = $('turn-timer-pill');
    if (!pill) return;
    pill.textContent = `⏳ ${state.turnRemainingLocal}`;
    pill.classList.toggle('urgent', state.turnRemainingLocal <= 15);
  }

  // ==================== WEBSOCKET ====================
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
      try { msg = JSON.parse(ev.data); } catch { return; }
      handleServerMessage(msg);
    });

    ws.addEventListener('close', () => {
      clearInterval(state.pingTimer);
      if (state.manualLeave || !state.roomCode) return;
      showToast('网络波动，正在自动回到 3D 圆桌...', 'info');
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
          syncBoardVisuals();
        }
        break;

      case 'player_progress':
        if (state.room) {
          const p = state.room.players.find((x) => x.id === msg.playerId);
          if (p) {
            p.eliminatedCount = msg.eliminatedCount;
            if (state.scene3d) state.scene3d.syncRoom(state.room, state.playerId);
          }
        }
        break;

      case 'game_started':
        state.guessMode = false;
        state.onlyShowAlive = false;
        state.cameraView = 'table';
        $('modal-finish').classList.add('hidden');
        $('result-banner').classList.add('hidden');
        $('turn-header-box').style.opacity = '1';
        if (state.scene3d) {
          state.scene3d.setGuessMode(false, []);
          state.scene3d.setOnlyShowAlive(false, []);
          state.scene3d.setCameraMode('table');
        }
        Sound.turn();
        showToast(`第 ${msg.roundNumber} 局开始！先看看大家额头上的牌吧`, 'success');
        break;

      case 'turn_changed':
        Sound.turn();
        if (msg.playerId === state.playerId) {
          showToast('🎤 轮到你提问啦！', 'success');
        } else {
          showToast(`轮到 ${msg.playerName} 提问`, 'info');
          if (state.scene3d && state.cameraView === 'table') {
            state.scene3d.focusPlayer(msg.playerId);
          }
        }
        break;

      case 'player_reaction':
        Sound.pop();
        if (state.scene3d) {
          state.scene3d.triggerReaction(msg.playerId, msg.reaction, `${msg.emoji} ${msg.label}`);
        }
        if (msg.playerId === state.playerId) {
          showToast(`你表达了：${msg.emoji} ${msg.label}`, 'info');
        }
        break;

      case 'mochi_petted':
        Sound.purr();
        if (state.scene3d) state.scene3d.triggerMochiPet();
        showToast(`🐱 ${msg.playerName} 轻轻撸了一下正在打盹的 Mochi！`, 'info');
        break;

      case 'guess_drumroll':
        Sound.drumroll();
        setGameCameraView('table');
        if (state.scene3d) state.scene3d.focusPlayer(msg.playerId);
        showResultBanner(
          'drumroll',
          `🥁 ${escapeHtml(msg.playerName)} 正在揭晓最终猜测！`,
          `TA 锁定了【${msg.guessedCard.emoji} ${escapeHtml(msg.guessedCard.name)}】……到底对不对呢？`,
          2200
        );
        break;

      case 'guess_result':
        handleGuessResult(msg);
        break;
    }
  }

  function handleGuessResult(msg) {
    state.guessMode = false;
    if (state.scene3d) {
      state.scene3d.setGuessMode(false, state.room ? state.room.myEliminatedIds : []);
    }

    if (msg.correct) {
      Sound.win();
      setGameCameraView('table');
      if (state.scene3d) state.scene3d.triggerVictoryConfetti();
      const bonusStr = msg.quickBonus > 0 ? ` · +5 率先猜中, +${msg.quickBonus} 迅速推理` : ' · +5 率先猜中';
      showResultBanner(
        'win',
        `🎉 ${escapeHtml(msg.playerName)} 猜中啦！ (+${msg.earnedPoints} pts)`,
        `额头卡牌：${msg.actualCard.emoji} ${escapeHtml(msg.actualCard.name)}${bonusStr}`,
        4600
      );
      if (msg.partyLeveledUp) {
        const milestone = msg.partyLevel === 1 ? '🎊 派对 1/3：天花板彩带挂起来啦！' : msg.partyLevel === 2 ? '🪩 派对 2/3：3D 迪斯科球开启！' : '🎂 派对 3/3：庆祝蛋糕上桌，派对火力全开！';
        setTimeout(() => showToast(milestone, 'success'), 900);
      }
      return;
    }

    // Wrong guess!
    setGameCameraView('table');
    if (msg.exploded) {
      Sound.boom();
      if (state.scene3d) state.scene3d.triggerExplosion(msg.playerId, true);
      const actualStr = msg.actualCard ? `${msg.actualCard.emoji} ${escapeHtml(msg.actualCard.name)}` : '神秘牌';
      showResultBanner(
        'wrong',
        `💥 ${escapeHtml(msg.playerName)} 猜错爆棉啦！`,
        `实际额头牌：${actualStr} · 猜测：${msg.guessedCard.emoji} ${escapeHtml(msg.guessedCard.name)}`,
        4500
      );
    } else {
      Sound.balloonPop();
      if (state.scene3d) state.scene3d.triggerExplosion(msg.playerId, false);
      showResultBanner(
        'wrong',
        `🎈 ${escapeHtml(msg.playerName)} 猜【${escapeHtml(msg.guessedCard.name)}】错啦！戳破 1 个气球`,
        `剩余气球生命：${'🎈'.repeat(msg.remainingLives)}（已帮你自动拍倒该卡）`,
        3600
      );
    }
  }

  // ==================== 3D INTERACTION CALLBACKS ====================
  function on3DCardTap(cardId) {
    const room = state.room;
    if (!room || room.phase !== 'playing') return;
    const card = room.boardCards.find((c) => c.id === cardId);
    if (!card) return;

    if (state.cameraView === 'table' && !state.guessMode) {
      setGameCameraView('board');
      Sound.pop();
      return;
    }

    if (state.guessMode) {
      openConfirmGuess(card);
    } else {
      Sound.flip();
      const idx = room.myEliminatedIds.indexOf(cardId);
      if (idx >= 0) room.myEliminatedIds.splice(idx, 1);
      else room.myEliminatedIds.push(cardId);
      syncBoardVisuals();
      sendWS({ type: 'toggle_card', cardId });
    }
  }

  // Drag-Swipe across multiple cards on the walnut board!
  function on3DSwipeCard(cardId, eliminated) {
    const room = state.room;
    if (!room || room.phase !== 'playing' || state.guessMode) return;
    const exists = room.myEliminatedIds.includes(cardId);
    if (eliminated && !exists) {
      room.myEliminatedIds.push(cardId);
      Sound.flip();
      syncBoardVisuals();
      sendWS({ type: 'toggle_card', cardId, eliminated: true });
    } else if (!eliminated && exists) {
      room.myEliminatedIds = room.myEliminatedIds.filter((id) => id !== cardId);
      Sound.flip();
      syncBoardVisuals();
      sendWS({ type: 'toggle_card', cardId, eliminated: false });
    }
  }

  function on3DPuppetTap(playerId) {
    const room = state.room;
    if (!room || (room.phase !== 'playing' && room.phase !== 'finished')) return;
    const p = room.players.find((x) => x.id === playerId);
    if (!p || !p.card) return;

    Sound.pop();
    $('inspect-owner').textContent = `${p.name} 额头上贴着`;
    $('inspect-emoji').textContent = p.card.emoji;
    $('inspect-name').textContent = p.card.name;
    $('inspect-hint').textContent = p.card.hint ? `特征小提示：${p.card.hint}` : '';
    $('modal-inspect').classList.remove('hidden');
  }

  function on3DRoomToyTap(toy) {
    if (toy === 'mochi') {
      if (state.room) {
        sendWS({ type: 'pet_mochi' });
      } else {
        Sound.purr();
        if (state.scene3d) state.scene3d.triggerMochiPet();
        showToast('🐱 你轻轻摸了摸睡梦中的 Mochi，它发出了呼噜声~', 'info');
      }
    } else if (toy === 'lamp') {
      Sound.flip();
      const on = state.scene3d ? state.scene3d.toggleLamp() : true;
      showToast(on ? '💡 吊灯已打开' : '🌙 吊灯已调暗，享受窗外自然光', 'info');
    } else if (toy === 'record_player') {
      toggleRecordPlayerMusic();
    }
  }

  function toggleRecordPlayerMusic() {
    const playing = Sound.toggleBgm();
    $('btn-music-game').classList.toggle('active-music', playing);
    showToast(playing ? '🎵 唱片机已播放温馨木屋 BGM' : '🔇 唱片机音乐已暂停', 'info');
  }

  // ==================== CAMERA VIEW CONTROL (TABLE / BOARD / SELF) ====================
  function setGameCameraView(view) {
    state.cameraView = view;
    if (state.scene3d) state.scene3d.setCameraMode(view);
    updateGameCameraHUD();
  }

  function updateGameCameraHUD() {
    const isBoard = state.cameraView === 'board';
    const isSelf = state.cameraView === 'self';
    const remaining = state.room ? (state.room.boardCards.length - (state.room.myEliminatedIds || []).length) : 24;

    $('btn-toggle-camera').textContent = isBoard ? '👀 看圆桌' : `🎴 翻牌板 (${remaining})`;
    $('btn-self-camera').textContent = isSelf ? '👀 回圆桌' : '👤 看自己';
    $('turn-header-box').classList.toggle('hidden', isBoard);
    $('react-row').classList.toggle('hidden', isBoard);
    $('board-tools-row').classList.toggle('hidden', !isBoard);
    $('camera-hint-badge').classList.toggle('hidden', isBoard);
    $('camera-hint-badge').textContent = isSelf
      ? '👤 正在欣赏你自己的毛毡布偶（按 C 或点回圆桌返回）'
      : '👆 拖动环视 · 双击回正 · 点玩偶放大额头牌 · 点 Mochi 撸猫';
  }

  // ==================== RENDERING ====================
  function renderHomeAvatars() {
    const picker = $('avatar-picker');
    picker.innerHTML = AVATARS.map(
      (av) => `
      <button type="button" class="avatar-option ${av.id === state.avatar ? 'selected' : ''}" data-avatar="${av.id}">
        <span class="avatar-dot" style="background:${av.color}"></span>
        <span>${av.name}</span>
      </button>
    `
    ).join('');

    picker.querySelectorAll('.avatar-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.avatar = btn.dataset.avatar;
        localStorage.setItem('som_player_avatar', state.avatar);
        Sound.flip();
        if (state.scene3d) state.scene3d.setHomeAvatar(state.avatar);
        renderHomeAvatars();
      });
    });
  }

  function renderRoomState() {
    const room = state.room;
    if (!room) return;

    if (state.scene3d) state.scene3d.syncRoom(room, state.playerId);

    if (room.phase === 'lobby') {
      clearInterval(state.turnTickTimer);
      $('modal-finish').classList.add('hidden');
      $('result-banner').classList.add('hidden');
      showScreen('lobby');
      if (state.scene3d) state.scene3d.setCameraMode('lobby');
      renderLobby(room);
    } else {
      showScreen('game');
      if (state.scene3d && !['table', 'board', 'self'].includes(state.scene3d.cameraMode)) {
        state.scene3d.setCameraMode(state.cameraView);
      }
      renderGameHUD(room);
      if (room.phase === 'playing') {
        startTurnCountdown(room.turnRemaining);
        $('modal-finish').classList.add('hidden');
      } else if (room.phase === 'finished') {
        clearInterval(state.turnTickTimer);
        setTimeout(() => {
          if (state.room && state.room.phase === 'finished') {
            renderFinishModal(state.room);
          }
        }, 1600);
      }
    }
  }

  function renderLobby(room) {
    const isHost = room.hostId === state.playerId;
    const humans = room.players.filter((p) => !p.isBot);

    $('lobby-room-code').textContent = room.code;
    $('lobby-count-badge').textContent = `${humans.length} / 8 人`;
    $('host-setting-hint').textContent = isHost ? '你是房主，可随时调整' : '仅房主可调整';

    document.querySelectorAll('#lives-mode-toggle .mode-chip').forEach((btn) => {
      const val = Number(btn.dataset.lives);
      btn.classList.toggle('active', room.livesMode === val);
      btn.disabled = !isHost;
    });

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

    $('host-start-controls').classList.toggle('hidden', !isHost);
    $('guest-wait-banner').classList.toggle('hidden', isHost);

    if (isHost) {
      const connectedCount = humans.filter((p) => p.connected).length;
      $('btn-start-game').disabled = connectedCount < 2;
      $('btn-start-game').textContent = connectedCount < 2 ? '🚀 开始游戏（至少 2 人）' : `🚀 开始游戏（${connectedCount} 人已就位）`;
      $('btn-start-practice').classList.toggle('hidden', connectedCount >= 2);
    }
  }

  function renderGameHUD(room) {
    const isHost = room.hostId === state.playerId;
    const me = room.players.find((p) => p.id === state.playerId);
    const currentTurnPlayer = room.players.find((p) => p.id === room.currentTurnId);
    const isMyTurn = room.currentTurnId === state.playerId;

    $('game-room-chip').textContent = room.code;
    $('game-deck-chip').textContent = `${room.deckIcon} ${room.deckName}`;
    $('btn-back-lobby-game').classList.toggle('hidden', !isHost);

    // Score, Balloons & Party Meter (0/3)
    $('my-points').textContent = String(me ? me.points || 0 : 0);
    const partyLv = room.partyLevel || 0;
    $('party-level-text').textContent = `${partyLv}/3`;
    $('party-bar-fill').style.width = `${(partyLv / 3) * 100}%`;

    const bBadge = $('my-balloons-badge');
    if (room.livesMode === 3 && me && !me.exploded) {
      bBadge.textContent = '🎈'.repeat(Math.max(0, me.lives));
      bBadge.classList.remove('hidden');
    } else {
      bBadge.classList.add('hidden');
    }

    // Authentic Top-Center Turn Header + Sub-instruction
    if (room.phase === 'finished') {
      $('turn-title').textContent = '🎉 本局已结束！';
      $('turn-sub').textContent = room.crownHolderId === 'mochi' ? '🐱 没人猜中，Mochi 小猫夺走了本局皇冠！' : '看看全员额头牌大揭秘与积分吧';
    } else if (me && me.exploded) {
      $('turn-title').textContent = '💥 你已爆棉出局';
      $('turn-sub').textContent = '本局继续快乐围观并回答大家的问题吧！';
    } else if (room.isPractice) {
      $('turn-title').textContent = '🧸 3D 练习圆桌';
      $('turn-sub').textContent = '先看对面 3 只布偶额头的牌，再点「翻牌板」划动排雷！';
    } else if (isMyTurn) {
      $('turn-title').textContent = '🎤 轮到你提问啦！';
      $('turn-sub').textContent = '大声问一个「是/否」问题，排雷后点下一位或直接猜词';
    } else if (currentTurnPlayer) {
      $('turn-title').textContent = `${currentTurnPlayer.name} 正在提问`;
      $('turn-sub').textContent = '看着TA额头上的牌，大声回答「是 / 不是 / 算吧 / 不知道」';
    }

    const canAdvance = room.phase === 'playing' && (isMyTurn || isHost) && !room.isPractice;
    $('btn-next-turn').classList.toggle('hidden', !canAdvance);
    $('btn-next-turn').textContent = isMyTurn ? '过/下一位 →' : '切下一位 →';

    const canGuess = room.phase === 'playing' && me && !me.exploded;
    $('btn-toggle-guess').classList.toggle('hidden', !canGuess);
    $('btn-toggle-guess').textContent = state.guessMode ? '取消猜词' : '🎯 猜词';
    $('guess-mode-banner').classList.toggle('hidden', !state.guessMode || !canGuess);

    syncBoardVisuals();
  }

  function syncBoardVisuals() {
    const room = state.room;
    if (!room) return;
    const elimSet = new Set(room.myEliminatedIds || []);
    const remainingCards = room.boardCards.filter((c) => !elimSet.has(c.id));
    $('remaining-count').textContent = String(remainingCards.length);
    $('btn-filter-alive').classList.toggle('active', state.onlyShowAlive);

    // Authentic "Last Card Standing" auto-prompt when exactly 1 card remains upright!
    const me = room.players.find((p) => p.id === state.playerId);
    const showLastCard = room.phase === 'playing' && me && !me.exploded && !state.guessMode && remainingCards.length === 1;
    $('last-card-prompt').classList.toggle('hidden', !showLastCard);
    if (showLastCard) {
      const onlyCard = remainingCards[0];
      $('last-card-name').textContent = `${onlyCard.emoji} ${onlyCard.name}`;
      $('btn-last-card-guess').dataset.cardId = onlyCard.id;
    }

    if (state.scene3d) state.scene3d.updateCardRackStates(room.myEliminatedIds || []);
    updateGameCameraHUD();
  }

  function openConfirmGuess(card) {
    const room = state.room;
    const me = room ? room.players.find((p) => p.id === state.playerId) : null;
    state.pendingGuessCard = card;
    $('confirm-guess-emoji').textContent = card.emoji;
    $('confirm-guess-name').textContent = card.name;
    if (me && me.lives > 1) {
      $('confirm-guess-warn').textContent = `🎈 你还剩 ${me.lives} 个气球，猜错会戳破 1 个气球！`;
    } else {
      $('confirm-guess-warn').textContent = '⚠️ 猜错你的 3D 毛毡布偶就会原地膨胀爆成漫天白棉！';
    }
    $('modal-confirm-guess').classList.remove('hidden');
  }

  function renderFinishModal(room) {
    const isHost = room.hostId === state.playerId;
    const winner = room.players.find((p) => p.id === room.winnerId);

    if (room.finishReason === 'guessed' && winner) {
      $('finish-icon').textContent = '👑';
      $('finish-title').textContent = `${winner.name} 赢得本局皇冠！`;
      $('finish-subtitle').textContent = `精准猜出了额头上的【${winner.card ? winner.card.name : ''}】！当前派对热度 ${room.partyLevel}/3`;
    } else if (room.finishReason === 'last_standing' && winner) {
      $('finish-icon').textContent = '👑';
      $('finish-title').textContent = `${winner.name} 笑到最后！`;
      $('finish-subtitle').textContent = '其他毛毡布偶全都爆棉出局，唯一幸存者获得 +3 pts！';
    } else {
      $('finish-icon').textContent = '🐱👑';
      $('finish-title').textContent = 'Mochi 小猫夺走了皇冠！';
      $('finish-subtitle').textContent = '本局无人猜中，睡在沙发上的 Mochi 顺理成章戴上了本局皇冠！';
    }

    $('finish-reveal-list').innerHTML = room.players
      .map((p) => {
        const cardText = p.card ? `${p.card.emoji} ${escapeHtml(p.card.name)}` : '未参与';
        const tag = p.id === room.winnerId ? ' 👑' : p.exploded ? ' 💥' : '';
        const pts = p.isBot ? '' : ` · ${p.points || 0} pts`;
        return `
          <div class="reveal-item">
            <span class="reveal-player">${escapeHtml(p.name)}${tag}<small style="color:#8a6240">${pts}</small></span>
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
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(okMsg, 'success');
        return;
      }
    } catch {}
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

  // ==================== EVENT BINDINGS & OFFICIAL KEYBOARD SHORTCUTS ====================
  function bindEvents() {
    $('input-name').value = state.name;

    const params = new URLSearchParams(location.search);
    const urlRoom = (params.get('room') || '').trim().toUpperCase().slice(0, 4);
    if (urlRoom) $('input-room-code').value = urlRoom;

    $('btn-create-room').addEventListener('click', () => {
      const name = $('input-name').value.trim();
      if (!name) { showToast('先起个好听的昵称吧！', 'error'); $('input-name').focus(); return; }
      state.name = name;
      localStorage.setItem('som_player_name', name);
      connectAndSend({ type: 'create_room', name, avatar: state.avatar, playerId: state.playerId });
    });

    $('btn-join-room').addEventListener('click', () => {
      const name = $('input-name').value.trim();
      const code = $('input-room-code').value.trim().toUpperCase();
      if (!name) { showToast('先输入你的昵称哦！', 'error'); $('input-name').focus(); return; }
      if (code.length < 4) { showToast('请输入 4 位房间号', 'error'); $('input-room-code').focus(); return; }
      state.name = name;
      localStorage.setItem('som_player_name', name);
      connectAndSend({ type: 'join_room', roomCode: code, name, avatar: state.avatar, playerId: state.playerId });
    });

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
      if (state.scene3d) state.scene3d.syncRoom(null, state.playerId);
      showScreen('home');
    });

    $('btn-change-my-avatar').addEventListener('click', () => {
      const idx = AVATARS.findIndex((a) => a.id === state.avatar);
      const next = AVATARS[(idx + 1) % AVATARS.length];
      state.avatar = next.id;
      localStorage.setItem('som_player_avatar', next.id);
      Sound.flip();
      sendWS({ type: 'update_profile', avatar: next.id });
      showToast(`已切换为官方布偶【${next.name}】！`, 'info');
    });

    $('btn-copy-link').addEventListener('click', () => {
      if (!state.room) return;
      const inviteUrl = `${location.origin}/?room=${state.room.code}`;
      copyText(`🧸 来玩《Stuck On Me 3D》手机联机版！\n房间号：${state.room.code}\n点链接进房：${inviteUrl}`, '邀请链接已复制，快发微信群！');
    });

    $('btn-copy-code').addEventListener('click', () => {
      if (!state.room) return;
      copyText(state.room.code, `房间号 ${state.room.code} 已复制！`);
    });

    document.querySelectorAll('#lives-mode-toggle .mode-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        Sound.flip();
        sendWS({ type: 'update_settings', livesMode: Number(btn.dataset.lives) });
      });
    });

    $('btn-start-game').addEventListener('click', () => sendWS({ type: 'start_game', practice: false }));
    $('btn-start-practice').addEventListener('click', () => sendWS({ type: 'start_game', practice: true }));

    // Camera Buttons
    $('btn-toggle-camera').addEventListener('click', () => {
      Sound.pop();
      setGameCameraView(state.cameraView === 'board' ? 'table' : 'board');
    });

    $('btn-self-camera').addEventListener('click', () => {
      Sound.pop();
      setGameCameraView(state.cameraView === 'self' ? 'table' : 'self');
    });

    $('btn-music-game').addEventListener('click', toggleRecordPlayerMusic);
    $('btn-next-turn').addEventListener('click', () => sendWS({ type: 'next_turn' }));

    const toggleGuessMode = () => {
      state.guessMode = !state.guessMode;
      Sound.pop();
      if (state.guessMode) setGameCameraView('board');
      if (state.scene3d) state.scene3d.setGuessMode(state.guessMode, state.room ? state.room.myEliminatedIds : []);
      renderGameHUD(state.room);
    };

    $('btn-toggle-guess').addEventListener('click', toggleGuessMode);
    $('btn-board-guess-circle').addEventListener('click', toggleGuessMode);

    $('btn-cancel-guess').addEventListener('click', () => {
      state.guessMode = false;
      if (state.scene3d) state.scene3d.setGuessMode(false, state.room ? state.room.myEliminatedIds : []);
      renderGameHUD(state.room);
    });

    // Last Card Standing quick lock-in!
    $('btn-last-card-guess').addEventListener('click', () => {
      const cid = $('btn-last-card-guess').dataset.cardId;
      const card = state.room ? state.room.boardCards.find((c) => c.id === cid) : null;
      if (card) openConfirmGuess(card);
    });

    $('btn-filter-alive').addEventListener('click', () => {
      state.onlyShowAlive = !state.onlyShowAlive;
      Sound.flip();
      if (state.scene3d) state.scene3d.setOnlyShowAlive(state.onlyShowAlive, state.room ? state.room.myEliminatedIds : []);
      syncBoardVisuals();
    });

    $('btn-reset-board').addEventListener('click', () => {
      if (!state.room) return;
      Sound.flip();
      state.room.myEliminatedIds = [];
      syncBoardVisuals();
      sendWS({ type: 'reset_board' });
    });

    document.querySelectorAll('.react-btn').forEach((btn) => {
      btn.addEventListener('click', () => sendWS({ type: 'react', reaction: btn.dataset.react }));
    });

    $('btn-back-lobby-game').addEventListener('click', () => sendWS({ type: 'back_to_lobby' }));

    $('btn-confirm-guess-cancel').addEventListener('click', () => {
      state.pendingGuessCard = null;
      $('modal-confirm-guess').classList.add('hidden');
    });

    $('btn-confirm-guess-ok').addEventListener('click', () => {
      const card = state.pendingGuessCard;
      state.pendingGuessCard = null;
      $('modal-confirm-guess').classList.add('hidden');
      if (card) sendWS({ type: 'make_guess', cardId: card.id });
    });

    $('btn-play-again').addEventListener('click', () => {
      const practice = Boolean(state.room && state.room.isPractice);
      sendWS({ type: 'start_game', practice });
    });

    $('btn-finish-lobby').addEventListener('click', () => sendWS({ type: 'back_to_lobby' }));
    $('btn-close-inspect').addEventListener('click', () => $('modal-inspect').classList.add('hidden'));

    document.querySelectorAll('.mute-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isMuted = Sound.toggleMute();
        syncMuteButtons();
        showToast(isMuted ? '已静音' : '音效已开启', 'info');
      });
    });

    const openRules = () => $('modal-rules').classList.remove('hidden');
    $('btn-open-rules-home').addEventListener('click', openRules);
    $('btn-rules-lobby').addEventListener('click', openRules);
    $('btn-rules-game').addEventListener('click', openRules);
    $('btn-close-rules').addEventListener('click', () => $('modal-rules').classList.add('hidden'));

    $('btn-open-pwa-tip').addEventListener('click', () => $('modal-pwa').classList.remove('hidden'));
    $('btn-close-pwa').addEventListener('click', () => $('modal-pwa').classList.add('hidden'));

    ['modal-confirm-guess', 'modal-inspect', 'modal-rules', 'modal-pwa'].forEach((id) => {
      $(id).addEventListener('click', (e) => {
        if (e.target.id === id) $(id).classList.add('hidden');
      });
    });

    // Official Stuck On Me PC Keyboard Shortcuts (C, N, Home, 1-6)!
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (!state.room || state.room.phase !== 'playing') return;

      const key = e.key.toLowerCase();
      if (key === 'c') {
        Sound.pop();
        setGameCameraView(state.cameraView === 'self' ? 'table' : 'self');
      } else if (key === 'n') {
        if (!$('btn-next-turn').classList.contains('hidden')) {
          sendWS({ type: 'next_turn' });
        }
      } else if (e.key === 'Home') {
        if (state.scene3d) state.scene3d.recenterCamera();
      } else {
        const emoteMap = { '1': 'haha', '2': 'yes', '3': 'nope', '4': 'bravo', '5': 'what', '6': 'ugh' };
        if (emoteMap[key]) {
          sendWS({ type: 'react', reaction: emoteMap[key] });
        }
      }
    });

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
    state.scene3d = new window.StuckOnMe3D.Scene3D(
      $('scene-canvas'),
      $('scene-labels'),
      {
        onCardTap: on3DCardTap,
        onSwipeCard: on3DSwipeCard,
        onPuppetTap: on3DPuppetTap,
        onRoomToyTap: on3DRoomToyTap,
        isMusicPlaying: () => Sound.isBgmPlaying()
      }
    );
    state.scene3d.setHomeAvatar(state.avatar);

    renderHomeAvatars();
    syncMuteButtons();
    bindEvents();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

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
