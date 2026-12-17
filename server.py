import asyncio
import json
import os
import random
import socket
import time
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional

from aiohttp import WSMsgType, web

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DECKS_FILE = BASE_DIR / "data" / "decks.json"

ROOM_CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
MAX_PLAYERS = 8
TURN_DURATION_SECONDS = 120

# Official 8 Stuck On Me felt puppet presets
AVATAR_IDS = ["gumdrop", "button", "pretzel", "pine", "tomato", "chestnut", "hazel", "caramel"]

# Official 6 emotes + 4 quick answers
REACTIONS = {
    # 6 Official Emotes (keys 1-6)
    "haha": {"emoji": "😂", "label": "哈哈！", "kind": "emote"},
    "yes": {"emoji": "✅", "label": "是的！", "kind": "answer"},
    "nope": {"emoji": "❌", "label": "不是！", "kind": "answer"},
    "bravo": {"emoji": "👏", "label": "太棒了！", "kind": "emote"},
    "what": {"emoji": "❓", "label": "啥？！", "kind": "emote"},
    "ugh": {"emoji": "😩", "label": "呃…", "kind": "emote"},
    # Additional official Yes/No answers
    "sortof": {"emoji": "🤷", "label": "算吧", "kind": "answer"},
    "noidea": {"emoji": "🤔", "label": "不知道", "kind": "answer"},
}


