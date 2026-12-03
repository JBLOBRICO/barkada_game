"use client";

import { useState } from "react";
import { GAMES_CATALOG } from "@/data/gameContent";
import type { ClientRoom, MiniGameId } from "@/types/game";
import { copyToClipboard, triggerHaptic } from "@/utils/haptics";

interface LobbyScreenProps {
  room: ClientRoom;
  playerId: string;
  isSubmitting: boolean;
  error: string | null;
  onSelectGame: (gameId: MiniGameId) => Promise<void>;
  onStartGame: (gameId?: MiniGameId) => Promise<void>;
  onLeaveRoom: () => Promise<void>;
  onKickPlayer: (targetId: string) => Promise<void>;
  onOpenLeaderboard: () => void;
}

export function LobbyScreen({
  room,
  playerId,
  isSubmitting,
  error,
  onSelectGame,
  onStartGame,
  onLeaveRoom,
  onKickPlayer,
  onOpenLeaderboard,
}: LobbyScreenProps) {
  const [copied, setCopied] = useState(false);
  const isHost = room.hostId === playerId;
  const selectedMeta =
    GAMES_CATALOG.find((g) => g.id === room.selectedGame) ?? GAMES_CATALOG[0];

  const handleCopy = async () => {
    const ok = await copyToClipboard(room.code);
    if (ok) {
      triggerHaptic("tap");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col justify-between px-4 pb-28 pt-4">
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => void onLeaveRoom()}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white"
          >
            ← Leave
          </button>
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
            Barkada Lobby
          </span>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-300"
          >
            🏆 Standings
          </button>
        </div>

        {/* Room Code Card */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-4 shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Room Code
              </p>
              <p className="font-mono text-3xl font-black tracking-[0.28em] text-white">
                {room.code}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="rounded-2xl bg-slate-800 px-4 py-3 text-xs font-bold text-amber-300 transition hover:bg-slate-700 active:scale-95"
            >
              {copied ? "✓ Copied!" : "Copy Code"}
            </button>
          </div>

          {/* Players List */}
          <div className="mt-4 border-t border-slate-800 pt-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Players ({room.players.length})
              </span>
              {room.players.length < 3 && (
                <span className="text-[11px] font-medium text-amber-300/90">
                  Tip: 3+ players is best!
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {room.players.map((p) => {
                const isMe = p.id === playerId;
                const isRoomHost = p.id === room.hostId;
                return (
                  <div
                    key={p.id}
                    className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-2.5 text-xs font-bold ${
                      isMe
                        ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                        : "border-slate-700 bg-slate-800/80 text-slate-200"
                    }`}
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black text-slate-950"
                      style={{ backgroundColor: p.avatarColor }}
                    >
                      {p.nickname.slice(0, 1).toUpperCase()}
                    </span>
                    <span>{p.nickname}</span>
                    {isRoomHost && (
                      <span className="text-[10px] text-amber-300">👑</span>
                    )}
                    {p.score > 0 && (
                      <span className="font-mono text-[10px] text-emerald-300">
                        {p.score}p
                      </span>
                    )}
                    {isHost && !isMe && (
                      <button
                        type="button"
                        aria-label={`Remove ${p.nickname}`}
                        onClick={() => void onKickPlayer(p.id)}
                        className="ml-0.5 rounded-full px-1 text-[11px] text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200"
          >
            {error}
          </div>
        )}

        {/* Selected Game Spotlight */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${selectedMeta.accentGradient} text-2xl shadow-md`}
              >
                {selectedMeta.emoji}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    {selectedMeta.badge}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {selectedMeta.minPlayersHint}
                  </span>
                </div>
                <h2 className="mt-0.5 text-lg font-black text-white">
                  {selectedMeta.title}
                </h2>
                <p className="text-xs text-slate-400">{selectedMeta.subtitle}</p>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            {selectedMeta.description}
          </p>
        </section>

        {/* 8 Mini-Game Selector */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isHost ? "Pick a Mini-Game (8)" : "Mini-Games Lineup"}
            </h3>
            {!isHost && (
              <span className="text-[11px] text-slate-400">
                Host selects the game
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {GAMES_CATALOG.map((game) => {
              const isSelected = room.selectedGame === game.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  disabled={!isHost || isSubmitting}
                  onClick={() => void onSelectGame(game.id)}
                  className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                    isSelected
                      ? "border-amber-400 bg-amber-400/10 ring-2 ring-amber-400/30"
                      : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                  } ${!isHost ? "cursor-default" : "active:scale-[0.98]"}`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-2xl">{game.emoji}</span>
                    {isSelected && (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                        PICKED
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-extrabold leading-tight text-white">
                    {game.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {game.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sticky Bottom Thumb CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto max-w-md">
          {isHost ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void onStartGame(room.selectedGame)}
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 px-6 py-3.5 text-base font-black text-slate-950 shadow-lg shadow-orange-500/20 transition active:scale-[0.98] disabled:opacity-50"
            >
              <span>{selectedMeta.emoji}</span>
              <span>
                {isSubmitting ? "Starting..." : `Start ${selectedMeta.title}`}
              </span>
            </button>
          ) : (
            <div className="flex min-h-[54px] w-full items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-center text-sm font-bold text-slate-300">
              Waiting for Host to start {selectedMeta.emoji} {selectedMeta.title}...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
