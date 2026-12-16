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
AVATAR_IDS = ["bear", "bunny", "cat", "fox", "frog", "shiba", "penguin", "sheep"]
REACTIONS = {
    "yes": {"emoji": "✅", "label": "是！"},
    "no": {"emoji": "❌", "label": "不是"},
    "maybe": {"emoji": "🤔", "label": "不好说"},
    "laugh": {"emoji": "😂", "label": "哈哈哈"},
    "shock": {"emoji": "😱", "label": "快猜到了！"},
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
        # Filter out loopback and Clash/VPN fake-IP TUN adapters (198.18.x.x)
        candidates = [
            ip for ip in ips
            if not ip.startswith("127.") and not ip.startswith("198.18.") and not ip.startswith("169.254.")
        ]
        # Prefer standard Wi-Fi / LAN subnets (192.168.x.x or 10.x.x.x)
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
        self.wins = 0
        self.last_seen = time.time()


class Room:
    def __init__(self, code: str, host_id: str):
        self.code = code
        self.host_id = host_id
        self.players: Dict[str, Player] = {}
        self.player_order: List[str] = []
        self.deck_id = "animals"
        self.lives_mode = 1  # 1 = 经典一击爆头, 2 = 欢乐两条命
        self.phase = "lobby"  # lobby | playing | finished
        self.board_cards: List[Dict[str, Any]] = []
        self.turn_order: List[str] = []
        self.current_turn_id: Optional[str] = None
        self.round_number = 0
        self.winner_id: Optional[str] = None
        self.finish_reason: Optional[str] = None
        self.is_practice = False
        self.updated_at = time.time()

    def touch(self) -> None:
        self.updated_at = time.time()

    def human_players(self) -> List[Player]:
        return [self.players[pid] for pid in self.player_order if pid in self.players and not self.players[pid].is_bot]

    def all_players(self) -> List[Player]:
        return [self.players[pid] for pid in self.player_order if pid in self.players]

    def alive_players(self) -> List[Player]:
        return [p for p in self.all_players() if not p.exploded]

    def ensure_host(self) -> None:
        humans = self.human_players()
        if not humans:
            return
        if self.host_id not in self.players or self.players[self.host_id].is_bot:
            self.host_id = humans[0].id
            return
        # If current host is disconnected, prefer a connected human host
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
            bot_names = ["毛毡小熊Bot", "圆桌小兔Bot"]
            for idx, bname in enumerate(bot_names):
                avail = [a for a in AVATAR_IDS if a not in used_avatars] or AVATAR_IDS
                av = avail[idx % len(avail)]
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

        # Any offline player doesn't participate in active turns
        for p in self.all_players():
            if p not in active:
                p.card = None
                p.exploded = True
                p.lives = 0

        human_active_ids = [p.id for p in active if not p.is_bot]
        random.shuffle(human_active_ids)
        self.turn_order = human_active_ids
        self.current_turn_id = self.turn_order[0] if self.turn_order else None
        self.phase = "playing"
        self.round_number += 1
        self.winner_id = None
        self.finish_reason = None
        self.touch()
        return None

    def advance_turn(self) -> None:
        alive_ids = [pid for pid in self.turn_order if pid in self.players and not self.players[pid].exploded and not self.players[pid].is_bot]
        if not alive_ids:
            self.current_turn_id = None
            return
        if self.current_turn_id in alive_ids:
            idx = alive_ids.index(self.current_turn_id)
            self.current_turn_id = alive_ids[(idx + 1) % len(alive_ids)]
        else:
            self.current_turn_id = alive_ids[0]
        self.touch()

    def state_for_player(self, viewer_id: str) -> Dict[str, Any]:
        deck = get_deck_by_id(self.deck_id)
        viewer = self.players.get(viewer_id)
        players_payload = []

        for p in self.all_players():
            # Security: Never leak viewer's own card while playing and alive
            reveal_card = False
            if self.phase == "finished":
                reveal_card = True
            elif self.phase == "playing":
                if p.id != viewer_id:
                    reveal_card = True
                elif p.exploded:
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
                    "wins": p.wins,
                    "card": p.card if reveal_card else None,
                    "eliminatedCount": len(p.eliminated_ids),
                }
            )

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
            "winnerId": self.winner_id,
            "finishReason": self.finish_reason,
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

                avatar = str(data.get("avatar") or "bear")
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

                # join_room
                code = str(data.get("roomCode") or "").strip().upper()
                room = ROOMS.get(code)
                if not room:
                    await send_json(ws, {"type": "error", "message": f"找不到房间 {code}，请确认房间号是否正确"})
                    continue

                existing = room.players.get(pid)
                if existing:
                    # Seamless reconnect!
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
                        # Late joiner watches until next round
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
                    {
                        "type": "toast",
                        "message": f"{raw_name} 坐到了圆桌旁！",
                        "tone": "info",
                    },
                )
                continue

            # All following actions require being inside a room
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
                    if mode in (1, 2):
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
                for p in room.all_players():
                    p.card = None
                    p.eliminated_ids = []
                    p.exploded = False
                    p.lives = room.lives_mode
                await broadcast_room_state(room)

            elif action == "toggle_card":
                if room.phase != "playing":
                    continue
                card_id = str(data.get("cardId") or "")
                valid_ids = {c["id"] for c in room.board_cards}
                if card_id not in valid_ids:
                    continue
                if card_id in player.eliminated_ids:
                    player.eliminated_ids.remove(card_id)
                else:
                    player.eliminated_ids.append(card_id)
                await send_json(
                    ws,
                    {
                        "type": "board_sync",
                        "myEliminatedIds": list(player.eliminated_ids),
                    },
                )
                # Update eliminated counts for table excitement
                await broadcast_event(
                    room,
                    {
                        "type": "player_progress",
                        "playerId": player.id,
                        "eliminatedCount": len(player.eliminated_ids),
                    },
                )

            elif action == "reset_board":
                if room.phase != "playing":
                    continue
                player.eliminated_ids = []
                await send_json(ws, {"type": "board_sync", "myEliminatedIds": []})
                await broadcast_event(
                    room,
                    {
                        "type": "player_progress",
                        "playerId": player.id,
                        "eliminatedCount": 0,
                    },
                )

            elif action == "next_turn":
                if room.phase != "playing":
                    continue
                if room.current_turn_id != player.id and room.host_id != player.id:
                    await send_json(ws, {"type": "error", "message": "现在还没轮到你提问哦"})
                    continue
                room.advance_turn()
                await broadcast_room_state(room)
                if room.current_turn_id and room.current_turn_id in room.players:
                    next_p = room.players[room.current_turn_id]
                    await broadcast_event(
                        room,
                        {
                            "type": "turn_changed",
                            "playerId": next_p.id,
                            "playerName": next_p.name,
                        },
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
                    },
                )

            elif action == "make_guess":
                if room.phase != "playing":
                    continue
                if player.exploded or not player.card:
                    await send_json(ws, {"type": "error", "message": "你已经爆掉了，本局先围观吧！"})
                    continue

                card_id = str(data.get("cardId") or "")
                guessed_card = next((c for c in room.board_cards if c["id"] == card_id), None)
                if not guessed_card:
                    await send_json(ws, {"type": "error", "message": "无效的卡牌选择"})
                    continue

                if guessed_card["id"] == player.card["id"]:
                    # Correct guess!
                    player.wins += 1
                    room.phase = "finished"
                    room.winner_id = player.id
                    room.finish_reason = "guessed"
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
                        },
                    )
                    await broadcast_room_state(room)
                else:
                    # Wrong guess!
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
                            "playerId": player.id,
                            "playerName": player.name,
                            "avatar": player.avatar,
                            "guessedCard": guessed_card,
                            "actualCard": player.card if exploded_now else None,
                        },
                    )

                    # Check win/end conditions
                    alive_humans = [p for p in room.human_players() if not p.exploded and p.card is not None]
                    total_humans_in_round = [p for p in room.human_players() if p.card is not None]

                    if room.is_practice:
                        if not alive_humans:
                            room.phase = "finished"
                            room.winner_id = None
                            room.finish_reason = "all_exploded"
                    else:
                        if len(total_humans_in_round) >= 2 and len(alive_humans) == 1:
                            survivor = alive_humans[0]
                            survivor.wins += 1
                            room.phase = "finished"
                            room.winner_id = survivor.id
                            room.finish_reason = "last_standing"
                        elif len(alive_humans) == 0:
                            room.phase = "finished"
                            room.winner_id = None
                            room.finish_reason = "all_exploded"

                    if room.phase == "playing" and (room.current_turn_id == player.id):
                        room.advance_turn()

                    await broadcast_room_state(room)

            elif action == "leave_room":
                break

    finally:
        if current_room and current_player_id and current_player_id in current_room.players:
            p = current_room.players[current_player_id]
            if p.ws is ws:
                p.connected = False
                p.ws = None
                p.last_seen = time.time()
                # If still in lobby and user explicitly left, remove them
                if current_room.phase == "lobby":
                    current_room.players.pop(current_player_id, None)
                    if current_player_id in current_room.player_order:
                        current_room.player_order.remove(current_player_id)
                current_room.ensure_host()
                if not any(hp.connected for hp in current_room.human_players()) and current_room.phase == "lobby":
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
    return web.json_response(
        {
            "lanUrl": f"http://{lan_ip}:{port}",
            "port": port,
        }
    )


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


def create_app(port: int = 3000) -> web.Application:
    app = web.Application()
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
    print("  🧸 贴我头上 · Stuck On Me 手机联机版服务端已启动！")
    print(f"  💻 本机访问:   http://localhost:{port}")
    print(f"  📱 局域网手机: http://{lan_ip}:{port}")
    print("  🌐 异地联机:   运行 start-online.bat 开启免费公网链接")
    print("=" * 54)
    web.run_app(create_app(port), host=host, port=port, print=None)
