"use client";

import { useState } from "react";
import { GAMES_CATALOG } from "@/data/gameContent";

interface HomeScreenProps {
  defaultNickname: string;
  isSubmitting: boolean;
  error: string | null;
  onClearError: () => void;
  onCreateRoom: (nickname: string) => Promise<boolean>;
  onJoinRoom: (code: string, nickname: string) => Promise<boolean>;
}

export function HomeScreen({
  defaultNickname,
  isSubmitting,
  error,
  onClearError,
  onCreateRoom,
  onJoinRoom,
}: HomeScreenProps) {
  const [mode, setMode] = useState<"join" | "create">("join");
  const [nickname, setNickname] = useState<string>(defaultNickname);
  const [roomCode, setRoomCode] = useState<string>("");
  const [localError, setLocalError] = useState<string | null>(null);

  const activeError = localError ?? error;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const cleanName = nickname.trim();
    if (!cleanName) {
      setLocalError("Enter your barkada nickname first!");
      return;
    }

    if (mode === "create") {
      await onCreateRoom(cleanName);
      return;
    }

    const cleanCode = roomCode.trim().toUpperCase();
    if (cleanCode.length !== 4) {
      setLocalError("Enter the 4-character Room Code.");
      return;
    }
    await onJoinRoom(cleanCode, cleanName);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col justify-between px-4 pb-6 pt-6">
      <div className="space-y-6">
        <header className="space-y-2 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <span>🎉</span>
            <span>8 Barkada Mini-Games</span>
          </div>
          <h1 className="bg-gradient-to-r from-amber-300 via-rose-400 to-cyan-300 bg-clip-text text-3xl font-black tracking-tight text-transparent">
            Barkada Party Box
          </h1>
          <p className="text-sm text-slate-300">
            Voice-driven Pinoy hangout games. One phone per player, zero sign-ups.
          </p>
        </header>

        {/* Mini-game marquee preview */}
        <div className="grid grid-cols-4 gap-2">
          {GAMES_CATALOG.map((game) => (
            <div
              key={game.id}
              className="flex flex-col items-center rounded-2xl border border-slate-800 bg-slate-900/80 px-1.5 py-2.5 text-center"
            >
              <span className="text-xl leading-none">{game.emoji}</span>
              <span className="mt-1.5 line-clamp-1 text-[10px] font-medium text-slate-300">
                {game.title}
              </span>
            </div>
          ))}
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode("join");
              setLocalError(null);
              onClearError();
            }}
            className={`rounded-xl py-2.5 text-sm font-bold transition ${
              mode === "join"
                ? "bg-amber-400 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Join Room
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("create");
              setLocalError(null);
              onClearError();
            }}
            className={`rounded-xl py-2.5 text-sm font-bold transition ${
              mode === "create"
                ? "bg-amber-400 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Create Room
          </button>
        </div>

        <form id="room-entry-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="nickname-input"
              className="block text-xs font-bold uppercase tracking-wider text-slate-300"
            >
              Your Nickname
            </label>
            <input
              id="nickname-input"
              type="text"
              maxLength={18}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setLocalError(null);
              }}
              placeholder="e.g. Kuya Jobert"
              autoComplete="nickname"
              className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3.5 text-base font-semibold text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
            />
          </div>

          {mode === "join" && (
            <div className="space-y-1.5">
              <label
                htmlFor="room-code-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                4-Character Room Code
              </label>
              <input
                id="room-code-input"
                type="text"
                maxLength={4}
                value={roomCode}
                onChange={(e) => {
                  const cleaned = e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 4);
                  setRoomCode(cleaned);
                  setLocalError(null);
                }}
                placeholder="ABCD"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3.5 text-center font-mono text-2xl font-black tracking-[0.4em] text-amber-300 placeholder:tracking-[0.2em] placeholder:text-slate-600 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
              />
            </div>
          )}

          {activeError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200"
            >
              {activeError}
            </div>
          )}
        </form>
      </div>

      {/* Thumb-friendly bottom CTA */}
      <div className="mt-6 space-y-3 pt-2">
        <button
          type="submit"
          form="room-entry-form"
          disabled={isSubmitting}
          className="flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 px-6 py-4 text-lg font-black text-slate-950 shadow-lg shadow-orange-500/20 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "Connecting..."
            : mode === "create"
              ? "Create Barkada Room"
              : "Join Room"}
        </button>
        <p className="text-center text-[11px] leading-relaxed text-slate-500">
          Your nickname &amp; player ID stay saved on this phone so refreshes keep your seat.
        </p>
      </div>
    </div>
  );
}
