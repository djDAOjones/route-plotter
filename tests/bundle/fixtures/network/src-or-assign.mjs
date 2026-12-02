// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a URL set on an element by a compound assignment (Codex 196)).
export const show = (img, url) => { img.src ||= url; };
