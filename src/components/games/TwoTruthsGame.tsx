"use client";

import { useState } from "react";
import { RoundFooterControls } from "@/components/RoundFooterControls";
import type {
  GameActionPayload,
  Player,
  TwoTruthsClientState,
} from "@/types/game";
import { triggerHaptic } from "@/utils/haptics";

interface TwoTruthsGameProps {
  state: TwoTruthsClientState;
  players: Player[];
  playerId: string;
  isHost: boolean;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function TwoTruthsGame({
  state,
  players,
  playerId,
  isHost,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: TwoTruthsGameProps) {
  const [selectedVote, setSelectedVote] = useState<1 | 2 | 3 | null>(null);
  const [selectedLie, setSelectedLie] = useState<1 | 2 | 3 | null>(null);

  const isSpotlight = state.spotlightPlayerId === playerId;
  const playerName = (id: string) =>
    players.find((p) => p.id === id)?.nickname ?? "Player";
  const spotlightName = playerName(state.spotlightPlayerId);

  if (state.phase === "speaking") {
    return (
      <div className="space-y-4 px-4 pb-28 pt-4">
        <div className="rounded-3xl border border-violet-500/40 bg-gradient-to-br from-violet-500/20 to-slate-900 p-6 text-center">
          <span className="text-5xl">🎙️</span>
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-violet-300">
            In the Spotlight
          </p>
          <h2 className="mt-1 text-2xl font-black text-white">
            {spotlightName}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200">
            {isSpotlight
              ? "Speak 3 statements out loud right now: 2 Truths and 1 Lie! Keep a straight face."
              : `Listen carefully while ${spotlightName} tells 3 statements out loud (2 Truths, 1 Lie)!`}
          </p>
        </div>

        {(isSpotlight || isHost) && (
          <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
            <div className="mx-auto max-w-md">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  void onAction({ type: "two_truths_open_voting" }, "tap")
                }
                className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3.5 text-base font-black text-white shadow-lg transition active:scale-[0.98] disabled:opacity-50"
              >
                Statements Spoken — Open Voting!
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (state.phase === "voting") {
    const expectedVoters = players.length > 1 ? players.length - 1 : 1;
    const canVote = !isSpotlight || players.length === 1;
    const activeVote = state.myVote ?? selectedVote;

    return (
      <div className="space-y-4 px-4 pb-32 pt-4">
        <div className="rounded-3xl border border-violet-500/30 bg-slate-900 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
            Spot the Lie
          </p>
          <h2 className="mt-1 text-xl font-black text-white">
            Which of {spotlightName}&apos;s statements is the LIE?
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {state.votedPlayerIds.length} of {expectedVoters} voted
          </p>
        </div>

        {canVote ? (
          <div className="space-y-2.5">
            {([1, 2, 3] as const).map((num) => {
              const isPicked = activeVote === num;
              const isLocked = state.myVote === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    triggerHaptic("tap");
                    setSelectedVote(num);
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition active:scale-[0.98] ${
                    isPicked
                      ? "border-fuchsia-400 bg-fuchsia-500/20 ring-2 ring-fuchsia-400/30"
                      : "border-slate-800 bg-slate-900 hover:border-slate-700"
                  }`}
                >
                  <span className="text-lg font-black text-white">
                    Statement {num}
                  </span>
                  {isLocked ? (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-black text-emerald-300">
                      VOTED ✓
                    </span>
                  ) : isPicked ? (
                    <span className="rounded-full bg-fuchsia-500 px-2.5 py-1 text-xs font-black text-white">
                      SELECTED
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 text-center">
            <span className="text-4xl">🤫</span>
            <p className="mt-2 text-base font-bold text-white">
              The barkada is voting on your statements!
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {state.votedPlayerIds.length} of {expectedVoters} votes locked in
            </p>
          </div>
        )}

        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-md flex-col gap-2">
            {canVote && (
              <button
                type="button"
                disabled={!selectedVote || isSubmitting}
                onClick={() =>
                  selectedVote &&
                  void onAction(
                    { type: "two_truths_vote", statement: selectedVote },
                    "success"
                  )
                }
                className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-base font-black text-white shadow-lg transition active:scale-[0.98] disabled:opacity-40"
              >
                {state.myVote ? "Change Vote" : "Lock In Guess"}
              </button>
            )}
            {(isSpotlight || isHost) && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  void onAction({ type: "two_truths_lock_votes" }, "tap")
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-300"
              >
                Close Voting &amp; Reveal the Lie
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === "choosing_lie") {
    return (
      <div className="space-y-4 px-4 pb-28 pt-4">
        <div className="rounded-3xl border border-fuchsia-500/40 bg-slate-900 p-5 text-center">
          <span className="text-4xl">🫣</span>
          <h2 className="mt-2 text-xl font-black text-white">
            Votes Are Locked!
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {isSpotlight || isHost
              ? `Select which of ${spotlightName}'s statements was actually the LIE!`
              : `Waiting for ${spotlightName} to reveal which statement was the lie...`}
          </p>
        </div>

        {(isSpotlight || isHost) && (
          <>
            <div className="space-y-2.5">
              {([1, 2, 3] as const).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    triggerHaptic("tap");
                    setSelectedLie(num);
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition active:scale-[0.98] ${
                    selectedLie === num
                      ? "border-rose-400 bg-rose-500/20 ring-2 ring-rose-400/30"
                      : "border-slate-800 bg-slate-900 hover:border-slate-700"
                  }`}
                >
                  <span className="text-lg font-black text-white">
                    Statement {num} was the LIE
                  </span>
                </button>
              ))}
            </div>

            <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
              <div className="mx-auto max-w-md">
                <button
                  type="button"
                  disabled={!selectedLie || isSubmitting}
                  onClick={() =>
                    selectedLie &&
                    void onAction(
                      { type: "two_truths_reveal", lieStatement: selectedLie },
                      "success"
                    )
                  }
                  className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-rose-500 to-fuchsia-500 px-6 py-3.5 text-base font-black text-white shadow-lg transition active:scale-[0.98] disabled:opacity-40"
                >
                  Reveal the Real Lie!
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Reveal
  const votes = state.votes ?? {};
  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      <div className="rounded-3xl border border-fuchsia-500/40 bg-gradient-to-br from-fuchsia-500/20 to-slate-900 p-5 text-center">
        <span className="text-4xl">🤥</span>
        <p className="mt-2 text-xs font-bold uppercase tracking-wider text-fuchsia-300">
          The Real Lie Was
        </p>
        <h2 className="mt-1 text-3xl font-black text-white">
          Statement {state.lieStatement}
        </h2>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
          Guesses
        </h3>
        {Object.keys(votes).length === 0 ? (
          <p className="text-xs text-slate-400">No guesses submitted.</p>
        ) : (
          <div className="space-y-2">
            {Object.entries(votes).map(([voterId, choice]) => {
              const correct = choice === state.lieStatement;
              return (
                <div
                  key={voterId}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-white">
                    {playerName(voterId)}
                  </span>
                  <span
                    className={`font-black ${
                      correct ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    Statement {choice} {correct ? "✓ +2" : "✗"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {Object.keys(state.roundPoints).length > 0 && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Points Earned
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
        nextLabel="Next Spotlight"
        onNextRound={onNextRound}
        onBackToLobby={onBackToLobby}
      />
    </div>
  );
}
