// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a service worker registered by URL).
export const register = (url) => navigator.serviceWorker.register(url);