def load_decks() -> List[Dict[str, Any]]:
    with open(DECKS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


DECKS = load_decks()


def get_deck_summaries() -> List[Dict[str, Any]]:
    return [
        {
            "id": d["id"],
            "name": d["name"],
            "icon": d["icon"],
            "description": d["description"],
            "color": d["color"],
            "isMix": bool(d.get("isMix", False)),
            "count": 24 if d.get("isMix") else len(d["cards"]),
        }
        for d in DECKS
    ]


def get_deck_by_id(deck_id: str) -> Dict[str, Any]:
    for d in DECKS:
        if d["id"] == deck_id:
            return d
    return DECKS[0]


def sample_deck_cards(deck_id: str) -> List[Dict[str, Any]]:
    deck = get_deck_by_id(deck_id)
    if deck.get("isMix"):
        pool: List[Dict[str, Any]] = []
        for d in DECKS:
            if not d.get("isMix"):
                pool.extend(d["cards"])
        random.shuffle(pool)
        return pool[:24]
    cards = list(deck["cards"])
    random.shuffle(cards)
    return cards[:24]


def get_lan_ip() -> str:
    try:
        ips = socket.gethostbyname_ex(socket.gethostname())[2]
        candidates = [
            ip for ip in ips
            if not ip.startswith("127.") and not ip.startswith("198.18.") and not ip.startswith("169.254.")
        ]
        for prefix in ("192.168.", "10.", "172."):
            for ip in candidates:
                if ip.startswith(prefix) and not ip.endswith(".1"):
                    return ip
        if candidates:
            return candidates[0]
    except Exception:
        pass
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


class Player:
    def __init__(self, player_id: str, name: str, avatar: str, is_bot: bool = False):
        self.id = player_id
        self.name = name
        self.avatar = avatar if avatar in AVATAR_IDS else random.choice(AVATAR_IDS)
        self.is_bot = is_bot
        self.connected = not is_bot
        self.ws: Optional[web.WebSocketResponse] = None
        self.card: Optional[Dict[str, Any]] = None
        self.eliminated_ids: List[str] = []
        self.lives = 1
        self.exploded = False
        self.solved = False
        self.questions_asked = 0
        self.points = 0
        self.wins = 0
        self.last_seen = time.time()


class Room:
    def __init__(self, code: str, host_id: str):
        self.code = code
        self.host_id = host_id
        self.players: Dict[str, Player] = {}
        self.player_order: List[str] = []
        self.deck_id = "animals"
        self.lives_mode = 1  # 1 = 标准模式(猜错爆棉花), 3 = 3气球生命模式
        self.phase = "lobby"  # lobby | playing | finished
        self.board_cards: List[Dict[str, Any]] = []
        self.turn_order: List[str] = []
        self.current_turn_id: Optional[str] = None
        self.turn_started_at: float = time.time()
        self.round_number = 0
        self.winner_id: Optional[str] = None
        self.crown_holder_id: Optional[str] = None  # playerId or "mochi"
        self.finish_reason: Optional[str] = None
        self.party_level: int = 0  # 0..3 room milestones!
        self.is_practice = False
        self.guessing_player_id: Optional[str] = None
        self.updated_at = time.time()

    def touch(self) -> None:
        self.updated_at = time.time()

    def human_players(self) -> List[Player]:
        return [self.players[pid] for pid in self.player_order if pid in self.players and not self.players[pid].is_bot]

    def all_players(self) -> List[Player]:
        return [self.players[pid] for pid in self.player_order if pid in self.players]

    def ensure_host(self) -> None:
        humans = self.human_players()
        if not humans:
            return
        if self.host_id not in self.players or self.players[self.host_id].is_bot:
            self.host_id = humans[0].id
            return
        if not self.players[self.host_id].connected:
            for p in humans:
                if p.connected:
                    self.host_id = p.id
                    break

    def remove_bots(self) -> None:
        bot_ids = [pid for pid, p in self.players.items() if p.is_bot]
        for bid in bot_ids:
            self.players.pop(bid, None)
            if bid in self.player_order:
                self.player_order.remove(bid)
        self.is_practice = False

    def start_game(self, practice: bool = False) -> Optional[str]:
        self.remove_bots()
        humans = [p for p in self.human_players() if p.connected]
        if not practice and len(humans) < 2:
            return "至少需要 2 位玩家在线才能开始，或者点击「单人练习体验」先试玩！"
        if practice:
            self.is_practice = True
            used_avatars = {p.avatar for p in self.all_players()}
            bot_presets = [("小番茄Bot", "tomato"), ("纽扣Bot", "button"), ("焦糖Bot", "caramel")]
            for idx, (bname, pref_av) in enumerate(bot_presets):
                av = pref_av if pref_av not in used_avatars else next((a for a in AVATAR_IDS if a not in used_avatars), AVATAR_IDS[idx])
                used_avatars.add(av)
                bot_id = f"bot-{idx + 1}"
                bot = Player(bot_id, bname, av, is_bot=True)
                self.players[bot_id] = bot
                self.player_order.append(bot_id)

        active = [p for p in self.all_players() if p.connected or p.is_bot]
        if len(active) < 2:
            return "至少需要 2 位玩家才能开始游戏"

        self.board_cards = sample_deck_cards(self.deck_id)
        deal_pool = list(self.board_cards)
        random.shuffle(deal_pool)

        for idx, p in enumerate(active):
            p.card = deal_pool[idx % len(deal_pool)]
            p.eliminated_ids = []
            p.lives = self.lives_mode
            p.exploded = False
            p.solved = False
            p.questions_asked = 0

        for p in self.all_players():
            if p not in active:
                p.card = None
                p.exploded = True
                p.lives = 0

        human_active_ids = [p.id for p in active if not p.is_bot]
        random.shuffle(human_active_ids)
        self.turn_order = human_active_ids
        self.current_turn_id = self.turn_order[0] if self.turn_order else None
        self.turn_started_at = time.time()
        self.phase = "playing"
        self.round_number += 1
        self.winner_id = None
        self.finish_reason = None
        self.guessing_player_id = None
        self.touch()
        return None

    def advance_turn(self, count_question: bool = True) -> None:
        if count_question and self.current_turn_id and self.current_turn_id in self.players:
            self.players[self.current_turn_id].questions_asked += 1
        alive_ids = [
            pid for pid in self.turn_order
            if pid in self.players and not self.players[pid].exploded and not self.players[pid].solved and not self.players[pid].is_bot
        ]
        if not alive_ids:
            self.current_turn_id = None
            return
        if self.current_turn_id in alive_ids:
            idx = alive_ids.index(self.current_turn_id)
            self.current_turn_id = alive_ids[(idx + 1) % len(alive_ids)]
        else:
            self.current_turn_id = alive_ids[0]
        self.turn_started_at = time.time()
        self.touch()

    def state_for_player(self, viewer_id: str) -> Dict[str, Any]:
        deck = get_deck_by_id(self.deck_id)
        viewer = self.players.get(viewer_id)
        players_payload = []

        for p in self.all_players():
            reveal_card = False
            if self.phase == "finished":
                reveal_card = True
            elif self.phase == "playing":
                if p.id != viewer_id:
                    reveal_card = True
                elif p.exploded or p.solved:
                    reveal_card = True

            players_payload.append(
                {
                    "id": p.id,
                    "name": p.name,
                    "avatar": p.avatar,
                    "isHost": p.id == self.host_id,
                    "isBot": p.is_bot,
                    "connected": p.connected,
                    "lives": p.lives,
                    "maxLives": self.lives_mode,
                    "exploded": p.exploded,
                    "solved": p.solved,
                    "points": p.points,
                    "wins": p.wins,
                    "questionsAsked": p.questions_asked,
                    "card": p.card if reveal_card else None,
                    "eliminatedCount": len(p.eliminated_ids),
                }
            )

        elapsed = max(0, int(time.time() - self.turn_started_at))
        turn_remaining = max(0, TURN_DURATION_SECONDS - elapsed) if self.phase == "playing" else TURN_DURATION_SECONDS

        return {
            "code": self.code,
            "hostId": self.host_id,
            "phase": self.phase,
            "deckId": self.deck_id,
            "deckName": deck["name"],
            "deckIcon": deck["icon"],
            "deckColor": deck["color"],
            "livesMode": self.lives_mode,
            "roundNumber": self.round_number,
            "isPractice": self.is_practice,
            "currentTurnId": self.current_turn_id,
            "turnRemaining": turn_remaining,
            "turnDuration": TURN_DURATION_SECONDS,
            "winnerId": self.winner_id,
            "crownHolderId": self.crown_holder_id,
            "finishReason": self.finish_reason,
            "partyLevel": self.party_level,
            "guessingPlayerId": self.guessing_player_id,
            "boardCards": self.board_cards if self.phase in ("playing", "finished") else [],
            "myEliminatedIds": list(viewer.eliminated_ids) if viewer else [],
            "players": players_payload,
            "decks": get_deck_summaries(),
        }


ROOMS: Dict[str, Room] = {}


def generate_room_code() -> str:
    for _ in range(100):
        code = "".join(random.choices(ROOM_CODE_CHARS, k=4))
        if code not in ROOMS:
            return code
    return uuid.uuid4().hex[:4].upper()


async def send_json(ws: Optional[web.WebSocketResponse], payload: Dict[str, Any]) -> None:
    if ws is None or ws.closed:
        return
    try:
        await ws.send_json(payload)
    except Exception:
        pass


async def broadcast_room_state(room: Room) -> None:
    tasks = []
    for p in room.human_players():
        if p.connected and p.ws is not None and not p.ws.closed:
            payload = {"type": "room_state", "room": room.state_for_player(p.id)}
            tasks.append(send_json(p.ws, payload))
    if tasks:
        await asyncio.gather(*tasks, return_exceptions=True)


async def broadcast_event(room: Room, event: Dict[str, Any]) -> None:
    tasks = []
    for p in room.human_players():
        if p.connected and p.ws is not None and not p.ws.closed:
            tasks.append(send_json(p.ws, event))
    if tasks:
        await asyncio.gather(*tasks, return_exceptions=True)


async def handle_ws(request: web.Request) -> web.WebSocketResponse:
    ws = web.WebSocketResponse(heartbeat=25)
    await ws.prepare(request)

    current_room: Optional[Room] = None
    current_player_id: Optional[str] = None
    explicit_leave = False

    try:
        async for msg in ws:
            if msg.type != WSMsgType.TEXT:
                continue
            try:
                data = json.loads(msg.data)
            except Exception:
                await send_json(ws, {"type": "error", "message": "消息格式无效"})
                continue

            action = data.get("type")

            if action == "ping":
                await send_json(ws, {"type": "pong"})
                continue

            if action in ("create_room", "join_room"):
                raw_name = str(data.get("name") or "").strip()[:12]
                if not raw_name:
                    await send_json(ws, {"type": "error", "message": "先给自己起个昵称吧！"})
                    continue

                avatar = str(data.get("avatar") or "gumdrop")
                pid = str(data.get("playerId") or "").strip() or uuid.uuid4().hex[:12]

                if action == "create_room":
                    code = generate_room_code()
                    room = Room(code, pid)
                    player = Player(pid, raw_name, avatar)
                    player.ws = ws
                    player.connected = True
                    room.players[pid] = player
                    room.player_order.append(pid)
                    ROOMS[code] = room
                    current_room = room
                    current_player_id = pid
                    await send_json(ws, {"type": "joined", "playerId": pid, "roomCode": code})
                    await broadcast_room_state(room)
                    continue

                code = str(data.get("roomCode") or "").strip().upper()
                room = ROOMS.get(code)
                if not room:
                    await send_json(ws, {"type": "error", "message": f"找不到房间 {code}，请确认房间号是否正确"})
                    continue

                existing = room.players.get(pid)
                if existing:
                    if existing.ws is not None and existing.ws is not ws and not existing.ws.closed:
                        await existing.ws.close()
                    existing.name = raw_name
                    existing.avatar = avatar if avatar in AVATAR_IDS else existing.avatar
                    existing.ws = ws
                    existing.connected = True
                    existing.last_seen = time.time()
                else:
                    if len(room.human_players()) >= MAX_PLAYERS:
                        await send_json(ws, {"type": "error", "message": f"房间已满（最多 {MAX_PLAYERS} 人）"})
                        continue
                    player = Player(pid, raw_name, avatar)
                    player.ws = ws
                    player.connected = True
                    if room.phase == "playing":
                        player.exploded = True
                        player.lives = 0
                    room.players[pid] = player
                    room.player_order.append(pid)

                room.ensure_host()
                room.touch()
                current_room = room
                current_player_id = pid
                await send_json(ws, {"type": "joined", "playerId": pid, "roomCode": code})
                await broadcast_room_state(room)
                await broadcast_event(
                    room,
                    {"type": "toast", "message": f"{raw_name} 坐到了圆桌旁！", "tone": "info"},
                )
                continue

            if not current_room or not current_player_id or current_player_id not in current_room.players:
                await send_json(ws, {"type": "error", "message": "你还没有加入房间"})
                continue

            room = current_room
            player = room.players[current_player_id]
            room.touch()

            if action == "update_profile":
                new_avatar = str(data.get("avatar") or "")
                if new_avatar in AVATAR_IDS:
                    player.avatar = new_avatar
                new_name = str(data.get("name") or "").strip()[:12]
                if new_name:
                    player.name = new_name
                await broadcast_room_state(room)

            elif action == "update_settings":
                if room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "只有房主可以修改房间设置"})
                    continue
                if "deckId" in data:
                    deck = get_deck_by_id(str(data["deckId"]))
                    room.deck_id = deck["id"]
                if "livesMode" in data:
                    mode = int(data["livesMode"])
                    if mode in (1, 3):
                        room.lives_mode = mode
                await broadcast_room_state(room)

            elif action == "start_game":
                if room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "等待房主开始游戏哦"})
                    continue
                practice = bool(data.get("practice", False))
                err = room.start_game(practice=practice)
                if err:
                    await send_json(ws, {"type": "error", "message": err})
                    continue
                await broadcast_room_state(room)
                await broadcast_event(
                    room,
                    {
                        "type": "game_started",
                        "roundNumber": room.round_number,
                        "deckName": get_deck_by_id(room.deck_id)["name"],
                    },
                )

            elif action == "back_to_lobby":
                if room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "只有房主可以返回大厅"})
                    continue
                room.remove_bots()
                room.phase = "lobby"
                room.board_cards = []
                room.current_turn_id = None
                room.winner_id = None
                room.finish_reason = None
                room.guessing_player_id = None
                for p in room.all_players():
                    p.card = None
                    p.eliminated_ids = []
                    p.exploded = False
                    p.solved = False
                    p.lives = room.lives_mode
                await broadcast_room_state(room)

            elif action == "toggle_card":
                if room.phase != "playing":
                    continue
                card_id = str(data.get("cardId") or "")
                force_state = data.get("eliminated")  # optional bool for swipe-knock
                valid_ids = {c["id"] for c in room.board_cards}
                if card_id not in valid_ids:
                    continue
                if force_state is True:
                    if card_id not in player.eliminated_ids:
                        player.eliminated_ids.append(card_id)
                elif force_state is False:
                    if card_id in player.eliminated_ids:
                        player.eliminated_ids.remove(card_id)
                else:
                    if card_id in player.eliminated_ids:
                        player.eliminated_ids.remove(card_id)
                    else:
                        player.eliminated_ids.append(card_id)
                await send_json(ws, {"type": "board_sync", "myEliminatedIds": list(player.eliminated_ids)})
                await broadcast_event(
                    room,
                    {"type": "player_progress", "playerId": player.id, "eliminatedCount": len(player.eliminated_ids)},
                )

            elif action == "batch_toggle_cards":
                if room.phase != "playing":
                    continue
                card_ids = data.get("cardIds") or []
                eliminated = bool(data.get("eliminated", True))
                valid_ids = {c["id"] for c in room.board_cards}
                for cid in card_ids:
                    cid = str(cid)
                    if cid not in valid_ids:
                        continue
                    if eliminated and cid not in player.eliminated_ids:
                        player.eliminated_ids.append(cid)
                    elif not eliminated and cid in player.eliminated_ids:
                        player.eliminated_ids.remove(cid)
                await send_json(ws, {"type": "board_sync", "myEliminatedIds": list(player.eliminated_ids)})
                await broadcast_event(
                    room,
                    {"type": "player_progress", "playerId": player.id, "eliminatedCount": len(player.eliminated_ids)},
                )

            elif action == "reset_board":
                if room.phase != "playing":
                    continue
                player.eliminated_ids = []
                await send_json(ws, {"type": "board_sync", "myEliminatedIds": []})
                await broadcast_event(
                    room,
                    {"type": "player_progress", "playerId": player.id, "eliminatedCount": 0},
                )

            elif action == "next_turn":
                if room.phase != "playing":
                    continue
                if room.current_turn_id != player.id and room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "现在还没轮到你提问哦"})
                    continue
                room.advance_turn(count_question=True)
                await broadcast_room_state(room)
                if room.current_turn_id and room.current_turn_id in room.players:
                    next_p = room.players[room.current_turn_id]
                    await broadcast_event(
                        room,
                        {"type": "turn_changed", "playerId": next_p.id, "playerName": next_p.name},
                    )

            elif action == "react":
                reaction_key = str(data.get("reaction") or "")
                if reaction_key not in REACTIONS:
                    continue
                meta = REACTIONS[reaction_key]
                await broadcast_event(
                    room,
                    {
                        "type": "player_reaction",
                        "playerId": player.id,
                        "playerName": player.name,
                        "reaction": reaction_key,
                        "emoji": meta["emoji"],
                        "label": meta["label"],
                        "kind": meta["kind"],
                    },
                )

            elif action == "pet_mochi":
                await broadcast_event(
                    room,
                    {
                        "type": "mochi_petted",
                        "playerId": player.id,
                        "playerName": player.name,
                    },
                )

            elif action == "make_guess":
                if room.phase != "playing":
                    continue
                if player.exploded or not player.card:
                    await send_json(ws, {"type": "error", "message": "你已经爆掉了，本局专心回答大家的问题吧！"})
                    continue
                if room.guessing_player_id is not None:
                    await send_json(ws, {"type": "error", "message": "有人正在揭晓答案，请稍等一秒！"})
                    continue

                card_id = str(data.get("cardId") or "")
                guessed_card = next((c for c in room.board_cards if c["id"] == card_id), None)
                if not guessed_card:
                    await send_json(ws, {"type": "error", "message": "无效的卡牌选择"})
                    continue

                # Suspenseful Drumroll before reveal (authentic Stuck On Me secret guess!)
                skip_drumroll = bool(data.get("instant", False))
                room.guessing_player_id = player.id
                if not skip_drumroll:
                    await broadcast_event(
                        room,
                        {
                            "type": "guess_drumroll",
                            "playerId": player.id,
                            "playerName": player.name,
                            "guessedCard": guessed_card,
                        },
                    )
                    await asyncio.sleep(1.55)

                room.guessing_player_id = None
                if room.phase != "playing":
                    continue

                if guessed_card["id"] == player.card["id"]:
                    # Correct guess! Speed bonus if solved within 3 questions!
                    base_pts = 5
                    quick_bonus = 2 if player.questions_asked <= 3 else 0
                    earned = base_pts + quick_bonus
                    player.points += earned
                    player.wins += 1
                    player.solved = True
                    room.phase = "finished"
                    room.winner_id = player.id
                    room.crown_holder_id = player.id
                    room.finish_reason = "guessed"
                    prev_party = room.party_level
                    room.party_level = min(3, room.party_level + 1)

                    await broadcast_event(
                        room,
                        {
                            "type": "guess_result",
                            "correct": True,
                            "playerId": player.id,
                            "playerName": player.name,
                            "avatar": player.avatar,
                            "guessedCard": guessed_card,
                            "actualCard": player.card,
                            "earnedPoints": earned,
                            "quickBonus": quick_bonus,
                            "partyLevel": room.party_level,
                            "partyLeveledUp": room.party_level > prev_party,
                        },
                    )
                    await broadcast_room_state(room)
                else:
                    player.lives -= 1
                    if guessed_card["id"] not in player.eliminated_ids:
                        player.eliminated_ids.append(guessed_card["id"])

                    exploded_now = player.lives <= 0
                    if exploded_now:
                        player.exploded = True

                    await broadcast_event(
                        room,
                        {
                            "type": "guess_result",
                            "correct": False,
                            "exploded": exploded_now,
                            "remainingLives": max(0, player.lives),
                            "maxLives": room.lives_mode,
                            "playerId": player.id,
                            "playerName": player.name,
                            "avatar": player.avatar,
                            "guessedCard": guessed_card,
                            "actualCard": player.card if exploded_now else None,
                        },
                    )

                    alive_humans = [p for p in room.human_players() if not p.exploded and p.card is not None]
                    total_humans_in_round = [p for p in room.human_players() if p.card is not None]

                    if room.is_practice:
                        if not alive_humans:
                            room.phase = "finished"
                            room.winner_id = None
                            room.crown_holder_id = "mochi"
                            room.finish_reason = "all_exploded"
                    else:
                        if len(total_humans_in_round) >= 2 and len(alive_humans) == 1:
                            survivor = alive_humans[0]
                            survivor.wins += 1
                            survivor.points += 3
                            room.phase = "finished"
                            room.winner_id = survivor.id
                            room.crown_holder_id = survivor.id
                            room.finish_reason = "last_standing"
                        elif len(alive_humans) == 0:
                            room.phase = "finished"
                            room.winner_id = None
                            room.crown_holder_id = "mochi"
                            room.finish_reason = "all_exploded"

                    if room.phase == "playing" and room.current_turn_id == player.id:
                        room.advance_turn(count_question=False)

                    await broadcast_room_state(room)

            elif action == "leave_room":
                explicit_leave = True
                break

    finally:
        if current_room and current_player_id and current_player_id in current_room.players:
            p = current_room.players[current_player_id]
            if p.ws is ws:
                p.connected = False
                p.ws = None
                p.last_seen = time.time()
                # Only remove immediately if user explicitly clicked "Leave Room".
                # If their mobile browser merely backgrounded (e.g. switching to WeChat to paste invite link),
                # KEEP the room and their seat alive so friends can still join!
                if current_room.phase == "lobby" and explicit_leave:
                    current_room.players.pop(current_player_id, None)
                    if current_player_id in current_room.player_order:
                        current_room.player_order.remove(current_player_id)
                current_room.ensure_host()
                if current_room.phase == "lobby" and not current_room.human_players():
                    ROOMS.pop(current_room.code, None)
                else:
                    await broadcast_room_state(current_room)

    return ws


