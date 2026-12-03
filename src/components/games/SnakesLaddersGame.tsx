"use client";

import {
  SNAKES_LADDERS_LADDERS,
  SNAKES_LADDERS_SNAKES,
  SNAKES_LADDERS_TRAPS,
} from "@/data/gameContent";
import { RoundFooterControls } from "@/components/RoundFooterControls";
import type {
  GameActionPayload,
  Player,
  SnakesLaddersState,
} from "@/types/game";

interface SnakesLaddersGameProps {
  state: SnakesLaddersState;
  players: Player[];
  playerId: string;
  isHost: boolean;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

// 5x6 zigzag board from bottom-left (1) to top-left (30)
const BOARD_ROWS: number[][] = [
  [30, 29, 28, 27, 26],
  [21, 22, 23, 24, 25],
  [20, 19, 18, 17, 16],
  [11, 12, 13, 14, 15],
  [10, 9, 8, 7, 6],
  [1, 2, 3, 4, 5],
];

export function SnakesLaddersGame({
  state,
  players,
  playerId,
  isHost,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: SnakesLaddersGameProps) {
  const activePlayerId = state.turnOrder[state.currentTurnIndex] ?? "";
  const isMyTurn = activePlayerId === playerId;
  const playerName = (id: string | null) =>
    id ? players.find((p) => p.id === id)?.nickname ?? "Player" : "Player";

  const playersAtTile = (tile: number) =>
    players.filter((p) => (state.positions[p.id] ?? 1) === tile);

  const trapActor = state.pendingTrap?.playerId === playerId;

  return (
    <div className="space-y-3 px-4 pb-32 pt-3">
      {/* Turn / Last Roll Banner */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {state.phase === "finished"
              ? "Race Complete"
              : state.phase === "trap_choice"
                ? "Bardagulan Trap!"
                : "Current Turn"}
          </span>
          <span className="text-sm font-black text-lime-300">
            {state.phase === "finished"
              ? `🏆 ${playerName(state.winnerId)}`
              : state.phase === "trap_choice"
                ? `⚡ ${playerName(state.pendingTrap?.playerId ?? null)}`
                : `${playerName(activePlayerId)}${isMyTurn ? " (YOU)" : ""}`}
          </span>
        </div>
        {state.lastRoll && (
          <p className="mt-1 text-xs font-medium text-slate-200">
            🎲 {state.lastRoll.event}
          </p>
        )}
      </div>

      {/* Compact 1-to-30 Board */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-2.5">
        <div className="grid grid-cols-5 gap-1.5">
          {BOARD_ROWS.flat().map((tile) => {
            const ladderTo = SNAKES_LADDERS_LADDERS[tile];
            const snakeTo = SNAKES_LADDERS_SNAKES[tile];
            const trapType = SNAKES_LADDERS_TRAPS[tile];
            const occupants = playersAtTile(tile);

            let tileStyle = "border-slate-800 bg-slate-950/70";
            let badgeText = "";
            if (tile === 30) {
              tileStyle = "border-amber-400/70 bg-amber-400/20";
              badgeText = "🏁";
            } else if (ladderTo) {
              tileStyle = "border-emerald-500/40 bg-emerald-500/15";
              badgeText = `🪜${ladderTo}`;
            } else if (snakeTo) {
              tileStyle = "border-rose-500/40 bg-rose-500/15";
              badgeText = `🐍${snakeTo}`;
            } else if (trapType) {
              tileStyle = "border-amber-500/40 bg-amber-500/15";
              badgeText = "⚡";
            }

            return (
              <div
                key={tile}
                className={`relative flex min-h-[52px] flex-col justify-between rounded-xl border p-1 ${tileStyle}`}
              >
                <div className="flex items-start justify-between text-[10px] leading-none">
                  <span className="font-mono font-bold text-slate-400">
                    {tile}
                  </span>
                  {badgeText && (
                    <span className="font-bold text-slate-200">{badgeText}</span>
                  )}
                </div>

                {occupants.length > 0 && (
                  <div className="flex flex-wrap gap-0.5">
                    {occupants.map((p) => (
                      <span
                        key={p.id}
                        title={p.nickname}
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-black text-slate-950 ${
                          p.id === playerId ? "ring-2 ring-white" : ""
                        }`}
                        style={{ backgroundColor: p.avatarColor }}
                      >
                        {p.nickname.slice(0, 1).toUpperCase()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Player Positions Strip */}
      <div className="flex flex-wrap gap-1.5">
        {players.map((p) => (
          <span
            key={p.id}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
              p.id === activePlayerId && state.phase === "rolling"
                ? "border-lime-400 bg-lime-400/15 text-lime-200"
                : "border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: p.avatarColor }}
            />
            <span>{p.nickname}</span>
            <span className="font-mono text-amber-300">
              #{state.positions[p.id] ?? 1}
            </span>
          </span>
        ))}
      </div>

      {/* Trap Choice Card */}
      {state.phase === "trap_choice" && state.pendingTrap && (
        <div className="rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-amber-500/20 to-slate-900 p-4">
          <p className="text-xs font-black uppercase tracking-wider text-amber-300">
            ⚡ Bardagulan Trap on Tile {state.pendingTrap.tile}!
          </p>
          {state.pendingTrap.mode === "sabotage" ? (
            <>
              <p className="mt-1 text-sm font-bold text-white">
                {trapActor || isHost
                  ? "Pick a rival player to push back 2 spaces!"
                  : `${playerName(state.pendingTrap.playerId)} is choosing who to push back 2 spaces...`}
              </p>
              {(trapActor || isHost) && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {players
                    .filter((p) => p.id !== state.pendingTrap?.playerId)
                    .map((target) => (
                      <button
                        key={target.id}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() =>
                          void onAction(
                            {
                              type: "snakes_resolve_trap",
                              targetPlayerId: target.id,
                            },
                            "buzz"
                          )
                        }
                        className="rounded-xl border border-rose-400/50 bg-rose-500/20 px-3 py-2.5 text-xs font-black text-white transition active:scale-95"
                      >
                        Push {target.nickname} (-2)
                      </button>
                    ))}
                </div>
              )}
            </>
          ) : (
            <>
              <p className="mt-1.5 text-sm font-extrabold text-white">
                LIVE DARE: {state.pendingTrap.dareText}
              </p>
              {(trapActor || isHost) && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    void onAction({ type: "snakes_resolve_trap" }, "success")
                  }
                  className="mt-3 w-full rounded-2xl bg-amber-400 py-3 text-sm font-black text-slate-950 transition active:scale-95"
                >
                  Dare Completed! Continue
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Finished Banner */}
      {state.phase === "finished" && (
        <div className="rounded-3xl border border-amber-400 bg-gradient-to-br from-amber-500/25 to-slate-900 p-5 text-center">
          <span className="text-4xl">🏆</span>
          <h2 className="mt-2 text-2xl font-black text-white">
            {playerName(state.winnerId)} Wins the Race!
          </h2>
          <p className="mt-1 text-xs font-bold text-amber-300">
            +5 leaderboard points awarded!
          </p>
        </div>
      )}

      {/* Bottom Action */}
      {state.phase === "finished" ? (
        <RoundFooterControls
          isHost={isHost}
          isSubmitting={isSubmitting}
          nextLabel="Play Race Again"
          onNextRound={onNextRound}
          onBackToLobby={onBackToLobby}
        />
      ) : (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto max-w-md">
            <button
              type="button"
              disabled={
                state.phase !== "rolling" || !isMyTurn || isSubmitting
              }
              onClick={() => void onAction({ type: "snakes_roll" }, "buzz")}
              className={`flex min-h-[58px] w-full items-center justify-center rounded-2xl text-lg font-black transition active:scale-95 ${
                state.phase === "rolling" && isMyTurn
                  ? "bg-gradient-to-r from-lime-400 to-emerald-500 text-slate-950 shadow-lg shadow-lime-500/20"
                  : "cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-400"
              }`}
            >
              {state.phase === "trap_choice"
                ? "Resolving Bardagulan Trap..."
                : isMyTurn
                  ? isSubmitting
                    ? "Rolling..."
                    : "🎲 ROLL DICE!"
                  : `Waiting for ${playerName(activePlayerId)}...`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
