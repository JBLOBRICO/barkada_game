"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ClientRoom,
  GameActionPayload,
  MiniGameId,
  RoomApiResponse,
  RoomPostAction,
} from "@/types/game";
import { triggerHaptic } from "@/utils/haptics";

const STORAGE_KEYS = {
  playerId: "bpb_player_id",
  nickname: "bpb_nickname",
  roomCode: "bpb_room_code",
} as const;

const POLL_INTERVAL_MS = 1200;

function generateClientId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `bpb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function useRoomSession() {
  const [playerId, setPlayerId] = useState<string>("");
  const [nickname, setNickname] = useState<string>("");
  const [room, setRoom] = useState<ClientRoom | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [isRecovering, setIsRecovering] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pollingInFlight = useRef<boolean>(false);
  const prevStateSignature = useRef<string>("");

  const persistIdentity = useCallback(
    (id: string, name: string, code: string | null) => {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(STORAGE_KEYS.playerId, id);
      window.localStorage.setItem(STORAGE_KEYS.nickname, name);
      if (code) {
        window.localStorage.setItem(STORAGE_KEYS.roomCode, code);
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.roomCode);
      }
    },
    []
  );

  const applyRoomResponse = useCallback(
    (data: RoomApiResponse, activeId: string) => {
      if (!data.room) return;
      setServerOffsetMs(data.room.serverTime - Date.now());
      setRoom(data.room);

      const gs = data.room.gameState;
      const sig = gs
        ? `${gs.gameId}:${gs.round}:${gs.phase}:${
            gs.gameId === "hot_potato" ? gs.holderId : ""
          }:${gs.gameId === "buzzer_trivia" ? gs.buzzedPlayerId ?? "" : ""}:${
            gs.gameId === "snakes_ladders" ? gs.currentTurnIndex : ""
          }`
        : `lobby:${data.room.selectedGame}`;

      if (prevStateSignature.current && prevStateSignature.current !== sig && gs) {
        if (gs.gameId === "hot_potato" && gs.phase === "exploded") {
          triggerHaptic("boom");
        } else if (gs.gameId === "hot_potato" && gs.holderId === activeId) {
          triggerHaptic("alert");
        } else if (gs.gameId === "buzzer_trivia" && gs.buzzedPlayerId === activeId) {
          triggerHaptic("buzz");
        } else if (
          gs.gameId === "snakes_ladders" &&
          gs.phase === "rolling" &&
          gs.turnOrder[gs.currentTurnIndex] === activeId
        ) {
          triggerHaptic("alert");
        } else if (gs.phase === "reveal" || gs.phase === "finished") {
          triggerHaptic("success");
        }
      }
      prevStateSignature.current = sig;
    },
    []
  );

  const fetchRoomState = useCallback(
    async (code: string, activePlayerId: string, silent = true) => {
      if (pollingInFlight.current) return;
      pollingInFlight.current = true;
      try {
        const res = await fetch(
          `/api/room?code=${encodeURIComponent(code)}&playerId=${encodeURIComponent(
            activePlayerId
          )}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as RoomApiResponse;
        if (!res.ok || !data.ok || !data.room) {
          if (res.status === 404) {
            setRoom(null);
            if (typeof window !== "undefined") {
              window.localStorage.removeItem(STORAGE_KEYS.roomCode);
            }
            setError(
              data.error ?? "Room ended or expired. Create or join a room."
            );
          } else if (!silent) {
            setError(data.error ?? "Unable to sync room.");
          }
          return;
        }
        applyRoomResponse(data, activePlayerId);
      } catch {
        if (!silent) {
          setError("Connection hiccup while syncing room.");
        }
      } finally {
        pollingInFlight.current = false;
      }
    },
    [applyRoomResponse]
  );

  // Initial identity & room recovery from localStorage
  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      await Promise.resolve();
      if (cancelled || typeof window === "undefined") return;

      let storedId = window.localStorage.getItem(STORAGE_KEYS.playerId) ?? "";
      if (!storedId) {
        storedId = generateClientId();
        window.localStorage.setItem(STORAGE_KEYS.playerId, storedId);
      }
      const storedName = window.localStorage.getItem(STORAGE_KEYS.nickname) ?? "";
      const storedCode = window.localStorage.getItem(STORAGE_KEYS.roomCode) ?? "";

      setPlayerId(storedId);
      setNickname(storedName);

      if (storedCode.length === 4 && storedId) {
        await fetchRoomState(storedCode, storedId, true);
      }
      if (!cancelled) {
        setIsRecovering(false);
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [fetchRoomState]);

  // Clean ~1.2s polling while inside a room + immediate sync on screen unlock
  useEffect(() => {
    if (!room?.code || !playerId) return;

    const code = room.code;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchRoomState(code, playerId, true);
      }
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void fetchRoomState(code, playerId, true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [room?.code, playerId, fetchRoomState]);

  const postAction = useCallback(
    async (
      payload: RoomPostAction,
      hapticOnSuccess?: "tap" | "buzz" | "success"
    ): Promise<boolean> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as RoomApiResponse;
        if (!res.ok || !data.ok) {
          setError(data.error ?? "Action failed.");
          if (res.status === 404) {
            setRoom(null);
            if (typeof window !== "undefined") {
              window.localStorage.removeItem(STORAGE_KEYS.roomCode);
            }
          }
          return false;
        }

        const resolvedPlayerId = data.playerId ?? playerId;
        if (resolvedPlayerId && resolvedPlayerId !== playerId) {
          setPlayerId(resolvedPlayerId);
        }

        if (data.room) {
          applyRoomResponse(data, resolvedPlayerId);
        }
        if (hapticOnSuccess) {
          triggerHaptic(hapticOnSuccess);
        }
        return true;
      } catch {
        setError("Network error. Check your connection and try again.");
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [applyRoomResponse, playerId]
  );

  const createRoom = useCallback(
    async (inputNickname: string): Promise<boolean> => {
      const trimmed = inputNickname.trim();
      const activeId = playerId || generateClientId();
      setNickname(trimmed);
      setPlayerId(activeId);

      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "create_room",
            nickname: trimmed,
            playerId: activeId,
          }),
        });
        const data = (await res.json()) as RoomApiResponse;
        if (!res.ok || !data.ok || !data.room || !data.playerId) {
          setError(data.error ?? "Could not create room.");
          return false;
        }
        persistIdentity(data.playerId, trimmed, data.room.code);
        setPlayerId(data.playerId);
        applyRoomResponse(data, data.playerId);
        triggerHaptic("success");
        return true;
      } catch {
        setError("Network error creating room.");
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [applyRoomResponse, persistIdentity, playerId]
  );

  const joinRoom = useCallback(
    async (code: string, inputNickname: string): Promise<boolean> => {
      const trimmed = inputNickname.trim();
      const cleanCode = code.trim().toUpperCase();
      const activeId = playerId || generateClientId();
      setNickname(trimmed);
      setPlayerId(activeId);

      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "join_room",
            code: cleanCode,
            nickname: trimmed,
            playerId: activeId,
          }),
        });
        const data = (await res.json()) as RoomApiResponse;
        if (!res.ok || !data.ok || !data.room || !data.playerId) {
          setError(data.error ?? "Could not join room.");
          return false;
        }
        persistIdentity(data.playerId, trimmed, data.room.code);
        setPlayerId(data.playerId);
        applyRoomResponse(data, data.playerId);
        triggerHaptic("success");
        return true;
      } catch {
        setError("Network error joining room.");
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [applyRoomResponse, persistIdentity, playerId]
  );

  const leaveRoom = useCallback(async () => {
    if (room && playerId) {
      await postAction({
        action: "leave_room",
        code: room.code,
        playerId,
      });
    }
    setRoom(null);
    prevStateSignature.current = "";
    persistIdentity(playerId, nickname, null);
    triggerHaptic("tap");
  }, [nickname, persistIdentity, playerId, postAction, room]);

  const selectGame = useCallback(
    async (gameId: MiniGameId) => {
      if (!room || !playerId) return;
      await postAction(
        { action: "select_game", code: room.code, playerId, gameId },
        "tap"
      );
    },
    [playerId, postAction, room]
  );

  const startGame = useCallback(
    async (gameId?: MiniGameId) => {
      if (!room || !playerId) return;
      await postAction(
        { action: "start_game", code: room.code, playerId, gameId },
        "success"
      );
    },
    [playerId, postAction, room]
  );

  const nextRound = useCallback(async () => {
    if (!room || !playerId) return;
    await postAction(
      { action: "next_round", code: room.code, playerId },
      "tap"
    );
  }, [playerId, postAction, room]);

  const backToLobby = useCallback(async () => {
    if (!room || !playerId) return;
    await postAction(
      { action: "back_to_lobby", code: room.code, playerId },
      "tap"
    );
  }, [playerId, postAction, room]);

  const kickPlayer = useCallback(
    async (targetPlayerId: string) => {
      if (!room || !playerId) return;
      await postAction(
        { action: "kick_player", code: room.code, playerId, targetPlayerId },
        "tap"
      );
    },
    [playerId, postAction, room]
  );

  const resetScores = useCallback(async () => {
    if (!room || !playerId) return;
    await postAction(
      { action: "reset_scores", code: room.code, playerId },
      "tap"
    );
  }, [playerId, postAction, room]);

  const sendGameAction = useCallback(
    async (
      payload: GameActionPayload,
      haptic: "tap" | "buzz" | "success" = "tap"
    ): Promise<boolean> => {
      if (!room || !playerId) return false;
      return postAction(
        { action: "game_action", code: room.code, playerId, payload },
        haptic
      );
    },
    [playerId, postAction, room]
  );

  return {
    playerId,
    nickname,
    room,
    serverOffsetMs,
    isRecovering,
    isSubmitting,
    error,
    clearError: () => setError(null),
    createRoom,
    joinRoom,
    leaveRoom,
    selectGame,
    startGame,
    nextRound,
    backToLobby,
    kickPlayer,
    resetScores,
    sendGameAction,
  };
}
