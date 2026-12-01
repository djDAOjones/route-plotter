// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the top window, named bare, sent to another page).
export const leave = (url) => top.location.assign(url);
