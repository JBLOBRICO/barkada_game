import {
  BARDAGULAN_DARES,
  BUZZER_TRIVIA_QUESTIONS,
  CLOSEST_GUESS_QUESTIONS,
  HEADBANDS_WORDS,
  HOT_POTATO_CATEGORIES,
  LAGLAGAN_PROMPTS,
  SNAKES_LADDERS_LADDERS,
  SNAKES_LADDERS_SNAKES,
  SNAKES_LADDERS_TRAPS,
  TRAYDOR_TWISTS,
  TRAYDOR_WORDS,
} from "@/data/gameContent";
import type {
  GameActionPayload,
  MiniGameId,
  ServerGameState,
  ServerRoom,
} from "@/types/game";

function randomInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive);
}

function pickUnusedIndex(
  room: ServerRoom,
  key: MiniGameId,
  total: number
): number {
  if (total <= 0) return 0;
  let used = room.usedContentKeys[key] ?? [];
  if (used.length >= total) {
    used = [];
  }
  const available: number[] = [];
  for (let i = 0; i < total; i += 1) {
    if (!used.includes(i)) {
      available.push(i);
    }
  }
  const chosen = available[randomInt(available.length)] ?? 0;
  room.usedContentKeys[key] = [...used, chosen];
  return chosen;
}

function addScore(
  room: ServerRoom,
  roundPoints: Record<string, number>,
  playerId: string,
  points: number
): void {
  if (points === 0) return;
  const player = room.players.find((p) => p.id === playerId);
  if (!player) return;
  player.score += points;
  roundPoints[playerId] = (roundPoints[playerId] ?? 0) + points;
}

export function startMiniGame(
  room: ServerRoom,
  gameId: MiniGameId,
  roundNumber: number
): ServerGameState {
  const players = room.players;
  const now = Date.now();

  switch (gameId) {
    case "traydor": {
      const wordIdx = pickUnusedIndex(room, "traydor", TRAYDOR_WORDS.length);
      const wordItem = TRAYDOR_WORDS[wordIdx] ?? TRAYDOR_WORDS[0];
      const twist =
        TRAYDOR_TWISTS[randomInt(TRAYDOR_TWISTS.length)] ?? TRAYDOR_TWISTS[0];

      const eligible =
        players.length > 1 && room.lastImpostorId
          ? players.filter((p) => p.id !== room.lastImpostorId)
          : players;
      const impostor =
        eligible[randomInt(eligible.length)] ?? players[0];
      room.lastImpostorId = impostor.id;

      return {
        gameId: "traydor",
        round: roundNumber,
        phase: "peek_and_clues",
        secretWord: wordItem.word,
        category: wordItem.category,
        twist,
        impostorId: impostor.id,
        endsAt: now + 90_000,
        votes: {},
        roundPoints: {},
        caughtImpostor: false,
      };
    }

    case "laglagan": {
      const promptIdx = pickUnusedIndex(
        room,
        "laglagan",
        LAGLAGAN_PROMPTS.length
      );
      return {
        gameId: "laglagan",
        round: roundNumber,
        phase: "voting",
        prompt: LAGLAGAN_PROMPTS[promptIdx] ?? LAGLAGAN_PROMPTS[0],
        votes: {},
        roundPoints: {},
      };
    }

    case "buzzer_trivia": {
      const qIdx = pickUnusedIndex(
        room,
        "buzzer_trivia",
        BUZZER_TRIVIA_QUESTIONS.length
      );
      const item =
        BUZZER_TRIVIA_QUESTIONS[qIdx] ?? BUZZER_TRIVIA_QUESTIONS[0];
      return {
        gameId: "buzzer_trivia",
        round: roundNumber,
        phase: "open",
        category: item.category,
        question: item.question,
        answer: item.answer,
        buzzedPlayerId: null,
        lockedOutPlayerIds: [],
        winnerId: null,
        roundPoints: {},
      };
    }

    case "hot_potato": {
      const catIdx = pickUnusedIndex(
        room,
        "hot_potato",
        HOT_POTATO_CATEGORIES.length
      );
      const starter = players[randomInt(players.length)] ?? players[0];
      const hiddenDurationMs = 16_000 + randomInt(18_000); // 16s to 34s
      return {
        gameId: "hot_potato",
        round: roundNumber,
        phase: "ticking",
        category:
          HOT_POTATO_CATEGORIES[catIdx] ?? HOT_POTATO_CATEGORIES[0],
        holderId: starter.id,
        lastPassedFromId: null,
        passCount: 0,
        bombExplodesAt: now + hiddenDurationMs,
        victimId: null,
        roundPoints: {},
      };
    }

    case "two_truths": {
      const nextIndex = (room.lastSpotlightIndex + 1) % players.length;
      room.lastSpotlightIndex = nextIndex;
      const spotlight = players[nextIndex] ?? players[0];
      return {
        gameId: "two_truths",
        round: roundNumber,
        phase: "speaking",
        spotlightPlayerId: spotlight.id,
        votes: {},
        lieStatement: null,
        roundPoints: {},
      };
    }

    case "closest_guess": {
      const qIdx = pickUnusedIndex(
        room,
        "closest_guess",
        CLOSEST_GUESS_QUESTIONS.length
      );
      const item =
        CLOSEST_GUESS_QUESTIONS[qIdx] ?? CLOSEST_GUESS_QUESTIONS[0];
      return {
        gameId: "closest_guess",
        round: roundNumber,
        phase: "guessing",
        question: item.question,
        unit: item.unit,
        actualAnswer: item.actualAnswer,
        funFact: item.funFact,
        guesses: {},
        winnerIds: [],
        roundPoints: {},
      };
    }

    case "reverse_headbands": {
      const nextIndex = (room.lastGuesserIndex + 1) % players.length;
      room.lastGuesserIndex = nextIndex;
      const guesser = players[nextIndex] ?? players[0];
      const wIdx = pickUnusedIndex(
        room,
        "reverse_headbands",
        HEADBANDS_WORDS.length
      );
      const wordItem = HEADBANDS_WORDS[wIdx] ?? HEADBANDS_WORDS[0];
      return {
        gameId: "reverse_headbands",
        round: roundNumber,
        phase: "playing",
        guesserId: guesser.id,
        secretWord: wordItem.word,
        category: wordItem.category,
        endsAt: now + 60_000,
        guessedWords: [],
        skippedWords: [],
        roundScore: 0,
        roundPoints: {},
      };
    }

    case "snakes_ladders": {
      const positions: Record<string, number> = {};
      const turnOrder = players.map((p) => {
        positions[p.id] = 1;
        return p.id;
      });
      return {
        gameId: "snakes_ladders",
        round: roundNumber,
        phase: "rolling",
        positions,
        turnOrder,
        currentTurnIndex: 0,
        lastRoll: null,
        pendingTrap: null,
        winnerId: null,
        roundPoints: {},
      };
    }
  }
}

