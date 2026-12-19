import unittest
from collections import Counter
from unittest.mock import patch

from aiohttp.test_utils import AioHTTPTestCase

from server import (DECKS, DECK_BY_ID, Player, Room, apply_anime_names, create_app, parse_deck_selection,
                    parse_round_decks, sample_deck_cards)


class CatalogTest(unittest.TestCase):
    def test_catalog(self):
        cards = [card for deck in DECKS for card in deck["cards"]]
        self.assertEqual(len(DECK_BY_ID), 28)
        self.assertEqual(len(cards), 1125)
        self.assertEqual(len({card["id"] for card in cards}), len(cards))
        names = Counter(c["name"] for d in DECKS if d["id"] != "sanguosha" for c in d["cards"])
        self.assertEqual({n:k for n,k in names.items() if k>1}, {"柴犬":2, "弹弓":2})
        self.assertTrue(all("number" in c or c.get("art") for c in cards))
        for deck in DECKS:
            # A historical name may also appear in the separate people deck.
            self.assertEqual(len(deck["cards"]), 45 if deck["id"]=="sanguosha" else 40)
            self.assertEqual(len({c["name"] for c in deck["cards"]}), len(deck["cards"]))
            self.check_draw(deck["id"])

    def test_culture_decks(self):
        plan = [["literature","cuisine"], ["songs","cities"], ["anime"]]
        self.assertEqual(parse_round_decks(plan), plan)
        for deck_id, clue, title, example in (
            ("literature", "作者", "三体", "刘慈欣"),
            ("songs", "演唱", "青花瓷", "周杰伦"),
            ("anime", "关联动画", "猪八戒", "西游记"),
            ("cuisine", "特色", "重庆火锅", "九宫格红汤"),
            ("cities", "所在地", "故宫", "北京"),
        ):
            with self.subTest(deck=deck_id):
                cards = DECK_BY_ID[deck_id]["cards"]
                self.assertEqual(len({tuple(c["art"]) for c in cards}), 40)
                self.assertTrue(all(c["hint"].startswith(clue + " · ") for c in cards))
                self.assertEqual(next(c["hint"] for c in cards if c["name"] == title),
                                 clue + " · " + example)

    def test_cs2_skins(self):
        cards = DECK_BY_ID["cs2"]["cards"]
        self.assertEqual(Counter(c["kind"] for c in cards), {"knife":20, "glove":20})
        self.assertEqual(len({tuple(c["art"]) for c in cards}), 40)
        self.assertTrue({"树篱迷宫", "红宝石蝴蝶刀"} <= {c["name"] for c in cards})
        self.assertEqual(len({c["model"] for c in cards if c["kind"] == "knife"}), 20)
        finishes = {c["name"].removesuffix(c["model"]) if c["kind"] == "knife"
                    else c["name"] for c in cards}
        self.assertEqual(len(finishes), 40)
        for card in cards:
            if card["kind"] == "knife":
                self.assertTrue(card["name"].endswith(card["model"]))
        for _ in range(20):
            board = sample_deck_cards("cs2")
            self.assertEqual(Counter(c["kind"] for c in board), {"knife":12, "glove":12})

    def test_pet_breeds(self):
        cards = DECK_BY_ID["pets"]["cards"]
        self.assertEqual(Counter(c["kind"] for c in cards), {"cat":20, "dog":20})
        self.assertEqual(len({tuple(c["art"]) for c in cards}), 40)
        for card in cards:
            prefix = "猫 · " if card["kind"] == "cat" else "狗 · "
            self.assertTrue(card["hint"].startswith(prefix))
        for _ in range(20):
            board = sample_deck_cards("pets")
            self.assertEqual(Counter(c["kind"] for c in board), {"cat":12, "dog":12})
            self.assertEqual(len({c["name"] for c in board}), 24)

    def test_anime_full_table_preserves_multiple_candidates(self):
        cards = DECK_BY_ID["anime"]["cards"]
        self.assertTrue({"江户川柯南", "路飞", "漩涡鸣人"} <= {c["name"] for c in cards})
        self.assertEqual(Counter(c["region"] for c in cards), {"cn":20, "jp":20})
        self.assertEqual(Counter(c["hint"] for c in cards if c["region"] == "jp"), {
            "关联动画 · 名侦探柯南":6, "关联动画 · 海贼王":8, "关联动画 · 火影忍者":6
        })
        room = Room("TEST", "0")
        room.player_order = [str(i) for i in range(8)]
        room.players = {pid: Player(pid, pid, "button") for pid in room.player_order}
        room.round_decks = [["anime"] for _ in range(3)]
        for _ in range(30):
            self.assertIsNone(room.start_game())
            board = room.board_cards
            self.assertEqual(Counter(c["region"] for c in board), {"cn":12, "jp":12})
            self.assertTrue(all(c in cards for c in board))
            self.assertEqual(Counter(c["series"] for c in board if c["region"] == "jp"),
                             {"conan":4, "onepiece":4, "naruto":4})
            self.assertEqual(sorted(Counter(c["series"] for c in board).values()), [4]*6)
            for position in (0, 1):
                self.assertGreaterEqual(min(Counter(c["art"][position] for c in board).values()), 2)
            dealt = [p.card for p in room.human_players()]
            self.assertEqual(len({c["id"] for c in dealt}), 8)
            self.assertTrue(all(c in board for c in dealt))
            self.assertLessEqual(max(Counter(c["series"] for c in dealt).values()), 2)
            room.finish_round("complete")

    def test_anime_local_names(self):
        deck = DECK_BY_ID["anime"].copy()
        names = {title: [f"{i}号成员{j}" for j in range(5)]
                 for i, title in enumerate(("名侦探柯南", "海贼王", "火影忍者"))}
        with self.assertRaises(ValueError):
            apply_anime_names(deck, {**names, "其他": ["甲", "乙", "丙", "丁"]})
        with self.assertRaises(ValueError):
            apply_anime_names(deck, {**names, "海贼王": ["甲"] * 4})
        apply_anime_names(deck, names)
        self.assertEqual({c["name"] for c in deck["cards"] if c["region"] == "jp"},
                         {name for group in names.values() for name in group})
        with patch.dict(DECK_BY_ID, {"anime":deck}):
            self.assertEqual(len(sample_deck_cards("anime")), 24)

    def test_sanguosha_classic(self):
        cards = DECK_BY_ID["sanguosha"]["cards"]
        self.assertEqual(Counter(c["kind"] for c in cards), {"general":45})
        self.assertEqual(Counter(c["hint"].split(" · ")[0] for c in cards),
                         {"标准版":25, "风":10, "火":10})
        names = {c["name"] for c in cards}
        self.assertTrue({"诸葛亮", "卧龙诸葛亮", "神诸葛亮", "颜良文丑"} <= names)
        self.assertFalse({"神曹操", "董卓", "木牛流马", "火杀", "酒"} & names)
        for _ in range(20):
            board = sample_deck_cards("sanguosha")
            self.assertTrue(all(c["kind"]=="general" for c in board))
            self.assertEqual(len({c["id"] for c in board}), 24)
            self.assertTrue(all(c in cards for c in board))

    def check_draw(self, deck_id):
        ids = {c["id"] for c in DECK_BY_ID[deck_id]["cards"]}
        sample = sample_deck_cards(deck_id)
        self.assertEqual(len(sample), 24)
        self.assertEqual(len({c["id"] for c in sample}), 24)
        self.assertTrue(all(c["id"] in ids for c in sample))

    def test_candidates(self):
        pair = parse_deck_selection(["bugs", "animals", "bugs"])
        self.assertEqual(pair, ["animals", "bugs"])
        self.assertEqual(parse_deck_selection("mix"), list(DECK_BY_ID))
        for selection in (None, [], [[]], ["unknown"], ["animals", "mix"]):
            with self.assertRaises(ValueError):
                parse_deck_selection(selection)

    def test_three_valid_nonempty_pools_required(self):
        for plan in (None, [], [["animals"]]*2, [["bugs"]]*4, [["animals"], [], ["bugs"]],
                     [["bugs"], ["unknown"], ["animals"]], ["mix"]*3):
            with self.assertRaises(ValueError):
                parse_round_decks(plan)

    def test_match_scores_and_rematch(self):
        room = Room("TEST", "a")
        room.player_order = ["a", "b"]
        room.players = {pid: Player(pid, pid, "button") for pid in room.player_order}
        a, b = room.human_players()
        room.round_decks = [["animals", "music"], ["produce"], ["bugs", "music"]]
        for i, chosen in enumerate(["music", "produce", "music", "animals"]):
            with patch("server.random.choice", return_value=chosen) as draw:
                self.assertIsNone(room.start_game())
                draw.assert_called_once_with(room.round_decks[i % 3])
            self.assertEqual(room.round_in_match, i % 3 + 1)
            self.assertEqual(room.round_number, i + 1)
            self.assertEqual(room.drawn_deck_id, chosen)
            self.assertTrue(all(c in DECK_BY_ID[chosen]["cards"] for c in room.board_cards))
            self.assertIn(a.card, room.board_cards)
            self.assertIn(b.card, room.board_cards)
            self.assertEqual(a.eliminated_ids, [])
            self.assertEqual((a.points, b.points), (7*(i % 3), 5*(i % 3)))
            if i==3:
                self.assertEqual(a.round_scores, [None]*3)
                self.assertEqual((room.party_level, a.wins), (0, 0))
                break
            a.eliminated_ids.append(b.card["id"])
            room.resolve_guess(a, a.card)
            room.resolve_guess(b, b.card)
            self.assertEqual(room.phase, "finished")
            self.assertEqual(a.round_scores[:i+1], [7]*(i+1))

    def test_practice_follows_same_plan(self):
        room = Room("TEST", "p")
        room.player_order = ["p"]
        player = room.players["p"] = Player("p", "p", "button")
        for ids in room.round_decks:
            self.assertIsNone(room.start_game(practice=True))
            self.assertEqual(room.drawn_deck_id, ids[0])
            self.assertEqual(len(room.all_players()), 4)
            room.resolve_guess(player, player.card)
            self.assertEqual(room.phase, "finished")
        self.assertEqual(player.points, 21)


