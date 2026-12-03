"use client";

import { RoundFooterControls } from "@/components/RoundFooterControls";
import type {
  BuzzerTriviaClientState,
  GameActionPayload,
  Player,
} from "@/types/game";

interface BuzzerTriviaGameProps {
  state: BuzzerTriviaClientState;
  players: Player[];
  playerId: string;
  isHost: boolean;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function BuzzerTriviaGame({
  state,
  players,
  playerId,
  isHost,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: BuzzerTriviaGameProps) {
  const playerName = (id: string | null) =>
    id ? players.find((p) => p.id === id)?.nickname ?? "Player" : "Player";

  const isLockedOut = state.lockedOutPlayerIds.includes(playerId);
  const canBuzz =
    state.phase === "open" &&
    !isLockedOut &&
    !(isHost && players.length > 1);

  return (
    <div className="space-y-4 px-4 pb-32 pt-4">
      {/* Question Card */}
      <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-slate-900 p-5">
        <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-cyan-300">
          {state.category}
        </span>
        <h2 className="mt-3 text-xl font-black leading-snug text-white">
          {state.question}
        </h2>
      </div>

      {/* Host-only Answer Card */}
      {state.answer && (
        <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
          <p className="text-[11px] font-black uppercase tracking-wider text-amber-300">
            {state.phase === "reveal" ? "Official Answer" : "Host Eyes Only — Answer"}
          </p>
          <p className="mt-1 text-lg font-black text-white">{state.answer}</p>
        </div>
      )}

      {/* Buzzer Status */}
      {state.phase === "buzzed" && (
        <div className="rounded-3xl border-2 border-amber-400 bg-amber-400/15 p-5 text-center">
          <span className="text-4xl">🚨</span>
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            Buzzed First!
          </p>
          <p className="mt-1 text-2xl font-black text-white">
            {playerName(state.buzzedPlayerId)}
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Say your answer out loud!
          </p>
        </div>
      )}

      {state.phase === "reveal" && (
        <div className="rounded-3xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-center">
          {state.winnerId ? (
            <>
              <span className="text-4xl">🎉</span>
              <h3 className="mt-2 text-xl font-black text-white">
                {playerName(state.winnerId)} got it! (+2 pts)
              </h3>
            </>
          ) : (
            <>
              <span className="text-4xl">😅</span>
              <h3 className="mt-2 text-xl font-black text-white">
                Nobody got it this round!
              </h3>
            </>
          )}
        </div>
      )}

      {state.lockedOutPlayerIds.length > 0 && state.phase !== "reveal" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3 text-center text-xs text-slate-400">
          Locked out:{" "}
          {state.lockedOutPlayerIds.map((id) => playerName(id)).join(", ")}
        </div>
      )}

      {/* Bottom Thumb Controls */}
      {state.phase === "reveal" ? (
        <RoundFooterControls
          isHost={isHost}
          isSubmitting={isSubmitting}
          nextLabel="Next Question"
          onNextRound={onNextRound}
          onBackToLobby={onBackToLobby}
        />
      ) : (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto max-w-md space-y-2">
            {isHost ? (
              state.phase === "buzzed" ? (
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      void onAction(
                        { type: "buzzer_judge", correct: false },
                        "tap"
                      )
                    }
                    className="flex min-h-[56px] flex-1 items-center justify-center rounded-2xl bg-rose-600 px-4 py-3 text-base font-black text-white transition active:scale-[0.98] disabled:opacity-50"
                  >
                    ✗ Wrong (Re-open)
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      void onAction(
                        { type: "buzzer_judge", correct: true },
                        "success"
                      )
                    }
                    className="flex min-h-[56px] flex-1 items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 text-base font-black text-slate-950 transition active:scale-[0.98] disabled:opacity-50"
                  >
                    ✓ Correct (+2)
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {players.length === 1 && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() =>
                        void onAction({ type: "buzzer_buzz" }, "buzz")
                      }
                      className="flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 text-lg font-black text-white"
                    >
                      🚨 TEST BUZZ!
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      void onAction({ type: "buzzer_reveal" }, "tap")
                    }
                    className="flex min-h-[50px] w-full items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 text-sm font-bold text-slate-200"
                  >
                    Nobody Knows — Reveal Answer
                  </button>
                </div>
              )
            ) : (
              <button
                type="button"
                disabled={!canBuzz || isSubmitting}
                onClick={() => void onAction({ type: "buzzer_buzz" }, "buzz")}
                className={`flex min-h-[76px] w-full items-center justify-center rounded-3xl text-2xl font-black tracking-wider shadow-xl transition active:scale-95 ${
                  canBuzz
                    ? "bg-gradient-to-r from-rose-500 via-red-500 to-orange-500 text-white shadow-rose-500/30"
                    : "cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500"
                }`}
              >
                {isLockedOut
                  ? "LOCKED OUT"
                  : state.phase === "buzzed"
                    ? `${playerName(state.buzzedPlayerId)} BUZZED!`
                    : "🚨 BUZZ!"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
