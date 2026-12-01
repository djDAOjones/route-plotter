// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (a worklet module loaded by URL).
export const paint = (audio, url) => audio.audioWorklet.addModule(url);
