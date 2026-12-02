// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (document.write through optional chaining (Codex 196)).
export const write = (html) => document?.write(html);
