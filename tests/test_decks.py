import unittest
from collections import Counter
from unittest.mock import patch

from aiohttp.test_utils import AioHTTPTestCase

from server import (DECKS, DECK_BY_ID, Player, Room, create_app, parse_deck_selection,
                    parse_round_decks, sample_deck_cards)


class CatalogTest(unittest.TestCase):
    def test_catalog(self):
        cards = [card for deck in DECKS for card in deck["cards"]]
        self.assertEqual(len(DECK_BY_ID), 21)
        self.assertEqual(len(cards), 865)
        self.assertEqual(len({card["id"] for card in cards}), len(cards))
        self.assertEqual(len({c["name"] for d in DECKS if d["id"] != "sanguosha" for c in d["cards"]}), 800)
        self.assertTrue(all("number" in c or c.get("art") for c in cards))
        for deck in DECKS:
            # A historical name may also appear in the separate people deck.
            self.assertEqual(len(deck["cards"]), 65 if deck["id"]=="sanguosha" else 40)
            self.assertEqual(len({c["name"] for c in deck["cards"]}), len(deck["cards"]))
            self.check_draw(deck["id"])

    def test_sanguosha_classic(self):
        cards = DECK_BY_ID["sanguosha"]["cards"]
        self.assertEqual(Counter(c["kind"] for c in cards),
                         {"general":45, "weapon":11, "armor":4, "mount":5})
        self.assertEqual({c["name"] for c in cards if c["kind"]=="mount"},
                         {"赤兔", "大宛", "的卢", "绝影", "爪黄飞电"})
        self.assertEqual(Counter(c["hint"].split(" · ")[0] for c in cards if c["kind"]=="general"),
                         {"标准版":25, "风":10, "火":10})
        names = {c["name"] for c in cards}
        self.assertTrue({"诸葛亮", "卧龙诸葛亮", "神诸葛亮", "颜良文丑", "藤甲"} <= names)
        self.assertFalse({"神曹操", "董卓", "木牛流马", "火杀", "酒"} & names)
        for _ in range(20):
            board = sample_deck_cards("sanguosha")
            self.assertEqual(sum(c["kind"]=="general" for c in board), 16)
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
