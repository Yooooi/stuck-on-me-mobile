(() => {
  'use strict';

  const AVATARS = Object.entries(window.RoundCast.specs).map(([id, spec]) => ({
    id, name:spec.name
  }));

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
        // 1.5s accelerating snare drumroll before guess reveal!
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
    playerId: sessionStorage.getItem('som_player_id') || generateId(),
    name: localStorage.getItem('som_player_name') || '',
    avatar: validInitialAvatar,
    roomCode: '',
    room: null,
    guessMode: false,
    pendingGuessCard: null,
    manualLeave: false,
    connecting: false,
    scene3d: null
  };

  sessionStorage.setItem('som_player_id', state.playerId);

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
    pill.textContent = String(state.turnRemainingLocal);
    pill.classList.toggle('urgent', state.turnRemainingLocal <= 15);
  }

  // ==================== WEBSOCKET ====================
  function getWsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${location.host}/ws`;
  }

  function connectAndSend(initialPayload) {
    state.manualLeave = false;
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(initialPayload));
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.CONNECTING) {
      state.ws.close();
    }

    state.connecting = true;
    let opened = false;
    const ws = new WebSocket(getWsUrl());
    state.ws = ws;

    const connectTimer = setTimeout(() => {
      if (!opened && ws.readyState !== WebSocket.OPEN) {
        ws.close();
        state.connecting = false;
        showToast('连接服务器超时，请检查网络或切换浏览器重试', 'error');
      }
    }, 10000);

    ws.addEventListener('open', () => {
      opened = true;
      state.connecting = false;
      clearTimeout(connectTimer);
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
      clearTimeout(connectTimer);
      clearInterval(state.pingTimer);
      state.connecting = false;
      if (!opened && !state.roomCode && !state.manualLeave) {
        showToast('无法连接到联机服务器，请检查网络或用默认浏览器打开', 'error');
        return;
      }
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
        sessionStorage.setItem('som_player_id', state.playerId);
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
        setGuessMode(false);
        $('modal-finish').classList.add('hidden');
        $('result-banner').classList.add('hidden');
        $('turn-header-box').style.opacity = '1';
        if (state.scene3d) {
          state.scene3d.setCameraMode('table');
        }
        Sound.turn();
        break;

      case 'turn_changed':
        Sound.turn();
        if (msg.playerId !== state.playerId) state.scene3d?.focusPlayer(msg.playerId);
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
        setGuessMode(false);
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
    setGuessMode(false);

    if (msg.correct) {
      Sound.win();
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

    if (state.guessMode) {
      if (room.myEliminatedIds.includes(cardId)) {
        showToast('这张牌已排除，先退出猜词并翻回它');
        return;
      }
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

  // Commit the preview once per completed stroke, including its first card.
  function on3DSwipeCards(cardIds, eliminated) {
    const room = state.room;
    if (!room || room.phase !== 'playing' || state.guessMode) return;
    const ids = new Set(room.myEliminatedIds);
    cardIds.forEach(id => eliminated ? ids.add(id) : ids.delete(id));
    room.myEliminatedIds = [...ids];
    Sound.flip();
    syncBoardVisuals();
    sendWS({type:'batch_toggle_cards',cardIds,eliminated});
  }

  function showCardArt(element, card) {
    const patch = document.createElement('canvas');
    patch.width = patch.height = 256;
    const ctx = patch.getContext('2d');
    ctx.translate(-32,-23);
    if (window.drawAnimalPatch(ctx,card.id)) element.replaceChildren(patch);
    else element.textContent = card.emoji;
  }

  function on3DPuppetTap(playerId) {
    const room = state.room;
    if (!room || (room.phase !== 'playing' && room.phase !== 'finished')) return;
    const p = room.players.find((x) => x.id === playerId);
    if (!p || !p.card) return;

    Sound.pop();
    $('inspect-owner').textContent = `${p.name} 额头上贴着`;
    showCardArt($('inspect-emoji'),p.card);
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
    $('btn-music-game').textContent = playing ? '关闭音乐' : '播放音乐';
    showToast(playing ? '🎵 唱片机已播放温馨木屋 BGM' : '🔇 唱片机音乐已暂停', 'info');
  }

  function setGuessMode(enabled) {
    state.guessMode = enabled;
    state.scene3d?.setGuessMode(enabled,state.room?.myEliminatedIds || []);
    $('btn-toggle-guess').setAttribute('aria-pressed',String(enabled));
    $('btn-toggle-guess').title = enabled ? '取消猜词' : '猜词';
    $('btn-toggle-guess').setAttribute('aria-label',$('btn-toggle-guess').title);
    $('guess-mode-banner').classList.toggle('hidden',!enabled);
  }

  // ==================== RENDERING ====================
  function renderHomeAvatars() {
    const picker = $('avatar-picker');
    picker.innerHTML = AVATARS.map(
      (av,index) => `
      <button type="button" class="avatar-option ${av.id === state.avatar ? 'selected' : ''}" data-avatar="${av.id}" aria-pressed="${av.id === state.avatar}">
        <span class="avatar-portrait" aria-hidden="true" style="background-position:${index*100/(AVATARS.length-1)}% 50%"></span>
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
      setGuessMode(false);
      $('modal-settings').classList.add('hidden');
      $('modal-confirm-guess').classList.add('hidden');
      $('modal-inspect').classList.add('hidden');
      showScreen('lobby');
      if (state.scene3d) state.scene3d.setCameraMode('lobby');
      renderLobby(room);
    } else {
      showScreen('game');
      state.scene3d?.setCameraMode('table');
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

    // Top-Center Turn Header + Sub-instruction
    $('turn-title').textContent = room.phase === 'finished' ? '本局结束'
      : isMyTurn ? '轮到你提问' : (currentTurnPlayer?.name || '玩家') + ' 正在提问';
    const canPass = room.phase === 'playing' && !room.isPractice && (isMyTurn || isHost);
    $('btn-next-turn').classList.toggle('hidden', !canPass);
    $('seat-controls').classList.toggle('hidden', room.players.length < 3);
    const canGuess = room.phase === 'playing' && me && !me.exploded && !room.guessingPlayerId;
    $('btn-toggle-guess').disabled = !canGuess;
    if (!canGuess) setGuessMode(false);
    $('btn-music-game').textContent = Sound.isBgmPlaying() ? '关闭音乐' : '播放音乐';
    syncBoardVisuals();
  }

  function syncBoardVisuals() {
    const room = state.room;
    if (!room) return;
    const eliminated = room.myEliminatedIds || [];
    $('btn-reset-board').disabled = !eliminated.length || room.phase !== 'playing';
    state.scene3d?.updateCardRackStates(eliminated);
  }

  function openConfirmGuess(card) {
    const room = state.room;
    const me = room ? room.players.find((p) => p.id === state.playerId) : null;
    state.pendingGuessCard = card;
    showCardArt($('confirm-guess-emoji'),card);
    $('confirm-guess-name').textContent = card.name;
    if (me && me.lives > 1) {
      $('confirm-guess-warn').textContent = `🎈 你还剩 ${me.lives} 个气球，猜错会戳破 1 个气球！`;
    } else {
      $('confirm-guess-warn').textContent = '⚠️ 猜错你的 3D 小人就会原地膨胀爆成漫天白棉！';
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
      $('finish-subtitle').textContent = '其他小人全都爆棉出局，唯一幸存者获得 +3 pts！';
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

  // ==================== EVENT BINDINGS & KEYBOARD SHORTCUTS ====================
  function bindEvents() {
    $('input-name').value = state.name;

    const params = new URLSearchParams(location.search);
    const urlRoom = (params.get('room') || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4);
    if (urlRoom) {
      $('input-room-code').value = urlRoom;
      // When opened via an invite link, promote Join Room above Create Room so friends don't accidentally create a new room!
      const actionsBox = document.querySelector('.home-actions');
      const joinRow = document.querySelector('.join-row');
      const createBtn = $('btn-create-room');
      if (actionsBox && joinRow && createBtn) {
        actionsBox.insertBefore(joinRow, createBtn);
        $('btn-join-room').textContent = `🚪 加入 ${urlRoom}`;
        createBtn.classList.remove('btn-primary');
        createBtn.classList.add('btn-outline');
        createBtn.innerHTML = '<span>或者：自己创建新房间</span>';
      }
      showToast(`已填入好友房间号 ${urlRoom}，输入昵称点加入即可！`, 'success');
    }

    $('btn-create-room').addEventListener('click', () => {
      const name = $('input-name').value.trim();
      if (!name) { showToast('先起个好听的昵称吧！', 'error'); $('input-name').focus(); return; }
      state.name = name;
      localStorage.setItem('som_player_name', name);
      showToast('正在创建 3D 圆桌房间...', 'info');
      connectAndSend({ type: 'create_room', name, avatar: state.avatar, playerId: state.playerId });
    });

    $('btn-join-room').addEventListener('click', () => {
      const name = $('input-name').value.trim();
      const code = $('input-room-code').value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      if (!name) { showToast('先输入你的昵称哦！', 'error'); $('input-name').focus(); return; }
      if (code.length < 4) { showToast('请输入 4 位房间号', 'error'); $('input-room-code').focus(); return; }
      $('input-room-code').value = code;
      state.name = name;
      localStorage.setItem('som_player_name', name);
      showToast(`正在加入房间 ${code}...`, 'info');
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
      showToast(`已切换为小人【${next.name}】！`, 'info');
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
    $('seat-prev').addEventListener('click', () => state.scene3d.stepSeat(-1));
    $('seat-next').addEventListener('click', () => state.scene3d.stepSeat(1));
    $('btn-music-game').addEventListener('click', toggleRecordPlayerMusic);
    $('btn-settings').addEventListener('click', () => $('modal-settings').classList.remove('hidden'));
    $('btn-close-settings').addEventListener('click', () => $('modal-settings').classList.add('hidden'));
    $('btn-next-turn').addEventListener('click', () => sendWS({type:'next_turn'}));
    $('btn-toggle-guess').addEventListener('click', () => {
      const room = state.room;
      if (!room || room.phase !== 'playing') return;
      const choices = room.boardCards.filter(card=>!room.myEliminatedIds.includes(card.id));
      if (!state.guessMode && !choices.length) return showToast('没有剩余牌，请先翻回一张');
      Sound.pop();
      if (!state.guessMode && choices.length === 1) return openConfirmGuess(choices[0]);
      setGuessMode(!state.guessMode);
    });
    if (document.fullscreenEnabled) {
      $('btn-fullscreen').classList.remove('hidden');
      $('btn-fullscreen').addEventListener('click', async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch { showToast('当前浏览器不支持全屏'); }
      });
    }

    $('btn-reset-board').addEventListener('click', () => {
      if (!state.room) return;
      Sound.flip();
      setGuessMode(false);
      state.room.myEliminatedIds = [];
      syncBoardVisuals();
      sendWS({ type: 'reset_board' });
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

    ['modal-confirm-guess', 'modal-inspect', 'modal-rules', 'modal-pwa', 'modal-settings'].forEach((id) => {
      $(id).addEventListener('click', (e) => {
        if (e.target.id !== id) return;
        if (id === 'modal-confirm-guess') state.pendingGuessCard = null;
        $(id).classList.add('hidden');
      });
    });

    window.addEventListener('keydown', e => {
      if (state.room?.phase !== 'playing' || e.repeat) return;
      const modal = document.querySelector('.modal-backdrop:not(.hidden)');
      if (modal) {
        if (e.key === 'Escape' && modal.id !== 'modal-finish') modal.click();
        return;
      }
      if (e.key === 'Escape') setGuessMode(false);
      if (e.key.toLowerCase() === 'n' && !$('btn-next-turn').classList.contains('hidden')) $('btn-next-turn').click();
      if (e.key === 'Home') state.scene3d?.recenterCamera();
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
        onSwipeCards: on3DSwipeCards,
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
