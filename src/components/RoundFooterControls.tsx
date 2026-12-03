"use client";

interface RoundFooterControlsProps {
  isHost: boolean;
  isSubmitting: boolean;
  nextLabel?: string;
  onNextRound: () => Promise<void>;
  onBackToLobby: () => Promise<void>;
}

export function RoundFooterControls({
  isHost,
  isSubmitting,
  nextLabel = "Next Round",
  onNextRound,
  onBackToLobby,
}: RoundFooterControlsProps) {
  if (!isHost) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 py-3.5 text-center text-sm font-bold text-slate-300">
          Waiting for Host to start next round or return to lobby...
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 px-4 py-3 backdrop-blur-md">
      <div className="mx-auto flex max-w-md gap-2.5">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => void onBackToLobby()}
          className="flex min-h-[52px] flex-1 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-bold text-slate-200 transition active:scale-[0.98] disabled:opacity-50"
        >
          Back to Lobby
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => void onNextRound()}
          className="flex min-h-[52px] flex-[1.5] items-center justify-center rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-base font-black text-slate-950 shadow-lg shadow-orange-500/20 transition active:scale-[0.98] disabled:opacity-50"
        >
          {isSubmitting ? "Loading..." : nextLabel}
        </button>
      </div>
    </div>
  );
}
