import asyncio
import time
from aiohttp.test_utils import AioHTTPTestCase

from server import ROOMS, TURN_DURATION_SECONDS, create_app, pass_turn


class TurnTests(AioHTTPTestCase):
    async def get_application(self):
        return create_app()

    async def read(self, ws, kind):
        while True:
            msg = await ws.receive_json(timeout=3)
            if msg["type"] == kind:
                return msg.get("room", msg)
            self.assertIn(msg["type"], {"toast", "player_progress", "turn_changed", "game_started"})

    async def asyncSetUp(self):
        await super().asyncSetUp()
        self.clients = {}
        for pid in ("a", "b", "c"):
            ws = await self.client.ws_connect("/ws")
            self.clients[pid] = ws
            await ws.send_json(dict(type="create_room" if pid == "a" else "join_room",
                                    playerId=pid, name=pid, roomCode=getattr(self, "code", "")))
            self.code = (await self.read(ws, "joined"))["roomCode"]
            for client in self.clients.values():
                await self.read(client, "room_state")
        self.host = self.clients["a"]
        self.room = ROOMS[self.code]
        await self.host.send_json(dict(type="start_game"))
        for ws in self.clients.values():
            self.start = await self.read(ws, "room_state")

    async def asyncTearDown(self):
        for ws in self.clients.values():
            await ws.close()
        ROOMS.pop(self.code, None)
        await super().asyncTearDown()

    async def test_deadline_and_duplicate_skip_preserve_private_boards(self):
        self.assertEqual(TURN_DURATION_SECONDS, 50)
        self.assertEqual(self.start["turnRemaining"], 50)
        cards = [c["id"] for c in self.start["boardCards"]]
        order = self.room.turn_order
        original_turn = self.room.turn_id
        for index, ws in enumerate(self.clients.values()):
            await ws.send_json(dict(type="toggle_card", cardId=cards[index], boardSeq=1, eliminated=True))
            await self.read(ws, "board_sync")
        # Trip the real background clock without making every test wait 50 seconds.
        self.room.turn_deadline = time.monotonic() - 1
        for index, ws in enumerate(self.clients.values()):
            snapshot = await self.read(ws, "room_state")
            self.assertEqual(snapshot["currentTurnId"], order[1])
            self.assertEqual(snapshot["turnRemaining"], 50)
            self.assertEqual(snapshot["myEliminatedIds"], [cards[index]])
        await self.host.send_json(dict(type="next_turn", turnId=original_turn))
        for _ in range(2):
            await self.host.send_json(dict(type="next_turn", turnId=original_turn + 1))
        for index, ws in enumerate(self.clients.values()):
            snapshot = await self.read(ws, "room_state")
            self.assertEqual(snapshot["currentTurnId"], order[2])
            self.assertEqual(snapshot["myEliminatedIds"], [cards[index]])
        await self.host.send_json({"type": "ping"})
        await self.read(self.host, "pong")
        self.assertEqual(self.room.turn_id, original_turn + 2)
        self.assertEqual([self.room.players[i].questions_asked for i in order], [1, 1, 0])

    async def test_only_individual_taps_restore_cards(self):
        first, second = [c["id"] for c in self.room.board_cards[:2]]
        await self.host.send_json(dict(type="batch_toggle_cards", cardIds=[first, second], boardSeq=1))
        await self.read(self.host, "board_sync")
        await self.host.send_json(dict(type="reset_board"))
        await self.host.send_json(dict(type="batch_toggle_cards", cardIds=[first, second], eliminated=False, boardSeq=2))
        sync = await self.read(self.host, "board_sync")
        self.assertEqual(sync["myEliminatedIds"], [first, second])
        await self.host.send_json(dict(type="toggle_card", cardId=first, eliminated=False, boardSeq=3))
        self.assertEqual((await self.read(self.host, "board_sync"))["myEliminatedIds"], [second])
        await self.host.send_json(dict(type="toggle_card", cardId=second, eliminated=False, boardSeq=2))
        self.assertEqual((await self.read(self.host, "board_sync"))["myEliminatedIds"], [second])

    async def test_auto_and_manual_competition_skip_eliminated_seat(self):
        turn = self.room.turn_id
        first, second, third = self.room.turn_order
        self.room.players[second].exploded = True
        await asyncio.gather(pass_turn(self.room, turn), pass_turn(self.room, turn))
        self.assertEqual(self.room.current_turn_id, third)
        self.assertEqual(self.room.players[first].questions_asked, 1)
        self.assertEqual(self.room.turn_id, turn + 1)
        self.room.guessing_player_id = third
        await pass_turn(self.room, turn + 1)
        self.assertEqual(self.room.turn_id, turn + 1)

