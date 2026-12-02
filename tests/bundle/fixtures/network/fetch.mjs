// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (fetch()).
export const get = (url) => fetch(url);
