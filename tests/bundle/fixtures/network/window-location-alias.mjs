// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the location reached as a property of the window and kept under another name, then sent elsewhere).
export const leave = (url) => { const place = window.location; place.assign(url); place.reload(); };
