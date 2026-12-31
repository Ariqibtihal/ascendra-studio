// The public detector must not carry pictures of streamers or phones.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {html,version} from '../spikes/001-ranked/build.mjs';
const encode=path=>readFileSync(path).toString('base64');
assert.ok(html.includes(encode('spikes/001-ranked/ranks.png')));
const rest=html.replace(encode('spikes/001-ranked/ranks.png'),'');
// How PNG, JPEG, WebP and GIF begin. The reference numbers may contain the same letters further on.
assert.equal(rest.match(/["'`,](iVBOR|\/9j\/|UklGR|R0lGOD)/),null);
assert.match(version,/^[0-9a-f]{8}$/);assert.ok(html.includes(`const version='${version}'`));
