export type MiniGameId =
  | "traydor"
  | "laglagan"
  | "buzzer_trivia"
  | "hot_potato"
  | "two_truths"
  | "closest_guess"
  | "reverse_headbands"
  | "snakes_ladders";

export interface GameMeta {
  id: MiniGameId;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  minPlayersHint: string;
  description: string;
  howToPlay: string[];
  accentGradient: string;
}

export interface Player {
  id: string;
  nickname: string;
  score: number;
  joinedAt: number;
  lastSeenAt: number;
  avatarColor: string;
}

export type RoomStatus = "lobby" | "playing";

export interface TraydorServerState {
  gameId: "traydor";
  round: number;
  phase: "peek_and_clues" | "voting" | "reveal";
  secretWord: string;
  category: string;
  twist: string;
  impostorId: string;
  endsAt: number;
  votes: Record<string, string>;
  roundPoints: Record<string, number>;
  caughtImpostor: boolean;
}

export interface TraydorClientState {
  gameId: "traydor";
  round: number;
  phase: "peek_and_clues" | "voting" | "reveal";
  category: string;
  twist: string;
  endsAt: number;
  myRole: "impostor" | "civilian";
  mySecretWord: string | null;
  votedPlayerIds: string[];
  myVote: string | null;
  impostorId: string | null;
  secretWord: string | null;
  votes: Record<string, string> | null;
  roundPoints: Record<string, number>;
  caughtImpostor: boolean | null;
}

export interface LaglaganServerState {
  gameId: "laglagan";
  round: number;
  phase: "voting" | "reveal";
  prompt: string;
  votes: Record<string, string>;
  roundPoints: Record<string, number>;
}

export interface LaglaganClientState {
  gameId: "laglagan";
  round: number;
  phase: "voting" | "reveal";
  prompt: string;
  votedPlayerIds: string[];
  myVote: string | null;
  votes: Record<string, string> | null;
  roundPoints: Record<string, number>;
}

export interface BuzzerTriviaServerState {
  gameId: "buzzer_trivia";
  round: number;
  phase: "open" | "buzzed" | "reveal";
  category: string;
  question: string;
  answer: string;
  buzzedPlayerId: string | null;
  lockedOutPlayerIds: string[];
  winnerId: string | null;
  roundPoints: Record<string, number>;
}

export interface BuzzerTriviaClientState {
  gameId: "buzzer_trivia";
  round: number;
  phase: "open" | "buzzed" | "reveal";
  category: string;
  question: string;
  answer: string | null;
  buzzedPlayerId: string | null;
  lockedOutPlayerIds: string[];
  winnerId: string | null;
  roundPoints: Record<string, number>;
}

export interface HotPotatoServerState {
  gameId: "hot_potato";
  round: number;
  phase: "ticking" | "exploded";
  category: string;
  holderId: string;
  lastPassedFromId: string | null;
  passCount: number;
  bombExplodesAt: number;
  victimId: string | null;
  roundPoints: Record<string, number>;
}

export interface HotPotatoClientState {
  gameId: "hot_potato";
  round: number;
  phase: "ticking" | "exploded";
  category: string;
  holderId: string;
  lastPassedFromId: string | null;
  passCount: number;
  victimId: string | null;
  roundPoints: Record<string, number>;
}

export interface TwoTruthsServerState {
  gameId: "two_truths";
  round: number;
  phase: "speaking" | "voting" | "choosing_lie" | "reveal";
  spotlightPlayerId: string;
  votes: Record<string, 1 | 2 | 3>;
  lieStatement: 1 | 2 | 3 | null;
  roundPoints: Record<string, number>;
}

export interface TwoTruthsClientState {
  gameId: "two_truths";
  round: number;
  phase: "speaking" | "voting" | "choosing_lie" | "reveal";
  spotlightPlayerId: string;
  votedPlayerIds: string[];
  myVote: 1 | 2 | 3 | null;
  votes: Record<string, 1 | 2 | 3> | null;
  lieStatement: 1 | 2 | 3 | null;
  roundPoints: Record<string, number>;
}

export interface ClosestGuessServerState {
  gameId: "closest_guess";
  round: number;
  phase: "guessing" | "reveal";
  question: string;
  unit: string;
  actualAnswer: number;
  funFact: string;
  guesses: Record<string, number>;
  winnerIds: string[];
  roundPoints: Record<string, number>;
}

export interface ClosestGuessClientState {
  gameId: "closest_guess";
  round: number;
  phase: "guessing" | "reveal";
  question: string;
  unit: string;
  submittedPlayerIds: string[];
  myGuess: number | null;
  actualAnswer: number | null;
  funFact: string | null;
  guesses: Record<string, number> | null;
  winnerIds: string[];
  roundPoints: Record<string, number>;
}

