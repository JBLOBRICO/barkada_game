"use client";

import { useState } from "react";
import { RoundFooterControls } from "@/components/RoundFooterControls";
import type {
  GameActionPayload,
  LaglaganClientState,
  Player,
} from "@/types/game";
import { triggerHaptic } from "@/utils/haptics";

interface LaglaganGameProps {
  state: LaglaganClientState;
  players: Player[];
  isHost: boolean;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function LaglaganGame({
  state,
  players,
  isHost,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: LaglaganGameProps) {
  const [selectedTarget, setSelectedTarget] = useState<string>("");

  const playerName = (id: string) =>
    players.find((p) => p.id === id)?.nickname ?? "Player";

  if (state.phase === "voting") {
    const activeChoice = state.myVote ?? selectedTarget;

    return (
      <div className="space-y-4 px-4 pb-28 pt-4">
        <div className="rounded-3xl border border-pink-500/40 bg-gradient-to-br from-amber-500/15 via-pink-500/15 to-slate-900 p-5 text-center">
          <span className="rounded-full bg-pink-500/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-pink-300">
            Most Likely To...
          </span>
          <h2 className="mt-3 text-xl font-black leading-snug text-white">
            {state.prompt}
          </h2>
          <p className="mt-2 text-xs text-slate-300">
            {state.votedPlayerIds.length} of {players.length} voted
          </p>
        </div>

        <div className="space-y-2">
          {players.map((candidate) => {
            const isPicked = activeChoice === candidate.id;
            const lockedHere = state.myVote === candidate.id;
            return (
              <button
                key={candidate.id}
                type="button"
                onClick={() => {
                  triggerHaptic("tap");
                  setSelectedTarget(candidate.id);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition active:scale-[0.98] ${
                  isPicked
                    ? "border-pink-400 bg-pink-500/15 ring-2 ring-pink-400/30"
                    : "border-slate-800 bg-slate-900 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-black text-slate-950"
                    style={{ backgroundColor: candidate.avatarColor }}
                  >
                    {candidate.nickname.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-base font-bold text-white">
                    {candidate.nickname}
                  </span>
                </div>
                {lockedHere ? (
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-black text-emerald-300">
                    VOTED ✓
                  </span>
                ) : isPicked ? (
                  <span className="rounded-full bg-pink-500 px-2.5 py-1 text-[11px] font-black text-white">
                    PICKED
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-md flex-col gap-2">
            <button
              type="button"
              disabled={!selectedTarget || isSubmitting}
              onClick={() =>
                void onAction(
                  { type: "laglagan_vote", targetId: selectedTarget },
                  "success"
                )
              }
              className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 px-6 py-3 text-base font-black text-slate-950 shadow-lg transition active:scale-[0.98] disabled:opacity-40"
            >
              {state.myVote ? "Change Vote" : "Submit Vote"}
            </button>
            {isHost && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void onAction({ type: "laglagan_reveal" }, "tap")}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-300"
              >
                Host: Reveal Results Now
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Reveal phase
  const votes = state.votes ?? {};
  const counts: Record<string, number> = {};
  for (const targetId of Object.values(votes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }
  const totalVotes = Object.keys(votes).length;
  const maxVotes = Math.max(0, ...Object.values(counts));
  const ranked = [...players].sort(
    (a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0)
  );

  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      <div className="rounded-3xl border border-pink-500/40 bg-slate-900 p-4 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-pink-300">
          GC Results
        </p>
        <h2 className="mt-1 text-base font-bold text-white">{state.prompt}</h2>
      </div>

      <div className="space-y-2.5">
        {ranked.map((player) => {
          const count = counts[player.id] ?? 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const isTop = maxVotes > 0 && count === maxVotes;
          const votersForThis = Object.entries(votes)
            .filter(([, target]) => target === player.id)
            .map(([voterId]) => playerName(voterId));

          return (
            <div
              key={player.id}
              className={`rounded-2xl border p-3.5 ${
                isTop
                  ? "border-amber-400 bg-amber-400/10"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-white">
                    {player.nickname}
                  </span>
                  {isTop && (
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                      MOST VOTED +2
                    </span>
                  )}
                </div>
                <span className="font-mono text-sm font-black text-amber-300">
                  {count} {count === 1 ? "vote" : "votes"} ({pct}%)
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full ${
                    isTop ? "bg-amber-400" : "bg-pink-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {votersForThis.length > 0 && (
                <p className="mt-2 text-[11px] text-slate-400">
                  Voted by: {votersForThis.join(", ")}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <RoundFooterControls
        isHost={isHost}
        isSubmitting={isSubmitting}
        onNextRound={onNextRound}
        onBackToLobby={onBackToLobby}
      />
    </div>
  );
}
