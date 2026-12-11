'use client';

/**
 * PLAY WITH FRIENDS: one tap makes a PRIVATE room in the player's own language
 * and puts them in its lobby, where the invite link is the primary action
 * (HostPreGameView: `invitePrimary` for private rooms). Settings stay editable
 * there; the full create sheet is still one quiet link away on the entry.
 *
 * The name comes from the same place Quick Play takes it, so a guest keeps ONE
 * identity across every entry path (pitfall class 3).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getOrCreateStoredUsername } from '@/utils/profileStorage';
import type { Language } from '@/shared/types/game';
import type { MultiplayerFlowProps } from '../MultiplayerFlow';
import { generateGameCode } from '../useQuickPlay';
import { defaultRoomName } from './defaultRoomName';

/** handleJoin has early returns that never flip isJoining (socket down): never leave the card spinning. */
const PENDING_FALLBACK_MS = 8000;

export interface FriendsRoomInput {
  handleJoin: MultiplayerFlowProps['handleJoin'];
  isJoining: boolean;
  isAuthenticated: boolean;
  displayName: string;
  defaultLanguage: Language;
  setGameCode: (code: string) => void;
  setUsername: (name: string) => void;
  setRoomName: (name: string) => void;
  setHostUsername: (name: string) => void;
  cgShowInvite: (gameCode: string) => void;
  /** The full create sheet: the fallback when a signed-in player has no name to host with yet. */
  openCreate: () => void;
}

export function useFriendsRoom({
  handleJoin, isJoining, isAuthenticated, displayName, defaultLanguage,
  setGameCode, setUsername, setRoomName, setHostUsername, cgShowInvite, openCreate,
}: FriendsRoomInput) {
  const { t } = useLanguage();
  const [isFriendsPending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasJoining = useRef(isJoining);

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setPending(false);
  }, []);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // The join settled (isJoining true → false): success left the entry, failure re-arms the card.
  useEffect(() => {
    if (wasJoining.current && !isJoining) clear();
    wasJoining.current = isJoining;
  }, [isJoining, clear]);

  const handlePlayWithFriends = useCallback(() => {
    if (isJoining || isFriendsPending) return;
    if (isAuthenticated && !displayName) {
      openCreate();
      return;
    }
    const host = isAuthenticated
      ? displayName
      : getOrCreateStoredUsername(defaultLanguage) || `Player${Math.floor(Math.random() * 1000)}`;
    const gameCode = generateGameCode();
    const roomName = defaultRoomName(t, host);

    setPending(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPending(false), PENDING_FALLBACK_MS);

    setGameCode(gameCode);
    setRoomName(roomName);
    setHostUsername(host);
    setUsername(host);
    handleJoin(true, defaultLanguage, gameCode, roomName, host, { visibility: 'private' });
    // On CrazyGames the platform's own invite button carries the room too.
    cgShowInvite(gameCode);
  }, [isJoining, isFriendsPending, isAuthenticated, displayName, defaultLanguage, t, openCreate, handleJoin, setGameCode, setRoomName, setHostUsername, setUsername, cgShowInvite]);

  return { handlePlayWithFriends, isFriendsPending };
}
