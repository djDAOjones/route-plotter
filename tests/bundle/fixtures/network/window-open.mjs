// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (window.open).
export const pop = (url) => window.open(url);
