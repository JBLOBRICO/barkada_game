"use client";

import { useState } from "react";
import { RoundFooterControls } from "@/components/RoundFooterControls";
import type {
  ClosestGuessClientState,
  GameActionPayload,
  Player,
} from "@/types/game";

interface ClosestGuessGameProps {
  state: ClosestGuessClientState;
  players: Player[];
  isHost: boolean;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function ClosestGuessGame({
  state,
  players,
  isHost,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: ClosestGuessGameProps) {
  const [guessInput, setGuessInput] = useState<string>("");
  const [localError, setLocalError] = useState<string | null>(null);

  const playerName = (id: string) =>
    players.find((p) => p.id === id)?.nickname ?? "Player";

  if (state.phase === "guessing") {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLocalError(null);
      const parsed = Number(guessInput);
      if (!guessInput.trim() || !Number.isFinite(parsed)) {
        setLocalError("Enter a valid number.");
        return;
      }
      await onAction({ type: "closest_submit", guess: parsed }, "success");
    };

    return (
      <div className="space-y-4 px-4 pb-32 pt-4">
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 to-slate-900 p-5 text-center">
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-emerald-300">
            Closest Guess Wins
          </span>
          <h2 className="mt-3 text-xl font-black leading-snug text-white">
            {state.question}
          </h2>
          <p className="mt-2 text-xs text-slate-300">
            {state.submittedPlayerIds.length} of {players.length} guesses locked in
          </p>
        </div>

        <form id="closest-guess-form" onSubmit={handleSubmit} className="space-y-3">
          <label
            htmlFor="closest-input"
            className="block text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Your Guess ({state.unit})
          </label>
          <input
            id="closest-input"
            type="number"
            inputMode="decimal"
            step="any"
            value={guessInput}
            onChange={(e) => {
              setGuessInput(e.target.value);
              setLocalError(null);
            }}
            placeholder="0"
            className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-center font-mono text-3xl font-black text-emerald-300 placeholder:text-slate-600 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
          />
          {state.myGuess !== null && (
            <p className="text-center text-xs font-bold text-emerald-300">
              Locked in: {state.myGuess.toLocaleString()} {state.unit} ✓
            </p>
          )}
          {localError && (
            <p className="text-center text-xs font-bold text-rose-400">
              {localError}
            </p>
          )}
        </form>

        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-md flex-col gap-2">
            <button
              type="submit"
              form="closest-guess-form"
              disabled={isSubmitting}
              className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-3 text-base font-black text-slate-950 shadow-lg transition active:scale-[0.98] disabled:opacity-50"
            >
              {state.myGuess !== null ? "Update Guess" : "Submit Guess"}
            </button>
            {isHost && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void onAction({ type: "closest_reveal" }, "tap")}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-300"
              >
                Host: Reveal Answer Now
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Reveal
  const actual = state.actualAnswer ?? 0;
  const guesses = state.guesses ?? {};
  const sortedGuesses = Object.entries(guesses)
    .map(([id, guess]) => ({
      id,
      guess,
      diff: Math.abs(guess - actual),
    }))
    .sort((a, b) => a.diff - b.diff);

  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      <div className="rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/20 to-slate-900 p-5 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
          Actual Answer
        </p>
        <p className="mt-1 font-mono text-4xl font-black text-white">
          {actual.toLocaleString()}{" "}
          <span className="text-lg font-bold text-emerald-300">{state.unit}</span>
        </p>
        {state.funFact && (
          <p className="mt-2 text-xs leading-relaxed text-slate-200">
            {state.funFact}
          </p>
        )}
      </div>

      <div className="space-y-2">
        {sortedGuesses.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 text-center text-xs text-slate-400">
            Nobody submitted a guess.
          </div>
        ) : (
          sortedGuesses.map((entry) => {
            const isWinner = state.winnerIds.includes(entry.id);
            const pts = state.roundPoints[entry.id];
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                  isWinner
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-slate-800 bg-slate-900"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-white">
                      {playerName(entry.id)}
                    </span>
                    {isWinner && pts && (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                        CLOSEST +{pts}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Off by {entry.diff.toLocaleString()} {state.unit}
                  </p>
                </div>
                <span className="font-mono text-lg font-black text-emerald-300">
                  {entry.guess.toLocaleString()}
                </span>
              </div>
            );
          })
        )}
      </div>

      <RoundFooterControls
        isHost={isHost}
        isSubmitting={isSubmitting}
        nextLabel="Next Question"
        onNextRound={onNextRound}
        onBackToLobby={onBackToLobby}
      />
    </div>
  );
}
