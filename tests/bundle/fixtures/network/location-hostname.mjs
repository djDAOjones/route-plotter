// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the page sent elsewhere by one part of location (Codex 196)).
export const move = (host) => { location.hostname = host; };