class MultiplayerTest(AioHTTPTestCase):
    async def get_application(self):
        return create_app()

    async def test_sync_and_deal(self):
        async def read(ws, kind):
            msg = await ws.receive_json(timeout=3)
            self.assertEqual(msg["type"], kind)
            return msg.get("room", msg)

        host = await self.client.ws_connect("/ws")
        guest = await self.client.ws_connect("/ws")
        try:
            await host.send_json(dict(type="create_room", playerId="p1", name="A"))
            code = (await read(host, "joined"))["roomCode"]
            await read(host, "room_state")
            await guest.send_json(dict(type="join_room", playerId="p2", name="B", roomCode=code))
            await read(guest, "joined")
            for ws in (host, guest):
                await read(ws, "room_state")
                await read(ws, "toast")
            plan = [["produce", "music"], ["animals"], ["bugs", "numbers"]]
            settings = dict(type="update_settings", roundDecks=plan)
            await guest.send_json(settings)
            await read(guest, "error")
            await host.send_json(dict(type="update_settings", deckIds=[]))
            await read(host, "error")
            await host.send_json(settings)
            for ws in (host, guest):
                lobby = await read(ws, "room_state")
                self.assertEqual(lobby["roundDecks"], plan)
                self.assertIsNone(lobby["deckId"])
                self.assertEqual(lobby["boardCards"], [])
            await host.send_json(dict(type="update_settings", roundDecks=[["bugs"], [], ["animals"]]))
            await read(host, "error")
            await host.send_json(dict(type="start_game"))
            a, b = [await read(ws, "room_state") for ws in (host, guest)]
            self.assertEqual(a["boardCards"], b["boardCards"])
            self.assertEqual(len(a["boardCards"]), 24)
            self.assertEqual(a["roundDecks"], plan)
            self.assertEqual(a["deckId"], b["deckId"])
            self.assertIn(a["deckId"], plan[0])
            self.assertTrue(all(c in DECK_BY_ID[a["deckId"]]["cards"] for c in a["boardCards"]))
            self.assertIsNone(a["players"][0]["card"])
            self.assertIsNone(b["players"][1]["card"])
            self.assertNotEqual(a["players"][1]["card"], b["players"][0]["card"])
            for ws in (host, guest):
                await read(ws, "game_started")
            await host.send_json(dict(type="update_settings", deckId="animals"))
            await read(host, "error")
            await host.send_json(dict(type="back_to_lobby"))
            for ws in (host, guest):
                lobby = await read(ws, "room_state")
                self.assertEqual(lobby["roundDecks"], plan)
                self.assertEqual(lobby["roundInMatch"], 0)
                self.assertIsNone(lobby["deckId"])
        finally:
            await guest.close()
            await host.close()
