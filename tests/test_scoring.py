import asyncio
import time
import unittest

from aiohttp.test_utils import AioHTTPTestCase

from server import Player, Room, ROOMS, create_app, pass_turn


def start_room(count, lives=1):
    room = Room("TEST", "0")
    room.lives_mode = lives
    for i in range(count):
        pid = str(i)
        room.players[pid] = Player(pid, pid, "button")
        room.player_order.append(pid)
    assert room.start_game() is None
    return room


def wrong(room, p):
    return next(card for card in room.board_cards if card != p.card)


class RankingTests(unittest.TestCase):
    def test_ranks_ignore_wrong_guesses_and_question_count(self):
        room = start_room(6)
        players = room.human_players()
        order = [players[i] for i in [4, 1, 0, 3, 5]]
        for i, player in enumerate(order):
            if i == 1:
                miss = players[2]
                result = room.resolve_guess(miss, wrong(room, miss))
                self.assertEqual(result["earnedPoints"], 0)
            player.questions_asked = 10
            self.assertEqual(room.phase, "playing")
            result = room.resolve_guess(player, player.card)
            self.assertEqual(result["guessRank"], i + 1)
            self.assertEqual(result["earnedPoints"], [7, 5, 4, 4, 4][i])
        self.assertEqual(room.winner_id, order[0].id)
        self.assertEqual(room.phase, "finished")
        self.assertEqual(room.party_level, 1)
        self.assertEqual(sum(p.wins for p in players), 1)
        previous = [p.points for p in players]
        room.start_game()
        self.assertEqual([p.points for p in players], previous)
        self.assertTrue(all(not p.solved and p.guess_rank is None and not p.round_points for p in players))
        self.assertIsNone(room.final_player_id)

    def test_last_player_can_be_first_to_guess(self):
        room = start_room(2)
        a, b = room.human_players()
        room.turn_deadline = time.monotonic() + 3
        room.resolve_guess(a, wrong(room, a))
        self.assertEqual((room.final_player_id, room.current_turn_id), (b.id, b.id))
        self.assertEqual(room.state_for_player(b.id)["turnRemaining"], 50)
        self.assertIsNone(room.winner_id)
        self.assertEqual((b.wins, b.points), (0, 0))
        room.resolve_guess(b, b.card)
        self.assertEqual((b.wins, b.points), (1, 7))

    def test_three_balloons_final_is_one_attempt(self):
        room = start_room(2, lives=3)
        a, b = room.human_players()
        room.resolve_guess(b, wrong(room, b))
        self.assertEqual(b.lives, 2)
        self.assertIsNone(room.final_player_id)
        room.resolve_guess(a, a.card)
        room.resolve_guess(b, wrong(room, b))
        self.assertEqual(room.phase, "finished")
        self.assertEqual(b.failure, "wrong")
        self.assertEqual((a.points, b.points), (7, 0))


