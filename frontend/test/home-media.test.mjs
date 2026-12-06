import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const home = read('../src/pages/HomePage.jsx');
const media = read('../src/components/HomeMedia.jsx');
test('original hero remains the first slide and belief copy remains', () => {
  assert.match(home, /<HeroSlider><Hero\/><\/HeroSlider>/);
  assert.match(home, /Visibility that makes your <em>business matter\.<\/em>/);
  assert.match(home, /Not just advertising\.<br\/><span>A complete visibility partner\.<\/span>/);
  assert.match(home, /<BeliefVideo\/>/);
});
test('slider has independent controls and reduced motion handling', () => {
  for (const label of ['Previous slide','Next slide','Pause slideshow','Play slideshow','prefers-reduced-motion','visibilitychange']) assert.ok(media.includes(label));
});
test('local video is bundled in public and has an EBML header', () => {
  const file = readFileSync(new URL('../public/media/kandyads-concept-showreel.webm', import.meta.url));
  assert.equal(file.subarray(0,4).toString('hex'), '1a45dfa3');
  assert.ok(file.length > 100000);
  assert.ok(media.includes('/media/kandyads-concept-showreel.webm'));
});
