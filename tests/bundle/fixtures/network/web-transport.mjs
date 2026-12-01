// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (WebTransport).
export const carry = (url) => new WebTransport(url);
