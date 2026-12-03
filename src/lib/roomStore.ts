import { randomUUID } from "node:crypto";
import { AVATAR_COLORS } from "@/data/gameContent";
import { tickTimedGameState } from "@/lib/gameEngine";
import type {
  ClientGameState,
  ClientRoom,
  MiniGameId,
  Player,
  ServerGameState,
  ServerRoom,
} from "@/types/game";

const ROOM_TTL_MS = 3 * 60 * 60 * 1000; // 3 hours
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

declare global {
  var __barkadaPartyRooms: Map<string, ServerRoom> | undefined;
}

function getRoomMap(): Map<string, ServerRoom> {
  if (!globalThis.__barkadaPartyRooms) {
    globalThis.__barkadaPartyRooms = new Map<string, ServerRoom>();
  }
  return globalThis.__barkadaPartyRooms;
}

export function pruneStaleRooms(): void {
  const rooms = getRoomMap();
  const cutoff = Date.now() - ROOM_TTL_MS;
  for (const [code, room] of rooms.entries()) {
    if (room.updatedAt < cutoff) {
      rooms.delete(code);
    }
  }
}

export function normalizeRoomCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
}

export function sanitizeNickname(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").slice(0, 18);
}

export function generateRoomCode(): string {
  const rooms = getRoomMap();
  for (let attempt = 0; attempt < 50; attempt += 1) {
    let code = "";
    for (let i = 0; i < 4; i += 1) {
      code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return randomUUID().slice(0, 4).toUpperCase();
}

export function createEmptyUsedContent(): Record<MiniGameId, number[]> {
  return {
    traydor: [],
    laglagan: [],
    buzzer_trivia: [],
    hot_potato: [],
    two_truths: [],
    closest_guess: [],
    reverse_headbands: [],
    snakes_ladders: [],
  };
}

export function getRoom(code: string): ServerRoom | undefined {
  pruneStaleRooms();
  return getRoomMap().get(normalizeRoomCode(code));
}

export function createRoom(
  nickname: string,
  preferredPlayerId?: string
): { room: ServerRoom; playerId: string } {
  pruneStaleRooms();
  const code = generateRoomCode();
  const now = Date.now();
  const playerId =
    preferredPlayerId && preferredPlayerId.trim().length >= 6
      ? preferredPlayerId.trim().slice(0, 64)
      : randomUUID();

  const host: Player = {
    id: playerId,
    nickname,
    score: 0,
    joinedAt: now,
    lastSeenAt: now,
    avatarColor: AVATAR_COLORS[0],
  };

  const room: ServerRoom = {
    code,
    hostId: playerId,
    status: "lobby",
    selectedGame: "traydor",
    players: [host],
    gameState: null,
    usedContentKeys: createEmptyUsedContent(),
    lastImpostorId: null,
    lastSpotlightIndex: -1,
    lastGuesserIndex: -1,
    createdAt: now,
    updatedAt: now,
  };

  getRoomMap().set(code, room);
  return { room, playerId };
}

export function joinOrRecoverPlayer(
  room: ServerRoom,
  nickname: string,
  preferredPlayerId?: string
): { playerId: string; recovered: boolean } {
  const now = Date.now();
  const cleanId =
    preferredPlayerId && preferredPlayerId.trim().length >= 6
      ? preferredPlayerId.trim().slice(0, 64)
      : undefined;

  if (cleanId) {
    const existing = room.players.find((p) => p.id === cleanId);
    if (existing) {
      if (nickname && existing.nickname !== nickname) {
        existing.nickname = nickname;
      }
      existing.lastSeenAt = now;
      room.updatedAt = now;
      return { playerId: existing.id, recovered: true };
    }
  }

  const playerId = cleanId ?? randomUUID();
  const colorIndex = room.players.length % AVATAR_COLORS.length;
  const newPlayer: Player = {
    id: playerId,
    nickname,
    score: 0,
    joinedAt: now,
    lastSeenAt: now,
    avatarColor: AVATAR_COLORS[colorIndex],
  };

  room.players.push(newPlayer);

  // If Snakes & Ladders is active, place late joiner on tile 1 cleanly
  if (room.gameState?.gameId === "snakes_ladders") {
    room.gameState.positions[playerId] = 1;
    if (!room.gameState.turnOrder.includes(playerId)) {
      room.gameState.turnOrder.push(playerId);
    }
  }

  room.updatedAt = now;
  return { playerId, recovered: false };
}

export function touchPlayer(room: ServerRoom, playerId: string): boolean {
  const player = room.players.find((p) => p.id === playerId);
  if (!player) return false;
  player.lastSeenAt = Date.now();
  return true;
}

export function removePlayerFromRoom(
  room: ServerRoom,
  targetPlayerId: string
): void {
  room.players = room.players.filter((p) => p.id !== targetPlayerId);
  if (room.players.length === 0) {
    getRoomMap().delete(room.code);
    return;
  }
  if (room.hostId === targetPlayerId) {
    room.hostId = room.players[0].id;
  }
  if (room.gameState?.gameId === "snakes_ladders") {
    delete room.gameState.positions[targetPlayerId];
    room.gameState.turnOrder = room.gameState.turnOrder.filter(
      (id) => id !== targetPlayerId
    );
    if (room.gameState.turnOrder.length > 0) {
      room.gameState.currentTurnIndex =
        room.gameState.currentTurnIndex % room.gameState.turnOrder.length;
    }
  }
  room.updatedAt = Date.now();
}

function projectGameState(
  state: ServerGameState,
  viewerId: string,
  hostId: string
): ClientGameState {
  switch (state.gameId) {
    case "traydor": {
      const isRevealed = state.phase === "reveal";
      const isImpostor = state.impostorId === viewerId;
      return {
        gameId: "traydor",
        round: state.round,
        phase: state.phase,
        category: state.category,
        twist: state.twist,
        endsAt: state.endsAt,
        myRole: isImpostor ? "impostor" : "civilian",
        mySecretWord: isImpostor ? null : state.secretWord,
        votedPlayerIds: Object.keys(state.votes),
        myVote: state.votes[viewerId] ?? null,
        impostorId: isRevealed ? state.impostorId : null,
        secretWord: isRevealed ? state.secretWord : null,
        votes: isRevealed ? state.votes : null,
        roundPoints: state.roundPoints,
        caughtImpostor: isRevealed ? state.caughtImpostor : null,
      };
    }

    case "laglagan": {
      const isRevealed = state.phase === "reveal";
      return {
        gameId: "laglagan",
        round: state.round,
        phase: state.phase,
        prompt: state.prompt,
        votedPlayerIds: Object.keys(state.votes),
        myVote: state.votes[viewerId] ?? null,
        votes: isRevealed ? state.votes : null,
        roundPoints: state.roundPoints,
      };
    }

    case "buzzer_trivia": {
      const canSeeAnswer =
        state.phase === "reveal" || viewerId === hostId;
      return {
        gameId: "buzzer_trivia",
        round: state.round,
        phase: state.phase,
        category: state.category,
        question: state.question,
        answer: canSeeAnswer ? state.answer : null,
        buzzedPlayerId: state.buzzedPlayerId,
        lockedOutPlayerIds: state.lockedOutPlayerIds,
        winnerId: state.winnerId,
        roundPoints: state.roundPoints,
      };
    }

    case "hot_potato": {
      return {
        gameId: "hot_potato",
        round: state.round,
        phase: state.phase,
        category: state.category,
        holderId: state.holderId,
        lastPassedFromId: state.lastPassedFromId,
        passCount: state.passCount,
        victimId: state.victimId,
        roundPoints: state.roundPoints,
      };
    }

    case "two_truths": {
      const isRevealed = state.phase === "reveal";
      return {
        gameId: "two_truths",
        round: state.round,
        phase: state.phase,
        spotlightPlayerId: state.spotlightPlayerId,
        votedPlayerIds: Object.keys(state.votes),
        myVote: state.votes[viewerId] ?? null,
        votes: isRevealed ? state.votes : null,
        lieStatement: isRevealed ? state.lieStatement : null,
        roundPoints: state.roundPoints,
      };
    }

    case "closest_guess": {
      const isRevealed = state.phase === "reveal";
      return {
        gameId: "closest_guess",
        round: state.round,
        phase: state.phase,
        question: state.question,
        unit: state.unit,
        submittedPlayerIds: Object.keys(state.guesses),
        myGuess: state.guesses[viewerId] ?? null,
        actualAnswer: isRevealed ? state.actualAnswer : null,
        funFact: isRevealed ? state.funFact : null,
        guesses: isRevealed ? state.guesses : null,
        winnerIds: state.winnerIds,
        roundPoints: state.roundPoints,
      };
    }

    case "reverse_headbands": {
      const hideWord =
        state.phase === "playing" && viewerId === state.guesserId;
      return {
        gameId: "reverse_headbands",
        round: state.round,
        phase: state.phase,
        guesserId: state.guesserId,
        secretWord: hideWord ? null : state.secretWord,
        category: state.category,
        endsAt: state.endsAt,
        guessedWords: state.guessedWords,
        skippedWords: state.skippedWords,
        roundScore: state.roundScore,
        roundPoints: state.roundPoints,
      };
    }

    case "snakes_ladders": {
      return state;
    }
  }
}

export function sanitizeRoomForPlayer(
  room: ServerRoom,
  viewerId: string
): ClientRoom {
  tickTimedGameState(room);
  return {
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    selectedGame: room.selectedGame,
    players: room.players.map((p) => ({ ...p })),
    gameState: room.gameState
      ? projectGameState(room.gameState, viewerId, room.hostId)
      : null,
    serverTime: Date.now(),
    updatedAt: room.updatedAt,
  };
}
