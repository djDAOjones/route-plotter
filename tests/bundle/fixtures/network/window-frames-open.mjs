// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the window's own frames list, reached as a property of the window, asked to open a page).
export const pop = (url) => window.frames.open(url);
