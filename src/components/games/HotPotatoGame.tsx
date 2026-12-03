"use client";

import { RoundFooterControls } from "@/components/RoundFooterControls";
import type {
  GameActionPayload,
  HotPotatoClientState,
  Player,
} from "@/types/game";

interface HotPotatoGameProps {
  state: HotPotatoClientState;
  players: Player[];
  playerId: string;
  isHost: boolean;
  isSubmitting: boolean;
  onAction: (payload: GameActionPayload, haptic?: "tap" | "buzz" | "success") => Promise<boolean>;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function HotPotatoGame({
  state,
  players,
  playerId,
  isHost,
  isSubmitting,
  onAction,
  onNextRound,
  onBackToLobby,
}: HotPotatoGameProps) {
  const playerName = (id: string | null) =>
    id ? players.find((p) => p.id === id)?.nickname ?? "Player" : "Player";

  const isHolder = state.holderId === playerId;

  if (state.phase === "ticking") {
    return (
      <div className="space-y-4 px-4 pb-32 pt-4">
        <div className="rounded-3xl border border-amber-500/30 bg-slate-900 p-4 text-center">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Category — Shout an Answer Out Loud!
          </p>
          <h2 className="mt-1 text-2xl font-black text-white">
            {state.category}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Passes completed: {state.passCount}
          </p>
        </div>

        {/* Bomb Status Card */}
        <div
          className={`flex min-h-[220px] flex-col items-center justify-center rounded-3xl border-2 p-6 text-center ${
            isHolder
              ? "animate-bomb-pulse border-rose-500 bg-gradient-to-br from-rose-600/30 via-orange-600/20 to-slate-900"
              : "border-slate-800 bg-slate-900/80"
          }`}
        >
          <span className="text-6xl">{isHolder ? "💣🔥" : "💣"}</span>
          {isHolder ? (
            <>
              <p className="mt-3 text-2xl font-black text-rose-200">
                NASA IYO ANG BOMBA!
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                Say a valid <span className="underline">{state.category}</span> out loud and slam PASS!
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Currently Holding Bomb
              </p>
              <p className="mt-1 text-2xl font-black text-amber-300">
                {playerName(state.holderId)}
              </p>
              {state.lastPassedFromId && (
                <p className="mt-2 text-xs text-slate-400">
                  Passed from {playerName(state.lastPassedFromId)}
                </p>
              )}
            </>
          )}
        </div>

        <p className="text-center text-xs text-slate-400">
          Hidden fuse timer! Nobody knows when it will explode.
        </p>

        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto max-w-md">
            <button
              type="button"
              disabled={!isHolder || isSubmitting}
              onClick={() => void onAction({ type: "hot_potato_pass" }, "buzz")}
              className={`flex min-h-[68px] w-full items-center justify-center rounded-3xl text-xl font-black transition active:scale-95 ${
                isHolder
                  ? "bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400 text-slate-950 shadow-xl shadow-rose-500/30"
                  : "cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500"
              }`}
            >
              {isHolder
                ? isSubmitting
                  ? "PASSING..."
                  : "🔥 PASS THE BOMB!"
                : `Waiting for ${playerName(state.holderId)}...`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Exploded
  const victimName = playerName(state.victimId);
  const iLost = state.victimId === playerId;

  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      <div className="rounded-3xl border-2 border-rose-500 bg-gradient-to-br from-rose-600/30 to-slate-950 p-6 text-center">
        <span className="text-6xl">💥</span>
        <h2 className="mt-3 text-3xl font-black text-white">BOOM! SUMABOG!</h2>
        <p className="mt-2 text-base text-rose-200">
          The bomb blew up on{" "}
          <span className="font-black text-amber-300">{victimName}</span>!
        </p>
        <p className="mt-2 text-xs text-slate-300">
          {iLost
            ? "Better pass faster next round!"
            : "You survived! +1 survival point awarded."}
        </p>
      </div>

      {Object.keys(state.roundPoints).length > 0 && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Survivors (+1 pt each)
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
