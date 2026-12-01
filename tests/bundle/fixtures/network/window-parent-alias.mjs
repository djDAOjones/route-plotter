// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the window holding the player reached as a property of the window and kept under another name, then asked to open a page).
export const open = (url) => { const holder = window.parent; holder.open(url); holder.focus(); };
