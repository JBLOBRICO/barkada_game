import { NextRequest, NextResponse } from "next/server";
import { GAMES_CATALOG } from "@/data/gameContent";
import { handleGameAction, startMiniGame } from "@/lib/gameEngine";
import {
  createRoom,
  getRoom,
  joinOrRecoverPlayer,
  normalizeRoomCode,
  removePlayerFromRoom,
  sanitizeNickname,
  sanitizeRoomForPlayer,
  touchPlayer,
} from "@/lib/roomStore";
import type { MiniGameId, RoomApiResponse, RoomPostAction } from "@/types/game";

const VALID_GAME_IDS = new Set<MiniGameId>(GAMES_CATALOG.map((g) => g.id));

function jsonResponse(body: RoomApiResponse, status = 200): NextResponse<RoomApiResponse> {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawCode = searchParams.get("code") ?? "";
  const playerId = (searchParams.get("playerId") ?? "").trim();

  const code = normalizeRoomCode(rawCode);
  if (code.length !== 4) {
    return jsonResponse({ ok: false, error: "Invalid 4-character room code." }, 400);
  }
  if (!playerId) {
    return jsonResponse({ ok: false, error: "Missing playerId." }, 400);
  }

  const room = getRoom(code);
  if (!room) {
    return jsonResponse(
      {
        ok: false,
        error: "Room not found. It may have expired or reset.",
      },
      404
    );
  }

  const found = touchPlayer(room, playerId);
  if (!found) {
    return jsonResponse(
      {
        ok: false,
        error: "You are not currently in this room.",
      },
      404
    );
  }

  return jsonResponse({
    ok: true,
    room: sanitizeRoomForPlayer(room, playerId),
    playerId,
  });
}

export async function POST(request: NextRequest) {
  let body: RoomPostAction;
  try {
    body = (await request.json()) as RoomPostAction;
  } catch {
    return jsonResponse({ ok: false, error: "Malformed JSON request body." }, 400);
  }

  if (!body || typeof body !== "object" || typeof body.action !== "string") {
    return jsonResponse({ ok: false, error: "Invalid action payload." }, 400);
  }

  if (body.action === "create_room") {
    const nickname = sanitizeNickname(body.nickname ?? "");
    if (!nickname) {
      return jsonResponse({ ok: false, error: "Enter a nickname first." }, 400);
    }
    const { room, playerId } = createRoom(nickname, body.playerId);
    return jsonResponse(
      {
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      },
      201
    );
  }

  if (body.action === "join_room") {
    const code = normalizeRoomCode(body.code ?? "");
    const nickname = sanitizeNickname(body.nickname ?? "");
    if (code.length !== 4) {
      return jsonResponse({ ok: false, error: "Room code must be 4 characters." }, 400);
    }
    if (!nickname) {
      return jsonResponse({ ok: false, error: "Enter a nickname first." }, 400);
    }
    const room = getRoom(code);
    if (!room) {
      return jsonResponse(
        {
          ok: false,
          error: `Room ${code} was not found.`,
        },
        404
      );
    }
    const { playerId } = joinOrRecoverPlayer(room, nickname, body.playerId);
    return jsonResponse({
      ok: true,
      room: sanitizeRoomForPlayer(room, playerId),
      playerId,
    });
  }

  const code = normalizeRoomCode(body.code ?? "");
  const playerId = (body.playerId ?? "").trim();
  if (code.length !== 4 || !playerId) {
    return jsonResponse({ ok: false, error: "Missing room code or playerId." }, 400);
  }

  const room = getRoom(code);
  if (!room) {
    return jsonResponse(
      {
        ok: false,
        error: "Room not found. It may have expired or reset.",
      },
      404
    );
  }

  const playerExists = touchPlayer(room, playerId);
  if (!playerExists) {
    return jsonResponse(
      {
        ok: false,
        error: "Your session is no longer in this room.",
      },
      403
    );
  }

  const isHost = room.hostId === playerId;
  const now = Date.now();

  switch (body.action) {
    case "leave_room": {
      removePlayerFromRoom(room, playerId);
      return jsonResponse({ ok: true });
    }

    case "select_game": {
      if (!isHost) {
        return jsonResponse({ ok: false, error: "Only the Host can pick a game." }, 403);
      }
      if (!VALID_GAME_IDS.has(body.gameId)) {
        return jsonResponse({ ok: false, error: "Unknown mini-game." }, 400);
      }
      room.selectedGame = body.gameId;
      room.updatedAt = now;
      return jsonResponse({
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      });
    }

    case "start_game": {
      if (!isHost) {
        return jsonResponse({ ok: false, error: "Only the Host can start the game." }, 403);
      }
      const targetGame = body.gameId ?? room.selectedGame;
      if (!VALID_GAME_IDS.has(targetGame)) {
        return jsonResponse({ ok: false, error: "Unknown mini-game." }, 400);
      }
      room.selectedGame = targetGame;
      room.status = "playing";
      room.gameState = startMiniGame(room, targetGame, 1);
      room.updatedAt = now;
      return jsonResponse({
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      });
    }

    case "next_round": {
      if (!isHost) {
        return jsonResponse({ ok: false, error: "Only the Host can start the next round." }, 403);
      }
      const nextRoundNumber = (room.gameState?.round ?? 0) + 1;
      const targetGame = room.gameState?.gameId ?? room.selectedGame;
      room.status = "playing";
      room.gameState = startMiniGame(room, targetGame, nextRoundNumber);
      room.updatedAt = now;
      return jsonResponse({
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      });
    }

    case "back_to_lobby": {
      if (!isHost) {
        return jsonResponse({ ok: false, error: "Only the Host can return to lobby." }, 403);
      }
      room.status = "lobby";
      room.gameState = null;
      room.updatedAt = now;
      return jsonResponse({
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      });
    }

    case "kick_player": {
      if (!isHost) {
        return jsonResponse({ ok: false, error: "Only the Host can remove players." }, 403);
      }
      if (!body.targetPlayerId || body.targetPlayerId === playerId) {
        return jsonResponse({ ok: false, error: "Cannot kick yourself." }, 400);
      }
      removePlayerFromRoom(room, body.targetPlayerId);
      return jsonResponse({
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      });
    }

    case "reset_scores": {
      if (!isHost) {
        return jsonResponse({ ok: false, error: "Only the Host can reset scores." }, 403);
      }
      for (const p of room.players) {
        p.score = 0;
      }
      room.updatedAt = now;
      return jsonResponse({
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      });
    }

    case "game_action": {
      if (!body.payload || typeof body.payload.type !== "string") {
        return jsonResponse({ ok: false, error: "Invalid game action." }, 400);
      }
      const result = handleGameAction(room, playerId, body.payload);
      if (!result.ok) {
        return jsonResponse({ ok: false, error: result.error }, result.status);
      }
      return jsonResponse({
        ok: true,
        room: sanitizeRoomForPlayer(room, playerId),
        playerId,
      });
    }

    default: {
      return jsonResponse({ ok: false, error: "Unsupported action." }, 400);
    }
  }
}
