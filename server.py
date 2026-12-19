import asyncio
import json
import os
import random
import socket
import time
import uuid
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional

from aiohttp import WSMsgType, web

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DECKS_FILE = BASE_DIR / "data" / "decks.json"
ANIME_NAMES_FILE = BASE_DIR / "data" / "anime-jp.json"

ROOM_CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
MAX_PLAYERS = 8
TURN_DURATION_SECONDS = 50
SERVER_PORT = web.AppKey("port", int)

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


def apply_anime_names(deck, names):
    """Replace the Japanese identity labels with a local roster, retaining the clue art."""
    groups = defaultdict(list)
    for card in deck["cards"]:
        if card["region"] == "jp":
            groups[card["hint"].split(" · ")[-1]].append(card)
    if not isinstance(names, dict) or set(names) != set(groups):
        raise ValueError("日漫名单必须包含且仅包含名侦探柯南、海贼王和火影忍者")
    seen = {c["name"] for c in deck["cards"] if c["region"] == "cn"}
    replacements = []
    for title, slots in groups.items():
        cast = names[title]
        if not isinstance(cast, list) or not 4 <= len(cast) <= len(slots):
            raise ValueError(f"《{title}》需要 4 至 {len(slots)} 个名字")
        for i, (card, name) in enumerate(zip(slots, cast)):
            if not isinstance(name, str) or not name.strip() or name.strip() in seen:
                raise ValueError(f"《{title}》中的名字不能为空或重复")
            seen.add(name.strip())
            # An unpaired entry shares a clue slot with one other candidate.
            if i == len(cast) - 1 and len(cast) % 2:
                card = {**card, "art": slots[i-2]["art"]}
            replacements.append({**card, "name": name.strip()})
    deck["cards"] = [c for c in deck["cards"] if c["region"] == "cn"] + replacements
    deck["description"] = "国漫、日漫各 12 张。日漫只从《名侦探柯南》《海贼王》《火影忍者》各抽 4 人。"


def load_decks() -> List[Dict[str, Any]]:
    with open(DECKS_FILE, "r", encoding="utf-8") as f:
        decks = json.load(f)
    if ANIME_NAMES_FILE.is_file():
        with ANIME_NAMES_FILE.open(encoding="utf-8-sig") as f:
            apply_anime_names(next(d for d in decks if d["id"] == "anime"), json.load(f))
    return decks


DECKS = load_decks()


DECK_BY_ID = {d["id"]: d for d in DECKS}
BOARD_SIZE = 24
MATCH_ROUNDS = 3
COVER_INDEX = {"kitchen": 2, "science": 10, "movies": 10, "numbers": 7, "bugs": 1, "places": 30, "nature": 6,
               "sanguosha": 8}
DECK_SUMMARIES = [
    {**{key: d[key] for key in ("id", "name", "icon", "color", "description")},
     "count": len(d["cards"]), "cover": d["cards"][COVER_INDEX.get(d["id"], 0)]}
    for d in DECKS
]


def parse_deck_selection(value: Any) -> List[str]:
    # Older clients sent one deckId, including "mix".
    if isinstance(value, str):
        value = list(DECK_BY_ID) if value == "mix" else [value]
    if not isinstance(value, list) or not 1 <= len(value) <= len(DECKS):
        raise ValueError("请选择至少一个主题")
    if any(not isinstance(key, str) or key not in DECK_BY_ID for key in value):
        raise ValueError("卡包不存在，请刷新页面")
    selected = set(value)
    return [key for key in DECK_BY_ID if key in selected]


def parse_round_decks(value: Any) -> List[List[str]]:
    if not isinstance(value, list) or len(value) != MATCH_ROUNDS:
        raise ValueError("请分别设置三局的候选卡包")
    plan = []
    for i, selection in enumerate(value, 1):
        if not isinstance(selection, list) or not selection:
            raise ValueError(f"第 {i} 局至少要选一个卡包")
        plan.append(parse_deck_selection(selection))
    return plan


