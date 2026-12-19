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
    turnRemainingLocal: 50,
    countdownKey: null,
    deadline: 0,
    pendingBoard: [],
    resyncBoard: false,
    passSent: null,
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
    if(name!=='lobby' && packOpen()) closePacks();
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

  function startTurnCountdown(room) {
    const key = room.code + '/' + room.turnId;
    const deadline = Date.now() + (room.turnRemainingMs ?? room.turnRemaining * 1000);
    if (state.countdownKey !== key) {
      setGuessMode(false);
      state.countdownKey = key;
      state.deadline = deadline;
      state.passSent = null;
    } else {
      // Late room snapshots must not restart or extend a running turn.
      state.deadline = Math.min(state.deadline, deadline);
    }
    clearInterval(state.turnTickTimer);
    tickCountdown();
    state.turnTickTimer = setInterval(tickCountdown, 100);
  }

  function tickCountdown() {
    const seconds = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    if (state.turnRemainingLocal !== seconds) {
      state.turnRemainingLocal = seconds;
      renderTimerPill();
    }
    if (!seconds) {
      $('btn-next-turn').disabled = true;
      disableGuess();
    }
    if (state.pendingGuessCard && state.room?.finalPlayerId === state.playerId) {
      $('confirm-guess-warn').textContent = '最后一轮只可提交一次，剩余 ' + seconds + ' 秒';
    }
    // The server advances the turn even when every browser is in the background.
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
      if (ws !== state.ws) return;
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      handleServerMessage(msg);
    });

    ws.addEventListener('close', () => {
      if (ws !== state.ws) return;
      clearTimeout(connectTimer);
      clearInterval(state.pingTimer);
      state.connecting = false;
      if (!opened && !state.roomCode && !state.manualLeave) {
        showToast('无法连接到联机服务器，请检查网络或用默认浏览器打开', 'error');
        return;
      }
      if (state.manualLeave || !state.roomCode) return;
      disableGuess();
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
        state.resyncBoard = true;
        state.passSent = null;
        state.countdownKey = null;
        state.playerId = msg.playerId;
        state.roomCode = msg.roomCode;
        sessionStorage.setItem('som_player_id', state.playerId);
        sessionStorage.setItem('som_active_room', state.roomCode);
        const url = new URL(location.href);
        url.searchParams.set('room', state.roomCode);
        history.replaceState(null, '', url.toString());
        Sound.pop();
        break;

      case 'room_state': {
        const old = state.room;
        const room = msg.room;
        if (old?.code === room.code && old.roundNumber === room.roundNumber && old.turnId > room.turnId) break;
        const sameRound = old?.code === room.code && old.roundNumber === room.roundNumber;
        if (!sameRound || room.phase !== 'playing') {
          state.pendingBoard = [];
        } else {
          applyBoardSnapshot(room, room.boardSeq < old.boardSeq ? old : room);
        }
        state.room = room;
        if (state.resyncBoard) {
          state.resyncBoard = false;
          for (const edit of state.pendingBoard) sendWS(edit);
        }
        renderRoomState();
        break;
      }

      case 'board_sync': {
        const room = state.room;
        if (room?.phase === 'playing' && msg.roundNumber === room.roundNumber && msg.boardSeq >= room.boardSeq) {
          applyBoardSnapshot(room, msg);
          syncBoardVisuals();
        }
        break;
      }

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
        if (msg.turnId !== state.room?.turnId) break;
        Sound.turn();
        if (msg.playerId !== state.playerId) state.scene3d?.focusPlayer(msg.playerId);
        else state.scene3d?.recenterCamera();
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
        state.passSent = null;
        $('btn-next-turn').disabled = true;
        Sound.drumroll();
        disableGuess();
        if (state.scene3d) state.scene3d.focusPlayer(msg.playerId);
        showResultBanner(
          'drumroll',
          `🥁 ${escapeHtml(msg.playerName)} 正在揭晓最终猜测！`,
          `TA 锁定了【${escapeHtml(msg.guessedCard.name)}】……到底对不对呢？`,
          2200
        );
        break;

      case 'guess_result':
        handleGuessResult(msg);
        break;
    }
  }

  function handleGuessResult(msg) {
    if (msg.playerId === state.playerId) setGuessMode(false);

    if (msg.correct) {
      Sound.win();
      if (state.scene3d) state.scene3d.triggerVictoryConfetti();
      showResultBanner(
        'win',
        `第 ${msg.guessRank} 个猜中 · ${escapeHtml(msg.playerName)} +${msg.earnedPoints} 分`,
        `额头牌是【${escapeHtml(msg.actualCard.name)}】`,
        2400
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
      const actualStr = msg.actualCard ? `${escapeHtml(msg.actualCard.name)}` : '神秘牌';
      showResultBanner(
        'wrong',
        `💥 ${escapeHtml(msg.playerName)} 猜错出局 · 本局 0 分`,
        `实际额头牌：${actualStr} · 猜测：${escapeHtml(msg.guessedCard.name)}`,
        4500
      );
    } else {
      Sound.balloonPop();
      if (state.scene3d) state.scene3d.triggerExplosion(msg.playerId, false);
      showResultBanner(
        'wrong',
        `🎈 ${escapeHtml(msg.playerName)} 猜【${escapeHtml(msg.guessedCard.name)}】错啦！本次 0 分，戳破 1 个气球`,
        `剩余气球生命：${'🎈'.repeat(msg.remainingLives)}（已帮你自动拍倒该卡）`,
        3600
      );
    }
  }

  // ==================== 3D INTERACTION CALLBACKS ====================
  function applyEdit(ids, edit) {
    for (const id of edit.cardIds || [edit.cardId]) {
      if (edit.eliminated) ids.add(id);
      else ids.delete(id);
    }
  }

  // Replay only the local taps that the server has not acknowledged yet.
  function applyBoardSnapshot(room, snapshot) {
    room.boardSeq = snapshot.boardSeq;
    state.pendingBoard = state.pendingBoard.filter(edit => edit.boardSeq > snapshot.boardSeq);
    const ids = new Set(snapshot.myEliminatedIds);
    for (const edit of state.pendingBoard) applyEdit(ids, edit);
    room.myEliminatedIds = [...ids];
  }

  function editBoard(change) {
    const room = state.room;
    const last = state.pendingBoard[state.pendingBoard.length - 1];
    const edit = {...change, roundNumber: room.roundNumber, boardSeq: (last?.boardSeq ?? room.boardSeq) + 1};
    const ids = new Set(room.myEliminatedIds);
    applyEdit(ids, edit);
    room.myEliminatedIds = [...ids];
    state.pendingBoard.push(edit);
    Sound.flip();
    syncBoardVisuals();
    if (state.ws?.readyState === WebSocket.OPEN && !state.resyncBoard) sendWS(edit);
  }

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
      editBoard({type:'toggle_card', cardId, eliminated:!room.myEliminatedIds.includes(cardId)});
    }
  }

  function on3DSwipeCards(cardIds) {
    const room = state.room;
    if (room?.phase !== 'playing' || state.guessMode) return;
    const fresh = cardIds.filter(id => !room.myEliminatedIds.includes(id));
    if (fresh.length) editBoard({type:'batch_toggle_cards', cardIds:fresh, eliminated:true});
  }

  function showCardArt(element, card) {
    const patch = document.createElement('canvas');
    patch.width = patch.height = 256;
    const ctx = patch.getContext('2d');
    ctx.translate(-32,-23);
    window.CardArt.draw(ctx,card);
    element.replaceChildren(patch);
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
    $('inspect-hint').textContent = room.deckId==='anime'
      ? '建议围绕人物关系、经历和能力提问'
      : p.card.hint ? `特征小提示：${p.card.hint}` : '';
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

  function canGuessNow() {
    const room=state.room;
    if (room?.phase !== 'playing' || room.currentTurnId !== state.playerId ||
        room.guessingPlayerId || state.passSent === room.turnId ||
        state.ws?.readyState !== WebSocket.OPEN || Date.now() >= state.deadline) return false;
    const me=room.players.find(p=>p.id===state.playerId);
    return !!me && !me.exploded && !me.solved;
  }

  function disableGuess() {
    $('btn-toggle-guess').disabled = true;
    $('btn-confirm-guess-ok').disabled = true;
    if (state.guessMode || state.pendingGuessCard) setGuessMode(false);
  }

  function setGuessMode(enabled) {
    if (!enabled) {
      state.pendingGuessCard = null;
      $('modal-confirm-guess').classList.add('hidden');
    }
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
      if (room.phase === 'playing') startTurnCountdown(room);
      renderGameHUD(room);
      if (room.phase === 'playing') {
        $('modal-finish').classList.add('hidden');
      } else if (room.phase === 'finished') {
        clearInterval(state.turnTickTimer);
        state.pendingGuessCard = null;
        for (const id of ['modal-confirm-guess','modal-inspect','modal-settings','modal-rules']) $(id).classList.add('hidden');
        setTimeout(() => {
          if (state.room?.phase === 'finished' && state.room.roundNumber === room.roundNumber) {
            $('result-banner').classList.add('hidden');
            renderFinishModal(state.room);
          }
        }, 1600);
      }
    }
  }

  // A local draft prevents a half-finished combination from reaching other seats.
  let draft = [], editingRound = 0, previewIndex = 0, catalog = null;
  const planKey = room => room.hostId+'|'+JSON.stringify(room.roundDecks);
  const packLabel = ids => ids.length===1 ? state.room.decks.find(d=>d.id===ids[0]).name
    : ids.length ? ids.length+' 选 1' : '待选择';
  const packHost = () => state.room?.hostId === state.playerId;
  const packOpen = () => !$('modal-decks').classList.contains('hidden');
  function cardCanvas(card, full=false) {
    const art=document.createElement('canvas');
    art.width=full ? 160 : 128;
    art.height=full ? 200 : 128;
    const ctx=art.getContext('2d');
    ctx.scale(.5,.5);
    if(full) window.CardArt.face(ctx,card);
    else {
      ctx.translate(-32,-23);
      window.CardArt.draw(ctx,card);
    }
    art.setAttribute('aria-label',card.name);
    return art;
  }

  function lobbyPacks(room) {
    const covers = room.roundDecks.map(ids=>room.decks.find(d=>d.id===ids[0]));
    $('pack-title').textContent='一盘三局 · 每局抽一包';
    $('pack-sub').textContent=room.roundDecks.map(packLabel).join(' / ');
    $('pack-edit').textContent=packHost() ? '选卡包 ›' : '查看 ›';
    $('pack-covers').replaceChildren(...covers.map(d=>cardCanvas(d.cover)));
    if(packOpen() && $('modal-decks').dataset.selection!==planKey(room)) openPacks();
  }
  function openPacks() {
    const host=packHost();
    $('modal-decks').dataset.selection=planKey(state.room);
    draft=state.room.roundDecks.map(ids=>new Set(ids));
    editingRound=0;
    $('pack-heading').textContent=host ? '设置三局卡包' : '三局卡包';
    $('pick-all').parentElement.classList.toggle('hidden',!host);
    $('apply-packs').textContent=host ? '保存' : '关闭';
    $('pack-rounds').replaceChildren(...draft.map((_,i)=>{
      const tab=document.createElement('button');
      tab.type='button';
      tab.append('第 '+(i+1)+' 局',document.createElement('small'));
      tab.onclick=()=>{
        editingRound=i;
        $('deck-list').scrollTop=0;
        syncPacks();
      };
      return tab;
    }));
    $('deck-list').replaceChildren();
    for(const deck of state.room.decks) {
      const btn=document.createElement('button');
      btn.type='button';
      btn.dataset.deck=deck.id;
      btn.className='deck-card';
      btn.disabled=!host;
      btn.append(cardCanvas(deck.cover),document.createTextNode(deck.name));
      btn.onclick=()=>{
        Sound.flip();
        const selection=draft[editingRound];
        if(selection.has(deck.id)) selection.delete(deck.id);
        else selection.add(deck.id);
        syncPacks();
      };
      btn.setAttribute('aria-label',deck.name);
      $('deck-list').append(btn);
    }
    $('modal-decks').classList.remove('hidden');
    showPreview(false);
    $('deck-list').scrollTop=0;
    $('close-packs').focus();
  }
  function syncPacks(){
    const selection=draft[editingRound];
    const empty=draft.findIndex(ids=>!ids.size);
    $('pool-count').textContent=empty>=0 ? '第 '+(empty+1)+' 局至少选一包'
      : selection.size===1 ? '固定使用'+packLabel([...selection])
      : '从 '+selection.size+' 包中随机抽 1 包';
    $('show-cards').disabled=!selection.size;
    $('apply-packs').disabled=empty>=0;
    $('pick-all').disabled=selection.size===state.room.decks.length;
    $('clear-packs').disabled=!selection.size;
    Array.from($('pack-rounds').children).forEach((tab,i)=>{
      tab.setAttribute('aria-pressed',String(editingRound===i));
      tab.querySelector('small').textContent=packLabel([...draft[i]]);
    });
    for(const el of $('deck-list').children){
      el.setAttribute('aria-pressed',String(selection.has(el.dataset.deck)));
    }
  }
  function showPreview(enabled){
    $('pack-preview').classList.toggle('hidden',!enabled);
    $('pack-rounds').classList.toggle('hidden',enabled);
    $('pack-tools').classList.toggle('hidden',enabled);
    $('deck-list').classList.toggle('hidden',enabled);
    $('show-cards').textContent=enabled ? '返回卡包' : '查看卡牌';
    if(enabled){previewIndex=0;renderPreview();}
    syncPacks();
  }
  async function renderPreview(){
    const list=$('preview-cards');
    const selection=draft[editingRound];
    const choices=state.room.decks.filter(d=>selection.has(d.id));
    const deck=choices[previewIndex];
    $('preview-title').textContent=deck.name+' · '+deck.count+' 张'+
      (choices.length>1 ? ' ('+(previewIndex+1)+' / '+choices.length+')' : '');
    const showHints=['literature','songs','anime','cuisine','cities','pets','cs2'].includes(deck.id);
    $('preview-detail').textContent=deck.description;
    $('preview-detail').classList.toggle('hidden',!showHints && deck.id!=='sanguosha');
    for(const id of ['prev-pack','next-pack']) $(id).disabled=choices.length===1;
    if(!catalog){
      list.textContent='正在打开卡包…';
      try {
        const res=await fetch('/api/decks?cards=1');
        if(!res.ok) throw Error();
        catalog=(await res.json()).decks;
      } catch {
        list.textContent='卡牌加载失败，请返回后重试';
        return;
      }
    }
    if(!packOpen() || choices[previewIndex]!==deck || selection!==draft[editingRound] || !selection.has(deck.id))return;
    const cards=catalog.find(d=>d.id===deck.id).cards;
    list.classList.toggle('anime-catalog',deck.id==='anime');
    if(deck.id==='anime'){
      // Keep the four related candidates together in the catalogue only.
      const groups=new Map();
      for(const card of cards){
        if(!groups.has(card.series)){
          const group=document.createElement('section');
          const title=document.createElement('h4');
          const region=document.createElement('span');
          region.textContent=card.region==='cn' ? '国漫' : '日漫';
          region.className=card.region;
          title.append(region,card.hint.split(' · ').pop());
          group.append(title);
          groups.set(card.series,group);
        }
        groups.get(card.series).append(cardCanvas(card,true));
      }
      list.replaceChildren(...groups.values());
      list.scrollTop=0;
      return;
    }
    list.replaceChildren(...cards.map(card=>{
      const art=cardCanvas(card,true);
      if(!showHints) return art;
      const item=document.createElement('figure');
      const caption=document.createElement('figcaption');
      caption.textContent=card.hint.split(' · ').pop();
      item.append(art,caption);
      return item;
    }));
    list.scrollTop=0;
  }
  function closePacks(){
    $('modal-decks').classList.add('hidden');
    $('preview-cards').replaceChildren();
  }
  function bindPacks(){
    $('open-packs').onclick=openPacks;
    $('close-packs').onclick=closePacks;
    $('modal-decks').onclick=e=>{ if(e.target===$('modal-decks')) closePacks(); };
    $('clear-packs').onclick=()=>{
      draft[editingRound].clear();
      syncPacks();
    };
    $('pick-all').onclick=()=>{
      draft[editingRound]=new Set(state.room.decks.map(d=>d.id));
      syncPacks();
    };
    $('apply-packs').onclick=()=>{
      if(packHost() && draft.every(s=>s.size)) {
        sendWS({type:'update_settings',roundDecks:draft.map(s=>[...s])});
      }
      closePacks();
    };
    $('show-cards').onclick=()=>showPreview($('pack-preview').classList.contains('hidden'));
    for(const [id,delta] of [['prev-pack',-1],['next-pack',1]]){
      $(id).onclick=()=>{
        const count=draft[editingRound].size;
        previewIndex=(previewIndex+delta+count)%count;
        renderPreview();
      };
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

    lobbyPacks(room);

    $('host-start-controls').classList.toggle('hidden', !isHost);
    $('guest-wait-banner').classList.toggle('hidden', isHost);

    if (isHost) {
      const connectedCount = humans.filter((p) => p.connected).length;
      $('btn-start-game').disabled = connectedCount < 2;
      $('btn-start-game').textContent = connectedCount < 2 ? '🚀 开始第 1 局（至少 2 人）' : `🚀 开始第 1 局（${connectedCount} 人已就位）`;
      $('btn-start-practice').classList.toggle('hidden', connectedCount >= 2);
    }
  }

  function renderGameHUD(room) {
    const isHost = room.hostId === state.playerId;
    const me = room.players.find((p) => p.id === state.playerId);
    const currentTurnPlayer = room.players.find((p) => p.id === room.currentTurnId);
    const isMyTurn = room.currentTurnId === state.playerId;

    $('game-room-chip').textContent = room.code;
    $('match-label').textContent = '第 '+room.roundInMatch+' 局 · '+room.deckName;
    $('game-deck-chip').textContent = `第 ${room.roundInMatch} / ${room.roundDecks.length} 局 · ${room.deckIcon} ${room.deckName}`;
    $('btn-back-lobby-game').classList.toggle('hidden', !isHost);

    // Score, Balloons & Party Meter (0/3)
    $('my-points').textContent = String(me ? me.points || 0 : 0);
    const partyLv = room.partyLevel || 0;
    $('party-level-text').textContent = `${partyLv}/3`;
    $('party-bar-fill').style.width = `${(partyLv / 3) * 100}%`;

    const bBadge = $('my-balloons-badge');
    if (room.livesMode === 3 && me && !me.exploded && !me.solved && !room.finalPlayerId) {
      bBadge.textContent = '🎈'.repeat(Math.max(0, me.lives));
      bBadge.classList.remove('hidden');
    } else {
      bBadge.classList.add('hidden');
    }

    const last = !!room.finalPlayerId && room.phase === 'playing';
    const speaker = currentTurnPlayer?.name || '玩家';
    $('turn-title').textContent = room.phase === 'finished' ? '本局结束'
      : last ? (isMyTurn ? '最后一轮 · 请作答' : '最后一轮 · ' + speaker)
      : isMyTurn ? '轮到你提问' : speaker + ' 正在提问';
    if (last) $('turn-header-box').style.opacity = '1';
    const canPass = room.phase === 'playing' && !room.guessingPlayerId && (isMyTurn || (isHost && !last));
    const pass = $('btn-next-turn');
    pass.disabled = !canPass || state.passSent === room.turnId || Date.now() >= state.deadline;
    pass.textContent = last && isMyTurn ? '放弃' : '跳过';
    pass.setAttribute('aria-label',pass.textContent);
    pass.title = last ? (isMyTurn ? '放弃最后一轮，本局得 0 分' : '最后一轮只能由本人作答')
      : canPass ? '跳过本回合，交给下一位' : '由提问者或房主跳过';
    $('seat-controls').classList.toggle('hidden', room.players.length < 3);
    if (canGuessNow()) {
      $('btn-toggle-guess').disabled = false;
      $('btn-confirm-guess-ok').disabled = false;
    } else {
      disableGuess();
    }
    $('btn-music-game').textContent = Sound.isBgmPlaying() ? '关闭音乐' : '播放音乐';
    syncBoardVisuals();
  }

  function syncBoardVisuals() {
    const room = state.room;
    if (!room) return;
    const eliminated = room.myEliminatedIds || [];
    state.scene3d?.updateCardRackStates(eliminated);
  }

  function openConfirmGuess(card) {
    if (!canGuessNow()) return disableGuess();
    const room = state.room;
    const me = room ? room.players.find((p) => p.id === state.playerId) : null;
    state.pendingGuessCard = card;
    showCardArt($('confirm-guess-emoji'),card);
    $('confirm-guess-name').textContent = card.name;
    if (room.finalPlayerId === state.playerId) {
      tickCountdown();
    } else if (me && me.lives > 1) {
      $('confirm-guess-warn').textContent = `🎈 你还剩 ${me.lives} 个气球，猜错会戳破 1 个气球！`;
    } else {
      $('confirm-guess-warn').textContent = '⚠️ 猜错你的 3D 小人就会原地膨胀爆成漫天白棉！';
    }
    $('modal-confirm-guess').classList.remove('hidden');
  }

  function renderFinishModal(room) {
    const isHost = room.hostId === state.playerId;
    const winner = room.players.find((p) => p.id === room.winnerId);

    const last = room.players.find(p=>p.id===room.finalPlayerId);
    const final = room.roundInMatch===room.roundDecks.length;
    const ranked = room.players.filter(p=>p.card || (final && p.roundScores.some(n=>n!=null))).sort((a,b)=>
      Number(a.isBot)-Number(b.isBot) || (final ? b.points-a.points : (a.guessRank ?? Infinity)-(b.guessRank ?? Infinity)));
    const best=ranked[0]?.points || 0;
    const leaders=ranked.filter(p=>!p.isBot && best>0 && p.points===best);
    $('finish-round').textContent='第 '+room.roundInMatch+' 局 · '+room.deckName+(final?' · 三局总成绩':'');
    $('reveal-title').textContent=final ? '总排名 · 第三局额头牌 · 三局得分' : '本局排名 · 额头牌 · 得分';
    $('btn-play-again').textContent=final ? '再来一盘' : '开始第 '+(room.roundInMatch+1)+' 局';
    $('btn-finish-lobby').textContent=final ? '返回大厅换卡包' : '结束本盘并返回大厅';
    $('finish-guest-wait').textContent=final ? '等待房主开启新的一盘' : '等待房主开始下一局';
    const correct = ranked.filter(p=>p.solved).length;
    $('finish-icon').textContent = winner ? '👑' : '⏳';
    $('finish-title').textContent = winner ? `${winner.name} 最先猜中！` : '本局无人猜中';
    $('finish-subtitle').textContent = last?.failure==='timeout'
      ? `${last.name} 最后一轮超时未提交，本局 0 分。`
      : last?.failure==='passed' ? `${last.name} 放弃最后一轮，本局 0 分。`
      : !winner ? '本局所有玩家均得 0 分。'
      : correct === 1 ? `${winner.name} 猜中【${winner.card.name}】，获得 7 分。`
      : `本局共有 ${correct} 人猜中，按猜中顺序计分。`;

    if(final){
      $('finish-icon').textContent=best ? '🏆' : '🏁';
      $('finish-title').textContent=!best ? '本盘无人得分'
        : leaders.length>1 ? leaders.map(p=>p.name).join('、')+' 并列第一'
        : leaders[0].name+' 以 '+best+' 分获胜！';
    }
    const failure = {wrong:'猜错', timeout:'超时', passed:'放弃'};
    $('finish-reveal-list').innerHTML = ranked.map(p=>{
      const result = p.isBot ? '陪练' : !p.card ? '未参加'
        : p.guessRank ? '第'+p.guessRank+'名' : failure[p.failure] || '未猜中';
      const rank = ranked.findIndex(other=>other.points===p.points)+1;
      const place = final && !p.isBot ? '第'+rank+'名 · 本局'+result : result;
      const score = p.isBot ? '' : final
        ? `<span class="round-points">${p.points} 分<small>${p.roundScores.map(n=>n ?? '–').join(' / ')}</small></span>`
        : `<span class="round-points">${p.roundPoints} 分<small>累计 ${p.points}</small></span>`;
      const first = final ? leaders.includes(p) : p.guessRank===1;
      return `<div class="reveal-item${first?' first':''}">
        <span class="reveal-player">${escapeHtml(p.name)}<small>${place}</small></span>
        <span class="reveal-card-pill">${escapeHtml(p.card?.name || '—')}</span>${score}
      </div>`;
    }).join('');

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
    let lastPass = -Infinity;
    $('btn-next-turn').addEventListener('click', () => {
      const room = state.room;
      if (room?.phase !== 'playing' || state.passSent === room.turnId || performance.now() - lastPass < 550) return;
      if (state.ws?.readyState !== WebSocket.OPEN) return showToast('正在重连，请稍后跳过');
      if (room.finalPlayerId && !window.confirm('放弃最后一次作答机会？本局将得 0 分。')) return;
      lastPass = performance.now();
      state.passSent = room.turnId;
      $('btn-next-turn').disabled = true;
      disableGuess();
      sendWS({type:'next_turn', turnId:room.turnId});
    });
    $('btn-toggle-guess').addEventListener('click', () => {
      const room = state.room;
      if (!canGuessNow()) return disableGuess();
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

    $('btn-back-lobby-game').addEventListener('click', () => sendWS({ type: 'back_to_lobby' }));

    $('btn-confirm-guess-cancel').addEventListener('click', () => {
      state.pendingGuessCard = null;
      $('modal-confirm-guess').classList.add('hidden');
    });

    $('btn-confirm-guess-ok').addEventListener('click', () => {
      const card = state.pendingGuessCard;
      if (!card || !canGuessNow()) return disableGuess();
      const {roundNumber,turnId} = state.room;
      disableGuess();
      $('btn-next-turn').disabled = true;
      sendWS({type:'make_guess', cardId:card.id, roundNumber, turnId});
    });

    $('btn-play-again').addEventListener('click', () => {
      const practice = Boolean(state.room && state.room.isPractice);
      sendWS({ type: 'start_game', practice, roundNumber:state.room.roundNumber });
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
      if (packOpen() && e.key==='Escape') { closePacks(); return; }
      if (state.room?.phase !== 'playing' || e.repeat) return;
      const modal = document.querySelector('.modal-backdrop:not(.hidden)');
      if (modal) {
        if (e.key === 'Escape' && modal.id !== 'modal-finish') modal.click();
        return;
      }
      if (e.key === 'Escape') setGuessMode(false);
      if (e.key.toLowerCase() === 'n' && !state.room.finalPlayerId) $('btn-next-turn').click();
      if (e.key === 'Home') state.scene3d?.recenterCamera();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.roomCode && !state.manualLeave) {
        if (state.room?.phase === 'playing') tickCountdown();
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
    bindPacks();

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