async def api_health(_: web.Request) -> web.Response:
    return web.json_response({"ok": True, "rooms": len(ROOMS)})


async def api_decks(_: web.Request) -> web.Response:
    return web.json_response({"decks": get_deck_summaries()})


async def api_server_info(request: web.Request) -> web.Response:
    port = request.app["port"]
    lan_ip = get_lan_ip()
    return web.json_response({"lanUrl": f"http://{lan_ip}:{port}", "port": port})


async def index_handler(_: web.Request) -> web.FileResponse:
    return web.FileResponse(PUBLIC_DIR / "index.html")


async def cleanup_rooms_task(app: web.Application) -> None:
    try:
        while True:
            await asyncio.sleep(300)
            now = time.time()
            stale = [
                code
                for code, room in ROOMS.items()
                if (now - room.updated_at > 7200)
                or (not any(p.connected for p in room.human_players()) and now - room.updated_at > 900)
            ]
            for code in stale:
                ROOMS.pop(code, None)
    except asyncio.CancelledError:
        pass


async def start_background_tasks(app: web.Application) -> None:
    app["cleanup_task"] = asyncio.create_task(cleanup_rooms_task(app))


async def cleanup_background_tasks(app: web.Application) -> None:
    app["cleanup_task"].cancel()
    await app["cleanup_task"]


@web.middleware
async def no_cache_assets_middleware(request: web.Request, handler):
    resp = await handler(request)
    p = request.path
    if p == "/" or p.endswith((".html", ".js", ".css", ".json")):
        resp.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return resp


def create_app(port: int = 3000) -> web.Application:
    app = web.Application(middlewares=[no_cache_assets_middleware])
    app["port"] = port
    app.on_startup.append(start_background_tasks)
    app.on_cleanup.append(cleanup_background_tasks)

    app.router.add_get("/ws", handle_ws)
    app.router.add_get("/api/health", api_health)
    app.router.add_get("/api/decks", api_decks)
    app.router.add_get("/api/server-info", api_server_info)
    app.router.add_get("/", index_handler)
    app.router.add_static("/", PUBLIC_DIR, show_index=False)
    return app


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "3000"))
    host = os.environ.get("HOST", "0.0.0.0")
    lan_ip = get_lan_ip()
    print("=" * 54)
    print("  🧸 贴我头上 3D · Stuck On Me 服务端已启动！")
    print(f"  💻 本机访问:   http://localhost:{port}")
    print(f"  📱 局域网手机: http://{lan_ip}:{port}")
    print("=" * 54)
    web.run_app(create_app(port), host=host, port=port, print=None)
