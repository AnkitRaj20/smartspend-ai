const EventEmitter = require("events");

/**
 * In-process event bus for pushing real-time email import updates to connected clients via SSE.
 * Can be swapped for Redis Pub/Sub when scaling horizontally across multiple backend instances.
 */
class EmailEventBus extends EventEmitter {}

const emailEventBus = new EmailEventBus();
emailEventBus.setMaxListeners(0);

const emitEmailImportEvent = (userId, payload) => {
  if (!userId) return;
  emailEventBus.emit(`user:${userId}`, payload);
};

module.exports = {
  emailEventBus,
  emitEmailImportEvent,
};

