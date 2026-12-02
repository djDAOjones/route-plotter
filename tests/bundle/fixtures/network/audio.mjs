// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a sound loaded by an Audio of its own).
export const sound = (url) => new Audio(url);