function finalizeTraydorReveal(room: ServerRoom): void {
  const state = room.gameState;
  if (!state || state.gameId !== "traydor" || state.phase === "reveal") return;

  const counts: Record<string, number> = {};
  for (const targetId of Object.values(state.votes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }

  let maxVotes = 0;
  let topTargets: string[] = [];
  for (const [targetId, count] of Object.entries(counts)) {
    if (count > maxVotes) {
      maxVotes = count;
      topTargets = [targetId];
    } else if (count === maxVotes) {
      topTargets.push(targetId);
    }
  }

  const caught =
    maxVotes > 0 &&
    topTargets.length === 1 &&
    topTargets[0] === state.impostorId;

  state.caughtImpostor = caught;

  if (caught) {
    for (const [voterId, targetId] of Object.entries(state.votes)) {
      if (targetId === state.impostorId) {
        addScore(room, state.roundPoints, voterId, 2);
      }
    }
  } else {
    addScore(room, state.roundPoints, state.impostorId, 3);
  }

  state.phase = "reveal";
  room.updatedAt = Date.now();
}

function finalizeLaglaganReveal(room: ServerRoom): void {
  const state = room.gameState;
  if (!state || state.gameId !== "laglagan" || state.phase === "reveal") return;

  const counts: Record<string, number> = {};
  for (const targetId of Object.values(state.votes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }

  let maxVotes = 0;
  let topTargets: string[] = [];
  for (const [targetId, count] of Object.entries(counts)) {
    if (count > maxVotes) {
      maxVotes = count;
      topTargets = [targetId];
    } else if (count === maxVotes) {
      topTargets.push(targetId);
    }
  }

  if (maxVotes > 0) {
    for (const winnerId of topTargets) {
      addScore(room, state.roundPoints, winnerId, 2);
    }
    for (const [voterId, targetId] of Object.entries(state.votes)) {
      if (topTargets.includes(targetId)) {
        addScore(room, state.roundPoints, voterId, 1);
      }
    }
  }

  state.phase = "reveal";
  room.updatedAt = Date.now();
}

function explodeHotPotato(room: ServerRoom): void {
  const state = room.gameState;
  if (!state || state.gameId !== "hot_potato" || state.phase === "exploded") {
    return;
  }

  state.phase = "exploded";
  state.victimId = state.holderId;

  for (const player of room.players) {
    if (player.id !== state.holderId) {
      addScore(room, state.roundPoints, player.id, 1);
    }
  }

  room.updatedAt = Date.now();
}

function finalizeClosestGuess(room: ServerRoom): void {
  const state = room.gameState;
  if (!state || state.gameId !== "closest_guess" || state.phase === "reveal") {
    return;
  }

  const entries = Object.entries(state.guesses);
  if (entries.length > 0) {
    let minDiff = Infinity;
    let winners: string[] = [];
    for (const [playerId, guess] of entries) {
      const diff = Math.abs(guess - state.actualAnswer);
      if (diff < minDiff) {
        minDiff = diff;
        winners = [playerId];
      } else if (diff === minDiff) {
        winners.push(playerId);
      }
    }
    state.winnerIds = winners;
    const pts = minDiff === 0 ? 3 : 2;
    for (const winnerId of winners) {
      addScore(room, state.roundPoints, winnerId, pts);
    }
  }

  state.phase = "reveal";
  room.updatedAt = Date.now();
}

function advanceSnakesTurn(room: ServerRoom): void {
  const state = room.gameState;
  if (!state || state.gameId !== "snakes_ladders") return;
  if (state.turnOrder.length === 0) return;
  state.currentTurnIndex =
    (state.currentTurnIndex + 1) % state.turnOrder.length;
}

export function tickTimedGameState(room: ServerRoom): void {
  const state = room.gameState;
  if (!state) return;

  const now = Date.now();
  if (state.gameId === "traydor" && state.phase === "peek_and_clues") {
    if (now >= state.endsAt) {
      state.phase = "voting";
      room.updatedAt = now;
    }
  } else if (state.gameId === "hot_potato" && state.phase === "ticking") {
    if (now >= state.bombExplodesAt) {
      explodeHotPotato(room);
    }
  } else if (
    state.gameId === "reverse_headbands" &&
    state.phase === "playing"
  ) {
    if (now >= state.endsAt) {
      state.phase = "reveal";
      room.updatedAt = now;
    }
  }
}

export function handleGameAction(
  room: ServerRoom,
  playerId: string,
  payload: GameActionPayload
): { ok: true } | { ok: false; error: string; status: number } {
  tickTimedGameState(room);
  const state = room.gameState;
  if (!state) {
    return { ok: false, error: "No active game in this room.", status: 400 };
  }

  const isHost = room.hostId === playerId;
  const now = Date.now();

  switch (payload.type) {
    case "traydor_start_voting": {
      if (state.gameId !== "traydor") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can start voting early.", status: 403 };
      }
      if (state.phase === "peek_and_clues") {
        state.phase = "voting";
        room.updatedAt = now;
      }
      return { ok: true };
    }

    case "traydor_vote": {
      if (state.gameId !== "traydor" || state.phase !== "voting") {
        return { ok: false, error: "Voting is not active.", status: 400 };
      }
      const targetExists = room.players.some((p) => p.id === payload.targetId);
      if (!targetExists || payload.targetId === playerId) {
        return { ok: false, error: "Pick another player to vote.", status: 400 };
      }
      state.votes[playerId] = payload.targetId;
      room.updatedAt = now;
      if (Object.keys(state.votes).length >= room.players.length) {
        finalizeTraydorReveal(room);
      }
      return { ok: true };
    }

    case "traydor_reveal": {
      if (state.gameId !== "traydor") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can reveal votes.", status: 403 };
      }
      finalizeTraydorReveal(room);
      return { ok: true };
    }

    case "laglagan_vote": {
      if (state.gameId !== "laglagan" || state.phase !== "voting") {
        return { ok: false, error: "Voting is not open.", status: 400 };
      }
      const targetExists = room.players.some((p) => p.id === payload.targetId);
      if (!targetExists) {
        return { ok: false, error: "Selected player not found.", status: 400 };
      }
      state.votes[playerId] = payload.targetId;
      room.updatedAt = now;
      if (Object.keys(state.votes).length >= room.players.length) {
        finalizeLaglaganReveal(room);
      }
      return { ok: true };
    }

    case "laglagan_reveal": {
      if (state.gameId !== "laglagan") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can reveal results.", status: 403 };
      }
      finalizeLaglaganReveal(room);
      return { ok: true };
    }

    case "buzzer_buzz": {
      if (state.gameId !== "buzzer_trivia") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (isHost && room.players.length > 1) {
        return {
          ok: false,
          error: "Host is the Quizmaster and cannot buzz.",
          status: 403,
        };
      }
      if (state.phase !== "open") {
        return { ok: false, error: "Someone already buzzed!", status: 409 };
      }
      if (state.lockedOutPlayerIds.includes(playerId)) {
        return {
          ok: false,
          error: "You are locked out for this question.",
          status: 403,
        };
      }
      state.phase = "buzzed";
      state.buzzedPlayerId = playerId;
      room.updatedAt = now;
      return { ok: true };
    }

    case "buzzer_judge": {
      if (state.gameId !== "buzzer_trivia" || state.phase !== "buzzed") {
        return { ok: false, error: "No active buzzer to judge.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can judge answers.", status: 403 };
      }
      const buzzedId = state.buzzedPlayerId;
      if (!buzzedId) {
        return { ok: false, error: "No buzzed player found.", status: 400 };
      }

      if (payload.correct) {
        addScore(room, state.roundPoints, buzzedId, 2);
        state.winnerId = buzzedId;
        state.phase = "reveal";
      } else {
        if (!state.lockedOutPlayerIds.includes(buzzedId)) {
          state.lockedOutPlayerIds.push(buzzedId);
        }
        state.buzzedPlayerId = null;

        const eligiblePool =
          room.players.length > 1
            ? room.players.filter((p) => p.id !== room.hostId)
            : room.players;
        const someoneRemaining = eligiblePool.some(
          (p) => !state.lockedOutPlayerIds.includes(p.id)
        );
        state.phase = someoneRemaining ? "open" : "reveal";
      }
      room.updatedAt = now;
      return { ok: true };
    }

    case "buzzer_reveal": {
      if (state.gameId !== "buzzer_trivia") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can reveal the answer.", status: 403 };
      }
      state.phase = "reveal";
      state.buzzedPlayerId = null;
      room.updatedAt = now;
      return { ok: true };
    }

    case "hot_potato_pass": {
      if (state.gameId !== "hot_potato") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (state.phase !== "ticking") {
        return { ok: false, error: "The bomb already exploded!", status: 400 };
      }
      if (state.holderId !== playerId) {
        return { ok: false, error: "You are not holding the bomb.", status: 403 };
      }
      if (now >= state.bombExplodesAt) {
        explodeHotPotato(room);
        return { ok: true };
      }

      const others = room.players.filter((p) => p.id !== playerId);
      const nextHolder =
        others.length > 0 ? others[randomInt(others.length)] : room.players[0];
      state.lastPassedFromId = playerId;
      state.holderId = nextHolder.id;
      state.passCount += 1;
      room.updatedAt = now;
      return { ok: true };
    }

    case "two_truths_open_voting": {
      if (state.gameId !== "two_truths" || state.phase !== "speaking") {
        return { ok: false, error: "Cannot open voting right now.", status: 400 };
      }
      if (!isHost && playerId !== state.spotlightPlayerId) {
        return {
          ok: false,
          error: "Only the Spotlight player or Host can open voting.",
          status: 403,
        };
      }
      state.phase = "voting";
      room.updatedAt = now;
      return { ok: true };
    }

    case "two_truths_vote": {
      if (state.gameId !== "two_truths" || state.phase !== "voting") {
        return { ok: false, error: "Voting is not active.", status: 400 };
      }
      if (playerId === state.spotlightPlayerId && room.players.length > 1) {
        return {
          ok: false,
          error: "The spotlight player cannot vote on their own statements.",
          status: 403,
        };
      }
      if (![1, 2, 3].includes(payload.statement)) {
        return { ok: false, error: "Pick Statement 1, 2, or 3.", status: 400 };
      }
      state.votes[playerId] = payload.statement;
      room.updatedAt = now;

      const expectedVoters =
        room.players.length > 1 ? room.players.length - 1 : 1;
      if (Object.keys(state.votes).length >= expectedVoters) {
        state.phase = "choosing_lie";
      }
      return { ok: true };
    }

    case "two_truths_lock_votes": {
      if (state.gameId !== "two_truths" || state.phase !== "voting") {
        return { ok: false, error: "Voting is not active.", status: 400 };
      }
      if (!isHost && playerId !== state.spotlightPlayerId) {
        return {
          ok: false,
          error: "Only the Spotlight player or Host can close voting.",
          status: 403,
        };
      }
      state.phase = "choosing_lie";
      room.updatedAt = now;
      return { ok: true };
    }

    case "two_truths_reveal": {
      if (
        state.gameId !== "two_truths" ||
        (state.phase !== "choosing_lie" && state.phase !== "voting")
      ) {
        return { ok: false, error: "Cannot reveal lie right now.", status: 400 };
      }
      if (!isHost && playerId !== state.spotlightPlayerId) {
        return {
          ok: false,
          error: "Only the Spotlight player or Host can reveal the lie.",
          status: 403,
        };
      }
      if (![1, 2, 3].includes(payload.lieStatement)) {
        return { ok: false, error: "Invalid statement number.", status: 400 };
      }
      state.lieStatement = payload.lieStatement;

      let correctCount = 0;
      let fooledCount = 0;
      for (const [voterId, choice] of Object.entries(state.votes)) {
        if (choice === payload.lieStatement) {
          correctCount += 1;
          addScore(room, state.roundPoints, voterId, 2);
        } else {
          fooledCount += 1;
        }
      }

      if (
        Object.keys(state.votes).length > 0 &&
        fooledCount >= correctCount
      ) {
        addScore(room, state.roundPoints, state.spotlightPlayerId, 2);
      }

      state.phase = "reveal";
      room.updatedAt = now;
      return { ok: true };
    }

    case "closest_submit": {
      if (state.gameId !== "closest_guess" || state.phase !== "guessing") {
        return { ok: false, error: "Guessing is not open.", status: 400 };
      }
      if (typeof payload.guess !== "number" || !Number.isFinite(payload.guess)) {
        return { ok: false, error: "Please enter a valid number.", status: 400 };
      }
      state.guesses[playerId] = payload.guess;
      room.updatedAt = now;
      if (Object.keys(state.guesses).length >= room.players.length) {
        finalizeClosestGuess(room);
      }
      return { ok: true };
    }

    case "closest_reveal": {
      if (state.gameId !== "closest_guess") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can reveal guesses.", status: 403 };
      }
      finalizeClosestGuess(room);
      return { ok: true };
    }

    case "headbands_mark": {
      if (state.gameId !== "reverse_headbands" || state.phase !== "playing") {
        return { ok: false, error: "Headbands round is not active.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can mark Got It or Skip.", status: 403 };
      }

      if (payload.result === "got_it") {
        state.guessedWords.push(state.secretWord);
        state.roundScore += 2;
        addScore(room, state.roundPoints, state.guesserId, 2);
      } else {
        state.skippedWords.push(state.secretWord);
      }

      const wIdx = pickUnusedIndex(
        room,
        "reverse_headbands",
        HEADBANDS_WORDS.length
      );
      const nextWord = HEADBANDS_WORDS[wIdx] ?? HEADBANDS_WORDS[0];
      state.secretWord = nextWord.word;
      state.category = nextWord.category;
      room.updatedAt = now;
      return { ok: true };
    }

    case "headbands_finish": {
      if (state.gameId !== "reverse_headbands") {
        return { ok: false, error: "Invalid game for this action.", status: 400 };
      }
      if (!isHost) {
        return { ok: false, error: "Only the Host can end the turn.", status: 403 };
      }
      state.phase = "reveal";
      room.updatedAt = now;
      return { ok: true };
    }

    case "snakes_roll": {
      if (state.gameId !== "snakes_ladders" || state.phase !== "rolling") {
        return { ok: false, error: "Cannot roll right now.", status: 400 };
      }
      const activePlayerId = state.turnOrder[state.currentTurnIndex];
      if (activePlayerId !== playerId) {
        return { ok: false, error: "Wait for your turn!", status: 403 };
      }

      const roller = room.players.find((p) => p.id === playerId);
      const rollerName = roller?.nickname ?? "Player";
      const dice = randomInt(6) + 1;
      const from = state.positions[playerId] ?? 1;
      const landed = Math.min(30, from + dice);

      if (landed >= 30) {
        state.positions[playerId] = 30;
        state.winnerId = playerId;
        state.phase = "finished";
        addScore(room, state.roundPoints, playerId, 5);
        state.lastRoll = {
          playerId,
          dice,
          from,
          to: 30,
          event: `${rollerName} rolled a ${dice} and reached Tile 30! WINNER!`,
          eventType: "win",
        };
        room.updatedAt = now;
        return { ok: true };
      }

      const ladderDest = SNAKES_LADDERS_LADDERS[landed];
      if (ladderDest !== undefined) {
        state.positions[playerId] = ladderDest;
        state.lastRoll = {
          playerId,
          dice,
          from,
          to: ladderDest,
          event: `${rollerName} rolled ${dice} -> Tile ${landed} Ladder! Climbed to Tile ${ladderDest}!`,
          eventType: "ladder",
        };
        advanceSnakesTurn(room);
        room.updatedAt = now;
        return { ok: true };
      }

      const snakeDest = SNAKES_LADDERS_SNAKES[landed];
      if (snakeDest !== undefined) {
        state.positions[playerId] = snakeDest;
        state.lastRoll = {
          playerId,
          dice,
          from,
          to: snakeDest,
          event: `${rollerName} rolled ${dice} -> Tile ${landed} Snake! Slid down to Tile ${snakeDest}!`,
          eventType: "snake",
        };
        advanceSnakesTurn(room);
        room.updatedAt = now;
        return { ok: true };
      }

      const trapMode = SNAKES_LADDERS_TRAPS[landed];
      if (trapMode !== undefined) {
        const hasTargets = state.turnOrder.some((id) => id !== playerId);
        const effectiveMode =
          trapMode === "sabotage" && hasTargets ? "sabotage" : "dare";
        const dareText =
          BARDAGULAN_DARES[randomInt(BARDAGULAN_DARES.length)] ??
          BARDAGULAN_DARES[0];

        state.positions[playerId] = landed;
        state.phase = "trap_choice";
        state.pendingTrap = {
          playerId,
          tile: landed,
          mode: effectiveMode,
          dareText,
        };
        state.lastRoll = {
          playerId,
          dice,
          from,
          to: landed,
          event: `${rollerName} rolled ${dice} and hit a Bardagulan Trap on Tile ${landed}!`,
          eventType: "trap",
        };
        room.updatedAt = now;
        return { ok: true };
      }

      state.positions[playerId] = landed;
      state.lastRoll = {
        playerId,
        dice,
        from,
        to: landed,
        event: `${rollerName} rolled ${dice} and moved to Tile ${landed}.`,
        eventType: "normal",
      };
      advanceSnakesTurn(room);
      room.updatedAt = now;
      return { ok: true };
    }

    case "snakes_resolve_trap": {
      if (
        state.gameId !== "snakes_ladders" ||
        state.phase !== "trap_choice" ||
        !state.pendingTrap
      ) {
        return { ok: false, error: "No pending trap to resolve.", status: 400 };
      }
      if (state.pendingTrap.playerId !== playerId && !isHost) {
        return {
          ok: false,
          error: "Only the trapped player can resolve this trap.",
          status: 403,
        };
      }

      const trap = state.pendingTrap;
      const actorName =
        room.players.find((p) => p.id === trap.playerId)?.nickname ?? "Player";

      if (trap.mode === "sabotage" && payload.targetPlayerId) {
        const targetId = payload.targetPlayerId;
        if (targetId === trap.playerId || state.positions[targetId] === undefined) {
          return {
            ok: false,
            error: "Pick another player to push back.",
            status: 400,
          };
        }
        const prevPos = state.positions[targetId];
        const newPos = Math.max(1, prevPos - 2);
        state.positions[targetId] = newPos;
        const targetName =
          room.players.find((p) => p.id === targetId)?.nickname ?? "Player";
        state.lastRoll = {
          playerId: trap.playerId,
          dice: state.lastRoll?.dice ?? 0,
          from: state.lastRoll?.from ?? trap.tile,
          to: trap.tile,
          event: `BARDAGULAN! ${actorName} pushed ${targetName} back 2 spaces (${prevPos} -> ${newPos})!`,
          eventType: "trap",
        };
      } else {
        state.lastRoll = {
          playerId: trap.playerId,
          dice: state.lastRoll?.dice ?? 0,
          from: state.lastRoll?.from ?? trap.tile,
          to: trap.tile,
          event: `${actorName} survived the Bardagulan Dare on Tile ${trap.tile}!`,
          eventType: "trap",
        };
      }

      state.pendingTrap = null;
      state.phase = "rolling";
      advanceSnakesTurn(room);
      room.updatedAt = now;
      return { ok: true };
    }
  }
}
