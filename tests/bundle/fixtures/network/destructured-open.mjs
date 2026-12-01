// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (window.open taken by destructuring (Codex 196)).
export const pop = (url) => { const { open } = window; open(url); };
