/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

// Lists every request in a Postman collection (v2.0 or v2.1): its folder, method, URL, path params and saved
// examples, and where the collection holds auth, sensitive headers and variables. It reads the file as data only and
// never runs the collection's scripts. It prints variable and header names, never their values.
//
// Usage: node .claude/skills/mock-server/list-requests.mjs <path/to/name.postman_collection.json>

import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node list-requests.mjs <path/to/name.postman_collection.json>');
  process.exit(1);
}

const collection = JSON.parse(readFileSync(file, 'utf8'));
const schema = String(collection.info?.schema ?? '');
const format = schema.includes('v2.1') ? 'v2.1' : schema.includes('v2.0') ? 'v2.0' : 'unknown';
const sensitiveHeader = /authorization|cookie|token|api[-_]?key|secret|session/i;

const urlText = (url) => (typeof url === 'string' ? url : (url?.raw ?? ''));
const urlPath = (url) => {
  if (typeof url === 'string' || !Array.isArray(url?.path)) {
    // A string URL: drop the {{baseUrl}} host and the query.
    return urlText(url)
      .replace(/^\{\{[^}]+\}\}/, '')
      .replace(/^https?:\/\/[^/]+/, '')
      .split('?')[0];
  }
  return '/' + url.path.map((segment) => (typeof segment === 'string' ? segment : (segment.value ?? ''))).join('/');
};
const pathParams = (path) =>
  [...path.matchAll(/\/(?::([\w-]+)|\{\{([\w-]+)\}\})/g)].map((match) => match[1] ?? match[2]);

const requests = [];
const notes = [];

if (collection.auth) notes.push(`collection: auth (${collection.auth.type})`);
for (const variable of collection.variable ?? []) {
  notes.push(`collection: variable {{${variable.key}}}${variable.value ? ' has a value' : ''}`);
}

const walk = (items, folders) => {
  for (const item of items ?? []) {
    const where = [...folders, item.name].join(' / ');
    if (Array.isArray(item.item)) {
      if (item.auth) notes.push(`${where}: auth (${item.auth.type})`);
      walk(item.item, [...folders, item.name]);
      continue;
    }
    const request = typeof item.request === 'string' ? { method: 'GET', url: item.request } : (item.request ?? {});
    if (request.auth) notes.push(`${where}: auth (${request.auth.type})`);
    for (const header of request.header ?? []) {
      if (sensitiveHeader.test(header.key ?? '')) notes.push(`${where}: request header ${header.key}`);
    }
    const responses = item.response ?? [];
    for (const response of responses) {
      for (const header of response.header ?? []) {
        if (sensitiveHeader.test(header.key ?? '')) {
          notes.push(`${where} / example "${response.name}": response header ${header.key}`);
        }
      }
    }
    const path = urlPath(request.url);
    requests.push({
      folder: folders.join(' / ') || '(top level)',
      name: item.name,
      method: (request.method ?? 'GET').toUpperCase(),
      path,
      query: urlText(request.url).includes('?'),
      params: pathParams(path),
      examples: responses.map((response) => `${response.name} (${response.code ?? '?'})`),
    });
  }
};

walk(collection.item, []);

console.log(`Collection: ${collection.info?.name ?? '(no name)'}, format ${format}`);
if (format === 'unknown') {
  console.log('Not a v2.0 or v2.1 collection: ask the user for a Collection v2.1 export.');
}
console.log(
  `${requests.length} requests, ${requests.filter((r) => r.examples.length === 0).length} without examples\n`,
);
console.log('Folder | Request | Method | Path (after {{baseUrl}}) | Query | Params | Examples');
for (const r of requests) {
  console.log(
    [
      r.folder,
      r.name,
      r.method,
      r.path,
      r.query ? 'yes' : '',
      r.params.join(', '),
      r.examples.join(', ') || 'NONE',
    ].join(' | '),
  );
}
console.log('\nTo sanitize (names only, values not shown):');
console.log(
  notes.length ? notes.map((note) => `- ${note}`).join('\n') : '- nothing found by name: still read the example bodies',
);