export interface ReverseHeadbandsServerState {
  gameId: "reverse_headbands";
  round: number;
  phase: "playing" | "reveal";
  guesserId: string;
  secretWord: string;
  category: string;
  endsAt: number;
  guessedWords: string[];
  skippedWords: string[];
  roundScore: number;
  roundPoints: Record<string, number>;
}

export interface ReverseHeadbandsClientState {
  gameId: "reverse_headbands";
  round: number;
  phase: "playing" | "reveal";
  guesserId: string;
  secretWord: string | null;
  category: string;
  endsAt: number;
  guessedWords: string[];
  skippedWords: string[];
  roundScore: number;
  roundPoints: Record<string, number>;
}

export interface SnakesRollEvent {
  playerId: string;
  dice: number;
  from: number;
  to: number;
  event: string;
  eventType: "normal" | "ladder" | "snake" | "trap" | "win";
}

export interface SnakesPendingTrap {
  playerId: string;
  tile: number;
  mode: "dare" | "sabotage";
  dareText: string;
}

export interface SnakesLaddersState {
  gameId: "snakes_ladders";
  round: number;
  phase: "rolling" | "trap_choice" | "finished";
  positions: Record<string, number>;
  turnOrder: string[];
  currentTurnIndex: number;
  lastRoll: SnakesRollEvent | null;
  pendingTrap: SnakesPendingTrap | null;
  winnerId: string | null;
  roundPoints: Record<string, number>;
}

export type ServerGameState =
  | TraydorServerState
  | LaglaganServerState
  | BuzzerTriviaServerState
  | HotPotatoServerState
  | TwoTruthsServerState
  | ClosestGuessServerState
  | ReverseHeadbandsServerState
  | SnakesLaddersState;

export type ClientGameState =
  | TraydorClientState
  | LaglaganClientState
  | BuzzerTriviaClientState
  | HotPotatoClientState
  | TwoTruthsClientState
  | ClosestGuessClientState
  | ReverseHeadbandsClientState
  | SnakesLaddersState;

export interface ServerRoom {
  code: string;
  hostId: string;
  status: RoomStatus;
  selectedGame: MiniGameId;
  players: Player[];
  gameState: ServerGameState | null;
  usedContentKeys: Record<MiniGameId, number[]>;
  lastImpostorId: string | null;
  lastSpotlightIndex: number;
  lastGuesserIndex: number;
  createdAt: number;
  updatedAt: number;
}

export interface ClientRoom {
  code: string;
  hostId: string;
  status: RoomStatus;
  selectedGame: MiniGameId;
  players: Player[];
  gameState: ClientGameState | null;
  serverTime: number;
  updatedAt: number;
}

export interface RoomApiResponse {
  ok: boolean;
  room?: ClientRoom;
  playerId?: string;
  error?: string;
}

export type RoomPostAction =
  | {
      action: "create_room";
      nickname: string;
      playerId?: string;
    }
  | {
      action: "join_room";
      code: string;
      nickname: string;
      playerId?: string;
    }
  | {
      action: "leave_room";
      code: string;
      playerId: string;
    }
  | {
      action: "select_game";
      code: string;
      playerId: string;
      gameId: MiniGameId;
    }
  | {
      action: "start_game";
      code: string;
      playerId: string;
      gameId?: MiniGameId;
    }
  | {
      action: "back_to_lobby";
      code: string;
      playerId: string;
    }
  | {
      action: "next_round";
      code: string;
      playerId: string;
    }
  | {
      action: "kick_player";
      code: string;
      playerId: string;
      targetPlayerId: string;
    }
  | {
      action: "reset_scores";
      code: string;
      playerId: string;
    }
  | {
      action: "game_action";
      code: string;
      playerId: string;
      payload: GameActionPayload;
    };

export type GameActionPayload =
  | { type: "traydor_start_voting" }
  | { type: "traydor_vote"; targetId: string }
  | { type: "traydor_reveal" }
  | { type: "laglagan_vote"; targetId: string }
  | { type: "laglagan_reveal" }
  | { type: "buzzer_buzz" }
  | { type: "buzzer_judge"; correct: boolean }
  | { type: "buzzer_reveal" }
  | { type: "hot_potato_pass" }
  | { type: "two_truths_open_voting" }
  | { type: "two_truths_vote"; statement: 1 | 2 | 3 }
  | { type: "two_truths_lock_votes" }
  | { type: "two_truths_reveal"; lieStatement: 1 | 2 | 3 }
  | { type: "closest_submit"; guess: number }
  | { type: "closest_reveal" }
  | { type: "headbands_mark"; result: "got_it" | "skip" }
  | { type: "headbands_finish" }
  | { type: "snakes_roll" }
  | { type: "snakes_resolve_trap"; targetPlayerId?: string };
