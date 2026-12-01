// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (WebSocket).
export const talk = (url) => new WebSocket(url);
