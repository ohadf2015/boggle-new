/**
 * How every page dials the game server: a web socket first, then plain requests.
 * Some school, office and phone networks block web sockets, and without
 * `tryAllTransports` socket.io never moves on to the second name in the list.
 */
export const SOCKET_TRANSPORTS = {
  transports: ['websocket', 'polling'] as string[],
  tryAllTransports: true,
};
