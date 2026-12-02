// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a page opened through a handed-in frame's window).
export const open = (frame, url) => frame.contentWindow.open(url);
