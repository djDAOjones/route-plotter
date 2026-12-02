// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a URL set on an element by setAttribute).
export const link = (el, url) => el.setAttribute('href', url);
