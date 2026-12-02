// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the window's frames list, named bare with optional chaining, sent to another page).
export const leave = (url) => frames?.location.assign(url);
