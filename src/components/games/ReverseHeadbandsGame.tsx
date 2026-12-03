"use client";

import { RoundFooterControls } from "@/components/RoundFooterControls";
import { useCountdown } from "@/hooks/useCountdown";
import type {
  GameActionPayload,
  Player,
  ReverseHeadbandsClientState,
} from "@/types/game";

interface ReverseHeadbandsGameProps {
  state: ReverseHeadbandsClientState;
  players: Player[];
  playerId: string;
  isHost: boolean;
  serverOffsetMs: number;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function ReverseHeadbandsGame({
  state,
  players,
  playerId,
  isHost,
  serverOffsetMs,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: ReverseHeadbandsGameProps) {
  const secondsLeft = useCountdown(
    state.phase === "playing" ? state.endsAt : null,
    serverOffsetMs
  );

  const playerName = (id: string) =>
    players.find((p) => p.id === id)?.nickname ?? "Player";
  const isGuesser = state.guesserId === playerId;
  const guesserName = playerName(state.guesserId);

  if (state.phase === "playing") {
    return (
      <div className="space-y-4 px-4 pb-32 pt-4">
        {/* Timer + Guesser */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Guesser
            </p>
            <p className="text-base font-black text-indigo-300">
              {guesserName} {isGuesser ? "(YOU)" : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Time Left
            </p>
            <p
              className={`font-mono text-2xl font-black ${
                secondsLeft <= 10 ? "text-rose-400" : "text-amber-300"
              }`}
            >
              {secondsLeft}s
            </p>
          </div>
        </div>

        {/* Word Card */}
        {isGuesser && state.secretWord === null ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-indigo-400/50 bg-gradient-to-br from-indigo-950/60 to-slate-900 p-6 text-center">
            <span className="text-5xl">🙈</span>
            <p className="mt-3 text-2xl font-black text-white">
              WORD IS HIDDEN!
            </p>
            <p className="mt-2 text-sm text-indigo-200">
              Ask fast <strong>Yes / No</strong> questions out loud! Everyone else can see your secret word.
            </p>
            <span className="mt-3 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300">
              Category: {state.category}
            </span>
          </div>
        ) : (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border-2 border-indigo-400 bg-gradient-to-br from-indigo-500/20 to-slate-900 p-6 text-center">
            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-black uppercase tracking-wider text-indigo-300">
              {state.category}
            </span>
            <p className="mt-4 text-3xl font-black tracking-tight text-white">
              {state.secretWord}
            </p>
            <p className="mt-3 text-xs text-slate-300">
              Answer {guesserName}&apos;s Yes/No questions out loud—no giveaways!
            </p>
          </div>
        )}

        {/* Round Streak */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold">
          <span className="text-emerald-300">
            Guessed: {state.guessedWords.length}
          </span>
          <span className="text-slate-400">
            Skipped: {state.skippedWords.length}
          </span>
          <span className="text-amber-300">Score: +{state.roundScore} pts</span>
        </div>

        {/* Host Controls */}
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto max-w-md space-y-2">
            {isHost ? (
              <>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      void onAction(
                        { type: "headbands_mark", result: "skip" },
                        "tap"
                      )
                    }
                    className="flex min-h-[54px] flex-1 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-base font-black text-slate-200 transition active:scale-[0.98] disabled:opacity-50"
                  >
                    Skip Word
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      void onAction(
                        { type: "headbands_mark", result: "got_it" },
                        "success"
                      )
                    }
                    className="flex min-h-[54px] flex-[1.4] items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 px-4 py-3 text-base font-black text-slate-950 shadow-lg transition active:scale-[0.98] disabled:opacity-50"
                  >
                    ✓ Got It! (+2)
                  </button>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    void onAction({ type: "headbands_finish" }, "tap")
                  }
                  className="w-full rounded-xl py-1.5 text-xs font-bold text-slate-400 hover:text-white"
                >
                  End Turn Early
                </button>
              </>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 py-3.5 text-center text-xs font-bold text-slate-300">
                Host marks &quot;Got It!&quot; or &quot;Skip&quot; as {guesserName} guesses
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Reveal / Summary
  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      <div className="rounded-3xl border border-indigo-500/40 bg-gradient-to-br from-indigo-500/20 to-slate-900 p-5 text-center">
        <span className="text-4xl">⏱️</span>
        <h2 className="mt-2 text-2xl font-black text-white">Time&apos;s Up!</h2>
        <p className="mt-1 text-sm text-slate-200">
          {guesserName} earned{" "}
          <span className="font-black text-emerald-300">
            +{state.roundScore} pts
          </span>
        </p>
        {state.secretWord && (
          <p className="mt-2 text-xs text-slate-400">
            Last word on deck:{" "}
            <span className="font-bold text-white">{state.secretWord}</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
          <p className="text-xs font-black uppercase tracking-wider text-emerald-300">
            Guessed ({state.guessedWords.length})
          </p>
          <ul className="mt-2 space-y-1 text-xs text-white">
            {state.guessedWords.length === 0 ? (
              <li className="text-slate-400">None</li>
            ) : (
              state.guessedWords.map((w, i) => <li key={`${w}-${i}`}>✓ {w}</li>)
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <p className="text-xs font-black uppercase tracking-wider text-slate-400">
            Skipped ({state.skippedWords.length})
          </p>
          <ul className="mt-2 space-y-1 text-xs text-slate-300">
            {state.skippedWords.length === 0 ? (
              <li className="text-slate-500">None</li>
            ) : (
              state.skippedWords.map((w, i) => <li key={`${w}-${i}`}>→ {w}</li>)
            )}
          </ul>
        </div>
      </div>

      <RoundFooterControls
        isHost={isHost}
        isSubmitting={isSubmitting}
        nextLabel="Next Guesser"
        onNextRound={onNextRound}
        onBackToLobby={onBackToLobby}
      />
    </div>
  );
}
