"use client";

import { useState } from "react";
import { RoundFooterControls } from "@/components/RoundFooterControls";
import { useCountdown } from "@/hooks/useCountdown";
import type {
  GameActionPayload,
  Player,
  TraydorClientState,
} from "@/types/game";
import { triggerHaptic } from "@/utils/haptics";

interface TraydorGameProps {
  state: TraydorClientState;
  players: Player[];
  playerId: string;
  isHost: boolean;
  serverOffsetMs: number;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function TraydorGame({
  state,
  players,
  playerId,
  isHost,
  serverOffsetMs,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: TraydorGameProps) {
  const [isPeeking, setIsPeeking] = useState(false);
  const [selectedSuspect, setSelectedSuspect] = useState<string>("");
  const secondsLeft = useCountdown(
    state.phase === "peek_and_clues" ? state.endsAt : null,
    serverOffsetMs
  );

  const playerName = (id: string) =>
    players.find((p) => p.id === id)?.nickname ?? "Player";

  if (state.phase === "peek_and_clues") {
    return (
      <div className="space-y-4 px-4 pb-28 pt-4">
        {/* Timer + Category */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Category
            </p>
            <p className="text-sm font-black text-white">{state.category}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Clue Timer
            </p>
            <p
              className={`font-mono text-2xl font-black ${
                secondsLeft <= 15 ? "text-rose-400" : "text-amber-300"
              }`}
            >
              {secondsLeft}s
            </p>
          </div>
        </div>

        {/* Round Twist */}
        <div className="rounded-3xl border border-orange-500/40 bg-gradient-to-br from-orange-500/15 to-rose-500/15 p-4">
          <p className="text-[11px] font-black uppercase tracking-widest text-orange-300">
            ⚡ Round Twist / Handicap
          </p>
          <p className="mt-1 text-base font-extrabold text-white">
            {state.twist}
          </p>
        </div>

        {/* Tap-to-Peek Secret Card */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("tap");
              setIsPeeking((prev) => !prev);
            }}
            className={`flex min-h-[190px] w-full flex-col items-center justify-center rounded-3xl border-2 p-6 text-center transition active:scale-[0.98] ${
              !isPeeking
                ? "border-dashed border-slate-700 bg-slate-900/90 hover:border-amber-400/50"
                : state.myRole === "impostor"
                  ? "border-rose-500 bg-gradient-to-br from-rose-950 to-slate-900"
                  : "border-emerald-500 bg-gradient-to-br from-emerald-950 to-slate-900"
            }`}
          >
            {!isPeeking ? (
              <>
                <span className="text-4xl">🫣</span>
                <p className="mt-3 text-lg font-black text-white">
                  Tap to Peek Secret Card
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Hidden by default so seatmates cannot see. Tap again to hide!
                </p>
              </>
            ) : state.myRole === "impostor" ? (
              <>
                <span className="rounded-full bg-rose-500 px-3 py-1 text-xs font-black uppercase tracking-wider text-white">
                  IKAW ANG TRAYDOR!
                </span>
                <p className="mt-3 text-2xl font-black text-rose-200">
                  You are the Impostor 🎭
                </p>
                <p className="mt-2 text-xs text-rose-200/80">
                  Listen closely to the barkada&apos;s clues and blend in without getting caught!
                </p>
              </>
            ) : (
              <>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-300">
                  Secret Word
                </span>
                <p className="mt-3 text-3xl font-black tracking-tight text-white">
                  {state.mySecretWord}
                </p>
                <p className="mt-2 text-xs text-emerald-200/80">
                  Give a live clue following the Round Twist! Tap to hide.
                </p>
              </>
            )}
          </button>
        </div>

        <p className="text-center text-xs text-slate-400">
          Take turns giving clues out loud, then vote out the Traydor!
        </p>

        {/* Bottom Host CTA */}
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto max-w-md">
            {isHost ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void onAction({ type: "traydor_start_voting" }, "tap")}
                className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 px-6 py-3.5 text-base font-black text-white shadow-lg transition active:scale-[0.98] disabled:opacity-50"
              >
                Start Secret Voting Now
              </button>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 py-3.5 text-center text-xs font-bold text-slate-300">
                Voting starts automatically at 0s (or when Host triggers it)
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === "voting") {
    const suspects = players.filter((p) => p.id !== playerId);
    const activeChoice = state.myVote ?? selectedSuspect;

    return (
      <div className="space-y-4 px-4 pb-28 pt-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
            Secret Voting
          </p>
          <h2 className="mt-1 text-xl font-black text-white">
            Sino ang Traydor?
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {state.votedPlayerIds.length} of {players.length} players voted
          </p>
        </div>

        <div className="space-y-2">
          {suspects.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-center text-sm text-slate-400">
              Need at least 2 players to vote. Host can reveal results below.
            </div>
          ) : (
            suspects.map((suspect) => {
              const isPicked = activeChoice === suspect.id;
              const hasVotedForThem = state.myVote === suspect.id;
              return (
                <button
                  key={suspect.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic("tap");
                    setSelectedSuspect(suspect.id);
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition active:scale-[0.98] ${
                    isPicked
                      ? "border-rose-400 bg-rose-500/15 ring-2 ring-rose-400/30"
                      : "border-slate-800 bg-slate-900 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-black text-slate-950"
                      style={{ backgroundColor: suspect.avatarColor }}
                    >
                      {suspect.nickname.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="text-base font-bold text-white">
                      {suspect.nickname}
                    </span>
                  </div>
                  {hasVotedForThem ? (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-black text-emerald-300">
                      VOTED ✓
                    </span>
                  ) : isPicked ? (
                    <span className="rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-black text-white">
                      SELECTED
                    </span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-md flex-col gap-2">
            {suspects.length > 0 && (
              <button
                type="button"
                disabled={!selectedSuspect || isSubmitting}
                onClick={() =>
                  void onAction(
                    { type: "traydor_vote", targetId: selectedSuspect },
                    "success"
                  )
                }
                className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 px-6 py-3 text-base font-black text-white shadow-lg transition active:scale-[0.98] disabled:opacity-40"
              >
                {state.myVote ? "Update Vote" : "Lock In Vote"}
              </button>
            )}
            {isHost && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void onAction({ type: "traydor_reveal" }, "tap")}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-300"
              >
                Host: Reveal Votes Early
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Reveal phase
  const votes = state.votes ?? {};
  const voteEntries = Object.entries(votes);
  const impostorName = state.impostorId ? playerName(state.impostorId) : "Unknown";

  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      <div
        className={`rounded-3xl border p-5 text-center ${
          state.caughtImpostor
            ? "border-emerald-500/50 bg-gradient-to-br from-emerald-500/20 to-slate-900"
            : "border-rose-500/50 bg-gradient-to-br from-rose-500/20 to-slate-900"
        }`}
      >
        <span className="text-4xl">{state.caughtImpostor ? "🚓" : "😈"}</span>
        <h2 className="mt-2 text-2xl font-black text-white">
          {state.caughtImpostor
            ? "Nahuli ang Traydor!"
            : "Nakatakas ang Traydor!"}
        </h2>
        <p className="mt-2 text-sm text-slate-200">
          The Traydor was{" "}
          <span className="font-black text-amber-300">{impostorName}</span>
        </p>
        <div className="mt-3 inline-block rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-2">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Secret Word:{" "}
          </span>
          <span className="text-sm font-black text-emerald-300">
            {state.secretWord}
          </span>
        </div>
      </div>

      {/* Votes Breakdown */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
          Who Voted for Whom
        </h3>
        {voteEntries.length === 0 ? (
          <p className="text-xs text-slate-400">No votes were cast.</p>
        ) : (
          <div className="space-y-2">
            {voteEntries.map(([voterId, targetId]) => {
              const correct = targetId === state.impostorId;
              return (
                <div
                  key={voterId}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-white">
                    {playerName(voterId)}
                  </span>
                  <span className="text-slate-400">voted →</span>
                  <span
                    className={`font-black ${
                      correct ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {playerName(targetId)} {correct ? "✓" : ""}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Points Awarded */}
      {Object.keys(state.roundPoints).length > 0 && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Points This Round
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(state.roundPoints).map(([id, pts]) => (
              <span
                key={id}
                className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white"
              >
                {playerName(id)}{" "}
                <span className="text-emerald-300">+{pts}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <RoundFooterControls
        isHost={isHost}
        isSubmitting={isSubmitting}
        onNextRound={onNextRound}
        onBackToLobby={onBackToLobby}
      />
    </div>
  );
}
