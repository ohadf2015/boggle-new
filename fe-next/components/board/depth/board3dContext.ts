'use client';

import { createContext, useContext } from 'react';

export interface Board3dView {
  /** The 3D board and its arena are up for this round. */
  on: boolean;
  /** The round is playable: the blocks drop in on this edge. */
  live: boolean;
}

const OFF: Board3dView = { on: false, live: false };
const Board3dContext = createContext<Board3dView>(OFF);

/** Without a provider (every other mode, the classroom) the shared board pieces stay flat. */
export const Board3dProvider = Board3dContext.Provider;

export const useBoard3dView = (): Board3dView => useContext(Board3dContext);