class FinalTurnTests(AioHTTPTestCase):
    async def get_application(self):
        return create_app()

    async def read(self, ws, kind):
        while True:
            msg = await ws.receive_json(timeout=4)
            if msg["type"] == kind:
                return msg.get("room", msg)
            self.assertNotEqual(msg["type"], "error", msg)

    async def asyncSetUp(self):
        await super().asyncSetUp()
        self.host = await self.client.ws_connect("/ws")
        self.guest = await self.client.ws_connect("/ws")
        await self.host.send_json(dict(type="create_room", name="Host", playerId="a"))
        code = (await self.read(self.host,"joined"))["roomCode"]
        await self.guest.send_json(dict(type="join_room", name="Guest", playerId="b", roomCode=code))
        await self.read(self.guest, "joined")
        await self.host.send_json(dict(type="start_game"))
        await self.read(self.host, "game_started")
        await self.read(self.guest, "game_started")
        self.room = ROOMS[code]
        self.a, self.b = self.room.human_players()
        # Keep the host first for these scenarios, regardless of the random starting seat.
        if self.room.current_turn_id != self.a.id:
            await self.guest.send_json(dict(type="next_turn", turnId=self.room.turn_id))
            for ws in (self.host, self.guest):
                state = await self.read(ws, "room_state")
                self.assertEqual(state["currentTurnId"], self.a.id)

    async def asyncTearDown(self):
        await self.guest.close()
        await self.host.close()
        ROOMS.pop(self.room.code, None)
        await super().asyncTearDown()

    async def enter_final(self, correct=True):
        card = self.a.card if correct else wrong(self.room, self.a)
        await self.host.send_json(dict(type="make_guess", cardId=card["id"], instant=True))
        for ws in (self.host, self.guest):
            state = await self.read(ws, "room_state")
            self.assertEqual(state["phase"], "playing")
            self.assertEqual(state["finalPlayerId"], "b")
            self.assertEqual(state["currentTurnId"], "b")
            self.assertEqual(state["turnRemaining"], 50)
        self.assertIsNone(state["players"][1]["card"])

    async def test_timeout_no_survival_bonus(self):
        await self.enter_final(correct=False)
        self.room.turn_deadline = time.monotonic() - 1
        end = await self.read(self.host, "room_state")
        self.assertEqual(end["phase"], "finished")
        self.assertEqual(end["finishReason"], "timeout")
        self.assertIsNone(end["winnerId"])
        self.assertTrue(all(not p["points"] and not p["wins"] for p in end["players"]))

    async def test_only_finalist_may_pass_and_no_repeat_scoring(self):
        await self.enter_final()
        await self.host.send_json(dict(type="make_guess", cardId=self.a.card["id"], instant=True))
        await self.read(self.host, "error")
        await self.host.send_json(dict(type="next_turn", turnId=self.room.turn_id))
        await self.read(self.host, "error")
        self.assertEqual(self.room.phase, "playing")
        await self.guest.send_json(dict(type="next_turn", turnId=self.room.turn_id))
        state = await self.read(self.guest, "room_state")
        self.assertEqual(state["finishReason"], "passed")
        self.assertEqual((self.a.points, self.b.points), (7, 0))

    async def test_in_time_submission_survives_drumroll(self):
        await self.enter_final()
        self.room.turn_deadline = time.monotonic() + 0.5
        await self.guest.send_json(dict(type="make_guess", cardId=self.b.card["id"]))
        await self.read(self.host, "guess_drumroll")
        await asyncio.sleep(0.65)
        await pass_turn(self.room, self.room.turn_id)
        self.assertEqual(self.room.phase, "playing")
        end = await self.read(self.host,"room_state")
        self.assertEqual(end["phase"], "finished")
        self.assertEqual((self.a.points, self.b.points), (7, 5))

    async def test_late_answer_rejected_before_timer_tick(self):
        await self.enter_final()
        self.room.turn_deadline = time.monotonic() - .001
        await self.guest.send_json(dict(type="make_guess", cardId=self.b.card["id"], instant=True))
        end = await self.read(self.guest,"room_state")
        self.assertEqual(end["finishReason"], "timeout")
        self.assertEqual(self.b.points, 0)

    async def test_guesses_during_reveal_are_not_queued(self):
        await self.host.send_json(dict(type="make_guess", cardId=self.a.card["id"]))
        await self.read(self.guest, "guess_drumroll")
        await self.guest.send_json(dict(type="make_guess", cardId=self.b.card["id"], instant=True))
        await self.read(self.guest, "error")
        await self.read(self.guest,"guess_result")
        state = await self.read(self.guest, "room_state")
        self.assertEqual(state["currentTurnId"], self.b.id)
        self.assertEqual((self.a.points, self.b.points), (7, 0))
        await self.guest.send_json(dict(type="make_guess", cardId=self.b.card["id"],
                                        turnId=state["turnId"], instant=True))
        result = await self.read(self.guest,"guess_result")
        self.assertEqual(result["guessRank"], 2)
        self.assertEqual((self.a.points, self.b.points), (7, 5))

    async def test_only_current_player_can_guess_including_host(self):
        first = self.room.turn_id
        for active, other, player in [(self.host, self.guest, self.b), (self.guest, self.host, self.a)]:
            await other.send_json(dict(type="make_guess", cardId=player.card["id"],
                                       turnId=self.room.turn_id, instant=True))
            await self.read(other, "error")
            self.assertEqual((player.points, player.lives), (0, 1))
            await active.send_json(dict(type="next_turn", turnId=self.room.turn_id))
            for ws in (self.host, self.guest):
                await self.read(ws, "room_state")
        self.assertEqual(self.room.current_turn_id, self.a.id)
        # An old confirmation is invalid even when the same seat is active again.
        await self.host.send_json(dict(type="make_guess", cardId=self.a.card["id"], turnId=first, instant=True))
        await self.read(self.host, "error")
        self.assertEqual(self.a.points, 0)
        await self.enter_final()

    async def test_normal_turn_deadline_rejects_late_guess(self):
        self.room.turn_deadline = time.monotonic() - .01
        await self.host.send_json(dict(type="make_guess", cardId=self.a.card["id"],
                                      turnId=self.room.turn_id, instant=True))
        state = await self.read(self.host, "room_state")
        self.assertEqual(state["currentTurnId"], self.b.id)
        self.assertIsNone(state["finalPlayerId"])
        self.assertEqual((self.a.points, self.a.lives), (0, 1))

