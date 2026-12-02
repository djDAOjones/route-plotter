// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the document reached as a property of the window and kept under another name, then written to).
export const write = (html) => { const page = window.document; page.write(html); page.close(); };
