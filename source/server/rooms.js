// Optional simple room manager. It is not used by the default game loop.
export class Rooms {
  constructor() { this.rooms = new Map(); }
  join(roomId, playerId) {
    if (!this.rooms.has(roomId)) this.rooms.set(roomId, new Set());
    this.rooms.get(roomId).add(playerId);
  }
  leave(roomId, playerId) {
    if (!this.rooms.has(roomId)) return;
    const s = this.rooms.get(roomId); s.delete(playerId);
    if (s.size === 0) this.rooms.delete(roomId);
  }
  peers(roomId) { return Array.from(this.rooms.get(roomId) || []); }
}
