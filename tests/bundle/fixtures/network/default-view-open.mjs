// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a page opened through the document's window).
export const open = (url) => document.defaultView.open(url);
