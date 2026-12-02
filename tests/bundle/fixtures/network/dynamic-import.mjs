// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (import() of a URL the bundler cannot resolve).
export const load = (url) => import(/* @vite-ignore */ url);
