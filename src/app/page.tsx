"use client";

import { useState } from "react";
import { GameHeader } from "@/components/GameHeader";
import { HomeScreen } from "@/components/HomeScreen";
import { LeaderboardModal } from "@/components/LeaderboardModal";
import { LobbyScreen } from "@/components/LobbyScreen";
import { BuzzerTriviaGame } from "@/components/games/BuzzerTriviaGame";
import { ClosestGuessGame } from "@/components/games/ClosestGuessGame";
import { HotPotatoGame } from "@/components/games/HotPotatoGame";
import { LaglaganGame } from "@/components/games/LaglaganGame";
import { ReverseHeadbandsGame } from "@/components/games/ReverseHeadbandsGame";
import { SnakesLaddersGame } from "@/components/games/SnakesLaddersGame";
import { TraydorGame } from "@/components/games/TraydorGame";
import { TwoTruthsGame } from "@/components/games/TwoTruthsGame";
import { useRoomSession } from "@/hooks/useRoomSession";

export default function HomePage() {
  const {
    playerId,
    nickname,
    room,
    serverOffsetMs,
    isRecovering,
    isSubmitting,
    error,
    clearError,
    createRoom,
    joinRoom,
    leaveRoom,
    selectGame,
    startGame,
    nextRound,
    backToLobby,
    kickPlayer,
    resetScores,
    sendGameAction,
  } = useRoomSession();

  const [showLeaderboard, setShowLeaderboard] = useState(false);

  if (isRecovering) {
    return (
      <main className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-6 text-center">
        <div className="text-4xl">🎉</div>
        <p className="mt-3 text-base font-black text-white">
          Barkada Party Box
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Reconnecting your seat...
        </p>
      </main>
    );
  }

  if (!room) {
    return (
      <main className="mx-auto min-h-[100dvh] w-full max-w-md">
        <HomeScreen
          defaultNickname={nickname}
          isSubmitting={isSubmitting}
          error={error}
          onClearError={clearError}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
        />
      </main>
    );
  }

  const isHost = room.hostId === playerId;
  const gs = room.gameState;

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-md bg-slate-950">
      {room.status === "lobby" || !gs ? (
        <LobbyScreen
          room={room}
          playerId={playerId}
          isSubmitting={isSubmitting}
          error={error}
          onSelectGame={selectGame}
          onStartGame={startGame}
          onLeaveRoom={leaveRoom}
          onKickPlayer={kickPlayer}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
        />
      ) : (
        <div className="min-h-[100dvh]">
          <GameHeader
            room={room}
            playerId={playerId}
            gameId={gs.gameId}
            round={gs.round}
            onOpenLeaderboard={() => setShowLeaderboard(true)}
            onBackToLobby={backToLobby}
            isSubmitting={isSubmitting}
          />

          {error && (
            <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
              <span>{error}</span>
              <button
                type="button"
                onClick={clearError}
                className="font-black text-rose-100"
              >
                ×
              </button>
            </div>
          )}

          {gs.gameId === "traydor" && (
            <TraydorGame
              state={gs}
              players={room.players}
              playerId={playerId}
              isHost={isHost}
              serverOffsetMs={serverOffsetMs}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}

          {gs.gameId === "laglagan" && (
            <LaglaganGame
              state={gs}
              players={room.players}
              isHost={isHost}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}

          {gs.gameId === "buzzer_trivia" && (
            <BuzzerTriviaGame
              state={gs}
              players={room.players}
              playerId={playerId}
              isHost={isHost}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}

          {gs.gameId === "hot_potato" && (
            <HotPotatoGame
              state={gs}
              players={room.players}
              playerId={playerId}
              isHost={isHost}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}

          {gs.gameId === "two_truths" && (
            <TwoTruthsGame
              state={gs}
              players={room.players}
              playerId={playerId}
              isHost={isHost}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}

          {gs.gameId === "closest_guess" && (
            <ClosestGuessGame
              state={gs}
              players={room.players}
              isHost={isHost}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}

          {gs.gameId === "reverse_headbands" && (
            <ReverseHeadbandsGame
              state={gs}
              players={room.players}
              playerId={playerId}
              isHost={isHost}
              serverOffsetMs={serverOffsetMs}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}

          {gs.gameId === "snakes_ladders" && (
            <SnakesLaddersGame
              state={gs}
              players={room.players}
              playerId={playerId}
              isHost={isHost}
              isSubmitting={isSubmitting}
              onAction={sendGameAction}
              onNextRound={nextRound}
              onBackToLobby={backToLobby}
            />
          )}
        </div>
      )}

      <LeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        players={room.players}
        hostId={room.hostId}
        myPlayerId={playerId}
        onResetScores={resetScores}
        isSubmitting={isSubmitting}
      />
    </main>
  );
}
