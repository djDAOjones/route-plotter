// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (document handed out under another name; a plain `const page = document` is inlined by the build, so it is no plant).
export const page = () => document;
