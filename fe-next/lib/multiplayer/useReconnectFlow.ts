'use client';

import { useEffect, useState } from 'react';
import { useSocket } from '@/utils/SocketContext';

export interface ReconnectFlowOptions {
  gameCode: string;
  username: string;
  gameActive: boolean;
}

export interface ReconnectFlowApi {
  isReconnecting: boolean;
  reconnectAttempt: number;
  maxReconnectAttempts: number;
  /** True during a planned server restart (deploy) — drives a calm, non-blocking
   *  reconnect banner instead of the full-screen "you went offline" modal. */
  isServerUpdating: boolean;
  showAbortModal: boolean;
  triggerAbort: () => void;
  dismissAbortModal: () => void;
}

/**
 * In-game reconnect UI state. State restoration itself is NOT done here: the
 * socket's `connect` handler (hooks/useMultiplayerSocket.ts onConnect) re-emits
 * `join`, and the server answers with `joined{reconnected}` + `startGame{reconnect}`
 * + `updateLeaderboard`. (A `resume` emit used to live here; no server ever
 * listened to it.)
 */
export function useReconnectFlow(_options: ReconnectFlowOptions): ReconnectFlowApi {
  const { socket, isReconnecting, getReconnectAttempt, maxReconnectAttempts, isServerUpdating } =
    useSocket();
  const [gaveUp, setGaveUp] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!socket) return;
    const handleReconnectFailed = () => setFailed(true);
    // The network coming back redials after the last try, and the game goes on.
    const handleConnect = () => setFailed(false);
    // Only the manager emits this one, never the socket.
    const manager = socket.io;
    manager.on('reconnect_failed', handleReconnectFailed);
    socket.on('connect', handleConnect);
    return () => {
      manager.off('reconnect_failed', handleReconnectFailed);
      socket.off('connect', handleConnect);
    };
  }, [socket]);

  const triggerAbort = () => setGaveUp(true);
  const dismissAbortModal = () => {
    setGaveUp(false);
    setFailed(false);
  };

  return {
    isReconnecting,
    reconnectAttempt: getReconnectAttempt(),
    maxReconnectAttempts,
    isServerUpdating: isServerUpdating ?? false,
    showAbortModal: gaveUp || failed,
    triggerAbort,
    dismissAbortModal,
  };
}
