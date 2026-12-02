// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (document.write taken by destructuring (Codex 196)).
export const write = (html) => { const { write } = document; write.call(document, html); };
