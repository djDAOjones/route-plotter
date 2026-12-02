// A planted fault for tests/bundle/no-network.test.mjs: a player entry that makes one kind of network request (the document reached from a handed-in element, then written to).
export const write = (element, html) => element.ownerDocument.write(html);
