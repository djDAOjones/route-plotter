// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (navigator.sendBeacon).
export const tell = (url, data) => navigator.sendBeacon(url, data);
