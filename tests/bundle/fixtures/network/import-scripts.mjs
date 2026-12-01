// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (importScripts, inside a worker).
export const load = (url) => importScripts(url);
