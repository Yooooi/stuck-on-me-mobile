(() => {
  'use strict';

  const AVATARS = [
    { id: 'bear', name: '小熊', color: '#d48d53' },
    { id: 'bunny', name: '兔兔', color: '#f6ede0' },
    { id: 'cat', name: '橘猫', color: '#f09b4e' },
    { id: 'fox', name: '狐狸', color: '#de6638' },
    { id: 'frog', name: '蛙蛙', color: '#76b365' },
    { id: 'shiba', name: '柴犬', color: '#e3a854' },
    { id: 'penguin', name: '企鹅', color: '#4f6d8c' },
    { id: 'sheep', name: '小羊', color: '#efe8dd' }
  ];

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

    return {
      isMuted: () => muted,
      toggleMute: () => {
        muted = !muted;
        localStorage.setItem('som_muted', muted ? '1' : '0');
        return muted;
      },
      flip() {
        tone(340, 0.055, 'triangle', 0.13);
        tone(520, 0.045, 'sine', 0.08, 0.02);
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
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.45);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.5);

        const bufferSize = Math.floor(c.sampleRate * 0.35);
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
        [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => tone(n, 0.22, 'triangle', 0.14, idx * 0.1));
      }
    };
  })();

  // ==================== APP STATE ====================
  const state = {
    ws: null,
    pingTimer: null,
    reconnectTimer: null,
    playerId: localStorage.getItem('som_player_id') || generateId(),
    name: localStorage.getItem('som_player_name') || '',
    avatar: localStorage.getItem('som_player_avatar') || 'bear',
    roomCode: '',
    room: null,
    cameraView: 'table', // 'table' | 'board' during game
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

  function syncMuteButtons() {
    const icon = Sound.isMuted() ? '🔇' : '🔊';
    document.querySelectorAll('.mute-btn').forEach((btn) => {
      btn.textContent = icon;
    });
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
      showToast('网络波动，正在尝试重新回到 3D 圆桌...', 'info');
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
        $('modal-boom').classList.add('hidden');
        if (state.scene3d) {
          state.scene3d.setGuessMode(false, []);
          state.scene3d.setOnlyShowAlive(false, []);
          state.scene3d.setCameraMode('table');
        }
        Sound.turn();
        showToast(`第 ${msg.roundNumber} 局开始！卡包：${msg.deckName}`, 'success');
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
          showToast(`你回应了：${msg.emoji} ${msg.label}`, 'info');
        }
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
      showToast(`🎉 ${msg.playerName} 猜中了【${msg.actualCard.name}】！`, 'success');
      return;
    }

    // Wrong guess! 3D Explosion!
    Sound.boom();
    setGameCameraView('table');
    if (state.scene3d) {
      state.scene3d.triggerExplosion(msg.playerId);
    }

    if (msg.exploded) {
      $('boom-puppet-wrap').textContent = '💥🧸💨';
      $('boom-title').textContent = `${msg.playerName} 炸飞啦！`;
      const actualName = msg.actualCard ? `【${msg.actualCard.emoji} ${msg.actualCard.name}】` : '神秘牌';
      $('boom-desc').innerHTML = `TA 大胆猜了 <strong>${msg.guessedCard.emoji} ${msg.guessedCard.name}</strong>，结果额头上其实贴着 <strong>${actualName}</strong>！`;
      // Brief 550ms delay so player watches the gorgeous 3D felt explosion first!
      setTimeout(() => {
        $('modal-boom').classList.remove('hidden');
      }, 550);
    } else {
      showToast(
        `💥 ${msg.playerName} 猜【${msg.guessedCard.name}】错啦！还剩 ${msg.remainingLives} 条命`,
        'error'
      );
    }
  }

  // ==================== 3D INTERACTION CALLBACKS ====================
  function on3DCardTap(cardId) {
    const room = state.room;
    if (!room || room.phase !== 'playing') return;
    const card = room.boardCards.find((c) => c.id === cardId);
    if (!card) return;

    // If user tapped the card rack while looking across the table, smoothly zoom down to the board first!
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

  // ==================== CAMERA VIEW CONTROL ====================
  function setGameCameraView(view) {
    state.cameraView = view;
    if (state.scene3d) {
      state.scene3d.setCameraMode(view);
    }
    updateGameCameraHUD();
  }

  function updateGameCameraHUD() {
    const isBoard = state.cameraView === 'board';
    const remaining = state.room ? (state.room.boardCards.length - (state.room.myEliminatedIds || []).length) : 24;

    $('btn-toggle-camera').textContent = isBoard ? '👀 抬头看大家' : `🃏 低头翻牌板 (${remaining})`;
    $('turn-pill').classList.toggle('hidden', isBoard);
    $('react-row').classList.toggle('hidden', isBoard);
    $('board-tools-row').classList.toggle('hidden', !isBoard);
    $('camera-hint-badge').classList.toggle('hidden', isBoard);
    $('camera-hint-badge').textContent = '👆 左右滑动环视圆桌 · 点玩偶放大额头牌';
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

    if (state.scene3d) {
      state.scene3d.syncRoom(room, state.playerId);
    }

    if (room.phase === 'lobby') {
      $('modal-finish').classList.add('hidden');
      $('modal-boom').classList.add('hidden');
      showScreen('lobby');
      if (state.scene3d) state.scene3d.setCameraMode('lobby');
      renderLobby(room);
    } else {
      showScreen('game');
      if (state.scene3d && state.scene3d.cameraMode !== 'table' && state.scene3d.cameraMode !== 'board') {
        state.scene3d.setCameraMode(state.cameraView);
      }
      renderGameHUD(room);
      if (room.phase === 'finished') {
        // Delay finish modal slightly if explosion just triggered
        setTimeout(() => {
          if (state.room && state.room.phase === 'finished' && $('modal-boom').classList.contains('hidden')) {
            renderFinishModal(state.room);
          }
        }, 700);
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

    if (room.phase === 'finished') {
      $('turn-pill').innerHTML = '🎉 本局已结束！看看全员额头牌大揭秘';
    } else if (me && me.exploded) {
      $('turn-pill').innerHTML = '💥 你已经炸飞啦，现在是快乐围观视角！';
    } else if (room.isPractice) {
      $('turn-pill').innerHTML = '🧸 <span class="highlight-turn">3D 练习模式</span>：先看对面玩偶，再点下方翻牌板排雷！';
    } else if (isMyTurn) {
      $('turn-pill').innerHTML = '🎤 <span class="highlight-turn">轮到你提问啦！</span>问完点下一位或直接猜词';
    } else if (currentTurnPlayer) {
      $('turn-pill').innerHTML = `👂 轮到 <span class="highlight-turn">${escapeHtml(currentTurnPlayer.name)}</span> 提问，听完点下方回应`;
    } else {
      $('turn-pill').textContent = '3D 圆桌进行中...';
    }

    const canAdvance = room.phase === 'playing' && (isMyTurn || isHost) && !room.isPractice;
    $('btn-next-turn').classList.toggle('hidden', !canAdvance);
    $('btn-next-turn').textContent = isMyTurn ? '下一位 →' : '切下一位 →';

    const canGuess = room.phase === 'playing' && me && !me.exploded;
    $('btn-toggle-guess').classList.toggle('hidden', !canGuess);
    $('btn-toggle-guess').textContent = state.guessMode ? '取消猜词' : '🎯 我要猜词';
    $('guess-mode-banner').classList.toggle('hidden', !state.guessMode || !canGuess);

    syncBoardVisuals();
  }

  function syncBoardVisuals() {
    const room = state.room;
    if (!room) return;
    const total = room.boardCards.length;
    const remaining = total - (room.myEliminatedIds || []).length;
    $('remaining-count').textContent = String(remaining);
    $('btn-filter-alive').classList.toggle('active', state.onlyShowAlive);

    if (state.scene3d) {
      state.scene3d.updateCardRackStates(room.myEliminatedIds || []);
    }
    updateGameCameraHUD();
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
      $('confirm-guess-warn').textContent = '⚠️ 猜错你的 3D 毛毡玩偶就会「嘭」地炸飞哦！';
    }
    $('modal-confirm-guess').classList.remove('hidden');
  }

  function renderFinishModal(room) {
    const isHost = room.hostId === state.playerId;
    const winner = room.players.find((p) => p.id === room.winnerId);

    if (room.finishReason === 'guessed' && winner) {
      $('finish-icon').textContent = '👑';
      $('finish-title').textContent = `${winner.name} 猜中啦！`;
      $('finish-subtitle').textContent = `神探附体！精准猜出了额头上的【${winner.card ? winner.card.name : ''}】！`;
    } else if (room.finishReason === 'last_standing' && winner) {
      $('finish-icon').textContent = '👑';
      $('finish-title').textContent = `${winner.name} 笑到最后！`;
      $('finish-subtitle').textContent = '其他毛毡玩偶全都炸飞啦，唯一幸存者获胜！';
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
            <span class="reveal-player">${escapeHtml(p.name)}${tag}</span>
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

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    $('input-name').value = state.name;

    const params = new URLSearchParams(location.search);
    const urlRoom = (params.get('room') || '').trim().toUpperCase().slice(0, 4);
    if (urlRoom) $('input-room-code').value = urlRoom;

    $('btn-create-room').addEventListener('click', () => {
      const name = $('input-name').value.trim();
      if (!name) {
        showToast('先起个好听的昵称吧！', 'error');
        $('input-name').focus();
        return;
      }
      state.name = name;
      localStorage.setItem('som_player_name', name);
      connectAndSend({ type: 'create_room', name, avatar: state.avatar, playerId: state.playerId });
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
      showToast(`已切换为 3D 毛毡【${next.name}】！`, 'info');
    });

    $('btn-copy-link').addEventListener('click', () => {
      if (!state.room) return;
      const inviteUrl = `${location.origin}/?room=${state.room.code}`;
      copyText(`🧸 来玩《贴我头上 3D》手机联机版！\n房间号：${state.room.code}\n点链接进房：${inviteUrl}`, '邀请链接已复制，快发微信群！');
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

    // 3D Camera Switcher
    $('btn-toggle-camera').addEventListener('click', () => {
      Sound.pop();
      setGameCameraView(state.cameraView === 'table' ? 'board' : 'table');
    });

    $('btn-next-turn').addEventListener('click', () => sendWS({ type: 'next_turn' }));

    $('btn-toggle-guess').addEventListener('click', () => {
      state.guessMode = !state.guessMode;
      Sound.pop();
      if (state.guessMode) {
        setGameCameraView('board');
      }
      if (state.scene3d) {
        state.scene3d.setGuessMode(state.guessMode, state.room ? state.room.myEliminatedIds : []);
      }
      renderGameHUD(state.room);
    });

    $('btn-cancel-guess').addEventListener('click', () => {
      state.guessMode = false;
      if (state.scene3d) state.scene3d.setGuessMode(false, state.room ? state.room.myEliminatedIds : []);
      renderGameHUD(state.room);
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

    // Confirm Guess Modal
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

    const closeBoomModal = () => {
      $('modal-boom').classList.add('hidden');
      if (state.room && state.room.phase === 'finished') {
        renderFinishModal(state.room);
      }
    };
    $('btn-close-boom').addEventListener('click', closeBoomModal);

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
    $('modal-boom').addEventListener('click', (e) => {
      if (e.target.id === 'modal-boom') closeBoomModal();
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
    // Boot real-time 3D Cottage Engine
    state.scene3d = new window.StuckOnMe3D.Scene3D(
      $('scene-canvas'),
      $('scene-labels'),
      {
        onCardTap: on3DCardTap,
        onPuppetTap: on3DPuppetTap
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
