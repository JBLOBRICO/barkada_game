"use client";

import type { Player } from "@/types/game";

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Player[];
  hostId: string;
  myPlayerId: string;
  onResetScores: () => Promise<void>;
  isSubmitting: boolean;
}

export function LeaderboardModal({
  isOpen,
  onClose,
  players,
  hostId,
  myPlayerId,
  onResetScores,
  isSubmitting,
}: LeaderboardModalProps) {
  if (!isOpen) return null;

  const isHost = myPlayerId === hostId;
  const sorted = [...players].sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Barkada Leaderboard"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-white">🏆 Barkada Standings</h2>
            <p className="text-xs text-slate-400">
              Persistent points across all mini-games
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            Close
          </button>
        </div>

        <div className="max-h-[55dvh] space-y-2 overflow-y-auto pr-1">
          {sorted.map((player, idx) => {
            const isMe = player.id === myPlayerId;
            const medal =
              idx === 0 && player.score > 0
                ? "🥇"
                : idx === 1 && player.score > 0
                  ? "🥈"
                  : idx === 2 && player.score > 0
                    ? "🥉"
                    : `${idx + 1}.`;
            return (
              <div
                key={player.id}
                className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 ${
                  isMe
                    ? "border-amber-400/50 bg-amber-400/10"
                    : "border-slate-800 bg-slate-950/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center text-sm font-black text-slate-300">
                    {medal}
                  </span>
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-black text-slate-950"
                    style={{ backgroundColor: player.avatarColor }}
                  >
                    {player.nickname.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white">
                        {player.nickname}
                      </span>
                      {player.id === hostId && (
                        <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                          HOST
                        </span>
                      )}
                      {isMe && (
                        <span className="rounded-md bg-cyan-400/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                          YOU
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-base font-black text-amber-300">
                  {player.score} pts
                </span>
              </div>
            );
          })}
        </div>

        {isHost && (
          <div className="mt-4 flex gap-2 border-t border-slate-800 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void onResetScores()}
              className="w-full rounded-2xl border border-rose-500/40 bg-rose-500/10 py-3 text-sm font-bold text-rose-300 transition active:scale-[0.98] disabled:opacity-50"
            >
              Reset All Scores
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