def sample_deck_cards(deck_id: str) -> List[Dict[str, Any]]:
    cards = DECK_BY_ID[deck_id]["cards"]
    if deck_id == "pets":
        board = []
        for kind in ("cat", "dog"):
            board.extend(random.sample([c for c in cards if c["kind"] == kind], BOARD_SIZE // 2))
        random.shuffle(board)
        return board
    if deck_id == "anime":
        # Keep four candidates per series. Each clue icon appears at least twice.
        board = []
        for region in ("cn", "jp"):
            casts = defaultdict(list)
            for card in cards:
                if card["region"] == region:
                    casts[card["series"]].append(card)
            for cast in random.sample(list(casts.values()), 3):
                if len(cast) == 4:
                    board.extend(cast)
                    continue
                # Each pair shares a secondary clue. Keep the catalogue art
                # fixed and choose between alternatives for custom rosters.
                slots = defaultdict(list)
                for card in cast:
                    slots[tuple(card["art"])].append(card)
                candidates = [random.choice(group) for group in slots.values()]
                pairs = list(zip(candidates[::2], candidates[1::2]))
                for pair in random.sample(pairs, 2):
                    board.extend(pair)
        random.shuffle(board)
        return board
    if deck_id == "sanguosha":
        generals = [c for c in cards if c["kind"] == "general"]
        equipment = [c for c in cards if c["kind"] != "general"]
        board = random.sample(generals, BOARD_SIZE - 8) + random.sample(equipment, 8)
        random.shuffle(board)
        return board
    return random.sample(cards, BOARD_SIZE)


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
        self.board_seq = 0
        self.lives = 1
        self.exploded = False
        self.solved = False
        self.questions_asked = 0
        self.round_points = 0
        self.guess_rank: Optional[int] = None
        self.failure: Optional[str] = None
        self.points = 0
        self.round_scores: List[Optional[int]] = [None] * MATCH_ROUNDS
        self.wins = 0
        self.last_seen = time.time()


class Room:
    def __init__(self, code: str, host_id: str):
        self.code = code
        self.host_id = host_id
        self.players: Dict[str, Player] = {}
        self.player_order: List[str] = []
        self.round_decks = [["animals"], ["produce"], ["vehicles"]]
        self.round_in_match = 0
        self.drawn_deck_id: Optional[str] = None
        self.lives_mode = 1  # 1 = 标准模式(猜错爆棉花), 3 = 3气球生命模式
        self.phase = "lobby"  # lobby | playing | finished
        self.board_cards: List[Dict[str, Any]] = []
        self.turn_order: List[str] = []
        self.current_turn_id: Optional[str] = None
        self.turn_id = 0  # Unique even after a rematch or a full trip around the table.
        self.turn_deadline = 0.0
        self.round_number = 0  # Never reset: identifies board edits and guesses across matches.
        self.final_player_id: Optional[str] = None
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

    def reset_match(self) -> None:
        self.round_in_match = 0
        self.drawn_deck_id = None
        self.party_level = 0
        self.crown_holder_id = None
        for p in self.all_players():
            p.points = p.wins = 0
            p.round_scores = [None] * MATCH_ROUNDS

    def start_game(self, practice: bool = False) -> Optional[str]:
        if self.phase == "playing":
            return "本局已经开始"
        if self.phase == "finished":
            practice = self.is_practice
        humans = [p for p in self.human_players() if p.connected]
        if not practice and len(humans) < 2:
            return "至少需要 2 位玩家在线才能开始，或者点击「单人练习体验」先试玩！"
        self.remove_bots()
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

        if self.round_in_match == MATCH_ROUNDS:
            self.reset_match()
        self.drawn_deck_id = random.choice(self.round_decks[self.round_in_match])
        self.board_cards = sample_deck_cards(self.drawn_deck_id)
        self.round_in_match += 1
        deal_pool = self.board_cards
        if self.drawn_deck_id == "anime":
            # With two seats per cast at most, each player sees at most one
            # other member of their own cast, even at a full table.
            casts = defaultdict(list)
            for card in self.board_cards:
                casts[card["series"]].append(card)
            deal_pool = [card for cast in casts.values() for card in random.sample(cast, 2)]
        dealt = random.sample(deal_pool, len(active))

        for p in self.all_players():
            p.guess_rank = None
            p.round_points = 0
            p.failure = None
            p.solved = False
        for idx, p in enumerate(active):
            p.card = dealt[idx]
            p.eliminated_ids = []
            p.board_seq = 0
            p.lives = self.lives_mode
            p.exploded = False
            p.questions_asked = 0

        for p in self.all_players():
            if p not in active:
                p.card = None
                p.exploded = True
                p.lives = 0

        human_active_ids = [p.id for p in active if not p.is_bot]
        # Random starting player, then follow the seats in their original order.
        first = random.randrange(len(human_active_ids)) if human_active_ids else 0
        self.turn_order = human_active_ids[first:] + human_active_ids[:first]
        self.turn_order.extend(p.id for p in active if p.is_bot)
        self.current_turn_id = self.turn_order[0] if self.turn_order else None
        self.begin_turn()
        self.phase = "playing"
        self.round_number += 1
        self.final_player_id = None
        self.crown_holder_id = None
        self.winner_id = None
        self.finish_reason = None
        self.guessing_player_id = None
        self.touch()
        return None

    def begin_turn(self) -> None:
        self.turn_id += 1
        self.turn_deadline = time.monotonic() + TURN_DURATION_SECONDS

    def advance_turn(self, count_question: bool = True) -> None:
        current = self.current_turn_id
        if count_question and current in self.players:
            self.players[current].questions_asked += 1
        # Walk the original order even if the current seat has just been eliminated.
        start = self.turn_order.index(current) + 1 if current in self.turn_order else 0
        for pid in self.turn_order[start:] + self.turn_order[:start]:
            p = self.players.get(pid)
            if p and (p.connected or p.is_bot) and not p.exploded and not p.solved:
                self.current_turn_id = pid
                self.begin_turn()
                return
        # A temporarily disconnected player can resume this round on reconnect.

    def finish_round(self, reason: str) -> None:
        for p in self.human_players():
            if p.card is not None:
                p.round_scores[self.round_in_match - 1] = p.round_points
        self.phase = "finished"
        self.current_turn_id = None
        self.finish_reason = reason
        self.guessing_player_id = None
        self.touch()

    def fail_final_turn(self, reason: str) -> None:
        player = self.players[self.final_player_id]
        player.failure = reason
        player.lives = 0
        player.exploded = True
        self.finish_round(reason)

    def resolve_guess(self, player: Player, card: Dict[str, Any]) -> Dict[str, Any]:
        """Settle a validated guess once, before broadcasting any new state."""
        correct = card["id"] == player.card["id"]
        previous_level = self.party_level
        if correct:
            player.guess_rank = 1 + sum(p.solved for p in self.human_players())
            player.solved = True
            player.round_points = {1: 7, 2: 5}.get(player.guess_rank, 4)
            player.points += player.round_points
            if player.guess_rank == 1:
                self.winner_id = self.crown_holder_id = player.id
                player.wins += 1
                self.party_level = min(3, self.party_level + 1)
        else:
            if card["id"] not in player.eliminated_ids:
                player.eliminated_ids.append(card["id"])
            player.lives = 0 if self.final_player_id == player.id else player.lives - 1
            if player.lives <= 0:
                player.failure = "wrong"
                player.exploded = True

        participants = [p for p in self.human_players() if p.card is not None]
        remaining = [p for p in participants if not p.solved and not p.exploded]
        self.guessing_player_id = None
        if not remaining:
            self.finish_round("complete" if self.winner_id else "all_wrong")
        elif len(remaining) == 1 and len(participants) > 1:
            # Start a full final turn even when this was already the active seat.
            self.final_player_id = self.current_turn_id = remaining[0].id
            self.begin_turn()
        elif self.current_turn_id == player.id:
            self.advance_turn(count_question=False)
        return {
            "type": "guess_result", "correct": correct, "playerId": player.id,
            "playerName": player.name, "avatar": player.avatar, "guessedCard": card,
            "actualCard": player.card if correct or player.exploded else None,
            "guessRank": player.guess_rank, "earnedPoints": player.round_points if correct else 0,
            "exploded": player.exploded, "remainingLives": player.lives,
            "maxLives": self.lives_mode, "partyLevel": self.party_level,
            "partyLeveledUp": self.party_level > previous_level,
        }

    def state_for_player(self, viewer_id: str) -> Dict[str, Any]:
        deck = DECK_BY_ID.get(self.drawn_deck_id)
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
                    "roundPoints": p.round_points,
                    "roundScores": list(p.round_scores),
                    "guessRank": p.guess_rank,
                    "failure": p.failure,
                    "wins": p.wins,
                    "questionsAsked": p.questions_asked,
                    "card": p.card if reveal_card else None,
                    "eliminatedCount": len(p.eliminated_ids),
                }
            )

        remaining_ms = TURN_DURATION_SECONDS * 1000
        if self.phase == "playing":
            remaining_ms = max(0, round((self.turn_deadline - time.monotonic()) * 1000))

        return {
            "code": self.code,
            "hostId": self.host_id,
            "phase": self.phase,
            "roundDecks": self.round_decks,
            "roundInMatch": self.round_in_match,
            "deckId": self.drawn_deck_id,
            "deckIds": [self.drawn_deck_id] if deck else self.round_decks[0],
            "deckName": deck["name"] if deck else "三局卡包",
            "deckIcon": deck["icon"] if deck else "🎲",
            "deckColor": deck["color"] if deck else "#965739",
            "livesMode": self.lives_mode,
            "roundNumber": self.round_number,
            "isPractice": self.is_practice,
            "currentTurnId": self.current_turn_id,
            "turnId": self.turn_id,
            "turnRemaining": (remaining_ms + 999) // 1000,
            "turnRemainingMs": remaining_ms,
            "turnDuration": TURN_DURATION_SECONDS,
            "finalPlayerId": self.final_player_id,
            "winnerId": self.winner_id,
            "crownHolderId": self.crown_holder_id,
            "finishReason": self.finish_reason,
            "partyLevel": self.party_level,
            "guessingPlayerId": self.guessing_player_id,
            "boardCards": self.board_cards if self.phase in ("playing", "finished") else [],
            "boardSeq": viewer.board_seq if viewer else 0,
            "myEliminatedIds": list(viewer.eliminated_ids) if viewer else [],
            "players": players_payload,
            "decks": DECK_SUMMARIES if self.phase == "lobby" else [],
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


async def broadcast_turn_state(room: Room, old_turn: int) -> None:
    turn_id = room.turn_id
    await broadcast_room_state(room)
    if room.phase == "playing" and room.turn_id == turn_id and old_turn != turn_id:
        speaker = room.players[room.current_turn_id]
        await broadcast_event(room, {"type": "turn_changed", "turnId": turn_id,
                                     "playerId": speaker.id, "playerName": speaker.name})


async def pass_turn(room: Room, expected_turn: int, count_question: bool = True) -> None:
    # Check and advance before yielding. A late tap can never skip the next seat.
    if room.phase != "playing" or room.guessing_player_id or expected_turn != room.turn_id:
        return
    if room.final_player_id:
        room.fail_final_turn("timeout" if time.monotonic() >= room.turn_deadline else "passed")
    else:
        room.advance_turn(count_question)
    await broadcast_turn_state(room, expected_turn)


async def turn_clock() -> None:
    # One server clock for all rooms, independent of phones sleeping or throttling timers.
    while True:
        await asyncio.sleep(0.1)
        now = time.monotonic()
        due = [
            pass_turn(room, room.turn_id)
            for room in ROOMS.values()
            if room.phase == "playing" and now >= room.turn_deadline
            and not room.guessing_player_id
            and (room.final_player_id or any(
                p.connected and not p.exploded and not p.solved for p in room.human_players()
            ))
        ]
        if due:
            await asyncio.gather(*due)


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
            if player.ws is not ws:
                break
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
                if room.phase != "lobby":
                    await send_json(ws, {"type": "error", "message": "请在大厅修改设置"})
                    continue
                if "roundDecks" in data or "deckIds" in data or "deckId" in data:
                    try:
                        if "roundDecks" in data:
                            room.round_decks = parse_round_decks(data["roundDecks"])
                        else:
                            # Older clients supply one candidate list for all rounds.
                            ids = parse_deck_selection(data.get("deckIds", data.get("deckId")))
                            room.round_decks = [ids.copy() for _ in range(MATCH_ROUNDS)]
                    except ValueError as exc:
                        await send_json(ws, {"type": "error", "message": str(exc)})
                        continue
                if "livesMode" in data:
                    mode = int(data["livesMode"])
                    if mode in (1, 3):
                        room.lives_mode = mode
                await broadcast_room_state(room)

            elif action == "start_game":
                if room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "等待房主开始游戏哦"})
                    continue
                if data.get("roundNumber", room.round_number) != room.round_number:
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
                        "roundInMatch": room.round_in_match,
                        "deckName": DECK_BY_ID[room.drawn_deck_id]["name"],
                    },
                )

            elif action == "back_to_lobby":
                if room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "只有房主可以返回大厅"})
                    continue
                room.remove_bots()
                room.reset_match()
                room.phase = "lobby"
                room.final_player_id = None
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
                    p.guess_rank = None
                    p.round_points = 0
                    p.failure = None
                    p.lives = room.lives_mode
                await broadcast_room_state(room)

            elif action in ("toggle_card", "batch_toggle_cards"):
                if room.phase != "playing" or data.get("roundNumber", room.round_number) != room.round_number:
                    continue
                seq = data.get("boardSeq", player.board_seq + 1)
                if type(seq) is not int or seq < 1:
                    continue
                batch = action == "batch_toggle_cards"
                ids = data.get("cardIds") if batch else [data.get("cardId")]
                if not isinstance(ids, list) or not 1 <= len(ids) <= BOARD_SIZE:
                    continue
                valid = {c["id"] for c in room.board_cards}
                if any(not isinstance(cid, str) or cid not in valid for cid in ids):
                    continue
                if seq > player.board_seq:
                    # A swipe only folds. Only an explicit tap on one card can restore it.
                    for cid in ids:
                        was_down = cid in player.eliminated_ids
                        down = batch or data.get("eliminated", not was_down)
                        if down and not was_down:
                            player.eliminated_ids.append(cid)
                        elif down is False and was_down:
                            player.eliminated_ids.remove(cid)
                    player.board_seq = seq
                await send_json(ws, {"type": "board_sync", "roundNumber": room.round_number,
                                     "boardSeq": player.board_seq, "myEliminatedIds": list(player.eliminated_ids)})
                await broadcast_event(
                    room,
                    {"type": "player_progress", "playerId": player.id, "eliminatedCount": len(player.eliminated_ids)},
                )

            elif action == "next_turn":
                if room.phase != "playing" or room.guessing_player_id:
                    continue
                if data.get("turnId", room.turn_id) != room.turn_id:
                    continue
                if room.final_player_id and room.final_player_id != player.id:
                    await send_json(ws, {"type": "error", "message": "最后一轮只能由本人提交或放弃"})
                    continue
                if room.current_turn_id != player.id and room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "现在还没轮到你提问哦"})
                    continue
                await pass_turn(room, room.turn_id)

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
                # Validate and reserve the turn before yielding. Never queue another
                # seat's guess behind the reveal, even if that seat is next.
                submitted = time.monotonic()
                round_number = data.get("roundNumber", room.round_number)
                turn_id = data.get("turnId", room.turn_id)
                if room.phase != "playing" or room.round_number != round_number:
                    continue
                if turn_id != room.turn_id or room.current_turn_id != player.id or room.guessing_player_id:
                    await send_json(ws, {"type": "error", "message": "只能在自己的回合猜牌"})
                    continue
                if player.solved or player.exploded or player.is_bot or not player.card:
                    await send_json(ws, {"type": "error", "message": "你本局已经不能再猜词了"})
                    continue
                if submitted >= room.turn_deadline:
                    await pass_turn(room, turn_id)
                    continue
                card_id = str(data.get("cardId") or "")
                guessed = next((c for c in room.board_cards if c["id"] == card_id), None)
                if not guessed:
                    await send_json(ws, {"type": "error", "message": "无效的卡牌选择"})
                    continue
                room.guessing_player_id = player.id
                if not data.get("instant"):
                    await broadcast_event(room, {
                        "type": "guess_drumroll", "playerId": player.id,
                        "playerName": player.name, "guessedCard": guessed,
                    })
                    await asyncio.sleep(1.55)
                if room.phase != "playing" or room.turn_id != turn_id:
                    continue
                result = room.resolve_guess(player, guessed)
                await broadcast_event(room, result)
                if room.round_number == round_number and room.phase != "lobby":
                    await broadcast_turn_state(room, turn_id)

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


async def api_decks(request: web.Request) -> web.Response:
    catalog = DECKS if request.query.get("cards") == "1" else DECK_SUMMARIES
    return web.json_response({"decks": catalog}, dumps=lambda data: json.dumps(data, ensure_ascii=False))


async def api_server_info(request: web.Request) -> web.Response:
    port = request.app[SERVER_PORT]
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


async def background_tasks(app: web.Application):
    tasks = [asyncio.create_task(cleanup_rooms_task(app)), asyncio.create_task(turn_clock())]
    try:
        yield
    finally:
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


@web.middleware
async def no_cache_assets_middleware(request: web.Request, handler):
    resp = await handler(request)
    p = request.path
    if p == "/" or p.endswith((".html", ".js", ".css", ".json")):
        resp.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return resp


def create_app(port: int = 3000) -> web.Application:
    app = web.Application(middlewares=[no_cache_assets_middleware])
    app[SERVER_PORT] = port
    app.cleanup_ctx.append(background_tasks)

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
