// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the global open, called bare with optional chaining).
export const pop = (url) => open?.(url);
