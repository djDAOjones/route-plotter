// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a Worker, whose script is loaded by URL).
export const work = (url) => new Worker(url);
