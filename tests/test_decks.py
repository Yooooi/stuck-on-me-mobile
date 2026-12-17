import unittest

from aiohttp.test_utils import AioHTTPTestCase

from server import DECKS, DECK_BY_ID, create_app, parse_deck_selection, sample_deck_cards


class CatalogTest(unittest.TestCase):
    def test_catalog(self):
        cards = [card for deck in DECKS for card in deck["cards"]]
        self.assertEqual(len(DECK_BY_ID), 20)
        self.assertEqual(len({card["id"] for card in cards}), 800)
        self.assertEqual(len({card["name"] for card in cards}), 800)
        self.assertTrue(all("number" in c or c.get("art") for c in cards))
        for deck in DECKS:
            self.assertEqual(len(deck["cards"]), 40)
            self.check_draw([deck["id"]])

    def check_draw(self, selection):
        ids = {c["id"] for key in selection for c in DECK_BY_ID[key]["cards"]}
        sample = sample_deck_cards(selection)
        self.assertEqual(len(sample), 24)
        self.assertEqual(len({c["id"] for c in sample}), 24)
        self.assertTrue(all(c["id"] in ids for c in sample))

    def test_mix(self):
        pair = parse_deck_selection(["bugs", "animals", "bugs"])
        self.assertEqual(pair, ["animals", "bugs"])
        self.check_draw(pair)
        self.assertEqual(parse_deck_selection("mix"), list(DECK_BY_ID))
        self.check_draw(list(DECK_BY_ID))
        for selection in (None, [], [[]], ["unknown"], ["animals", "mix"]):
            with self.assertRaises(ValueError):
                parse_deck_selection(selection)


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
            settings = dict(type="update_settings", deckIds=["produce", "music"])
            await guest.send_json(settings)
            await read(guest, "error")
            await host.send_json(dict(type="update_settings", deckIds=[]))
            await read(host, "error")
            await host.send_json(settings)
            for ws in (host, guest):
                lobby = await read(ws, "room_state")
                self.assertEqual(lobby["deckIds"], settings["deckIds"])
                self.assertEqual(lobby["boardCards"], [])
            await host.send_json(dict(type="start_game"))
            a, b = [await read(ws, "room_state") for ws in (host, guest)]
            self.assertEqual(a["boardCards"], b["boardCards"])
            self.assertEqual(len(a["boardCards"]), 24)
            self.assertTrue(all(c["id"].split("-")[0] in settings["deckIds"] for c in a["boardCards"]))
            self.assertIsNone(a["players"][0]["card"])
            self.assertIsNone(b["players"][1]["card"])
            self.assertNotEqual(a["players"][1]["card"], b["players"][0]["card"])
            for ws in (host, guest):
                await read(ws, "game_started")
            await host.send_json(dict(type="update_settings", deckId="animals"))
            await read(host, "error")
            await host.send_json(dict(type="back_to_lobby"))
            for ws in (host, guest):
                self.assertEqual((await read(ws, "room_state"))["deckIds"], settings["deckIds"])
        finally:
            await guest.close()
            await host.close()
