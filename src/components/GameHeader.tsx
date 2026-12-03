"use client";

import { useState } from "react";
import { GAMES_CATALOG } from "@/data/gameContent";
import type { ClientRoom, MiniGameId } from "@/types/game";

interface GameHeaderProps {
  room: ClientRoom;
  playerId: string;
  gameId: MiniGameId;
  round: number;
  onOpenLeaderboard: () => void;
  onBackToLobby: () => Promise<void>;
  isSubmitting: boolean;
}

export function GameHeader({
  room,
  playerId,
  gameId,
  round,
  onOpenLeaderboard,
  onBackToLobby,
  isSubmitting,
}: GameHeaderProps) {
  const [showRules, setShowRules] = useState(false);
  const meta = GAMES_CATALOG.find((g) => g.id === gameId) ?? GAMES_CATALOG[0];
  const me = room.players.find((p) => p.id === playerId);
  const isHost = room.hostId === playerId;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="text-2xl leading-none">{meta.emoji}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-sm font-black text-white">
                  {meta.title}
                </h1>
                <span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  R{round}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Room <span className="font-mono font-bold text-slate-200">{room.code}</span>
                {me ? ` • ${me.score} pts` : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label="How to play"
              onClick={() => setShowRules(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-xs font-black text-slate-200 hover:bg-slate-800"
            >
              ?
            </button>
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="flex h-9 items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-400/10 px-2.5 text-xs font-bold text-amber-300"
            >
              <span>🏆</span>
              <span>{me?.score ?? 0}</span>
            </button>
            {isHost && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void onBackToLobby()}
                className="flex h-9 items-center rounded-xl border border-slate-700 bg-slate-800 px-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-50"
              >
                Lobby
              </button>
            )}
          </div>
        </div>
      </header>

      {showRules && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Game rules"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-black text-white">
                {meta.emoji} {meta.title}
              </h2>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200"
              >
                Got it
              </button>
            </div>
            <p className="mb-3 text-sm text-slate-300">{meta.description}</p>
            <ol className="space-y-2">
              {meta.howToPlay.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-200"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[11px] font-black text-slate-950">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
