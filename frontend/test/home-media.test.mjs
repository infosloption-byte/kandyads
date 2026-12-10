import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const home = read('../src/pages/HomePage.jsx');
const media = read('../src/components/HomeMedia.jsx');
const css = read('../src/styles/home-media.css');
test('original hero remains the first slide and belief heading remains', () => {
  assert.match(home, /<HeroSlider><Hero\/><\/HeroSlider>/);
  assert.ok(home.includes('Visibility that makes your '));
  assert.ok(home.includes('business matter.'));
  assert.ok(home.includes('Not just advertising.'));
  assert.ok(home.includes('A complete visibility partner.'));
  assert.match(home, /<BeliefVideo\/>/);
  assert.ok(!home.includes('When a customer sees your sign'));
  assert.ok(!media.includes('<figcaption>'));
});
test('slider has independent controls and reduced motion handling', () => {
  for (const label of ['Previous slide','Next slide','Pause slideshow','Play slideshow','visibilitychange']) assert.ok(media.includes(label));
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.match(media, /const \[playing, setPlaying\] = useState\(true\)/);
  assert.match(media, /const SLIDE_INTERVAL = 6000/);
  assert.ok(!media.includes('onMouseEnter'));
  assert.match(media, /const select = index => setActive/);
  assert.match(css, /\.home-slider-controls\{position:absolute/);
  assert.match(css, /\.home-hero-slider ~ \.belief \.belief-grid/);
});
test('local video is bundled in public and has an EBML header', () => {
  const file = readFileSync(new URL('../public/media/kandyads-concept-showreel.webm', import.meta.url));
  assert.equal(file.subarray(0,4).toString('hex'), '1a45dfa3');
  assert.ok(file.length > 100000);
  assert.ok(media.includes('/media/kandyads-concept-showreel.webm'));
});

test('homepage video and poster overrides are enabled without enabling static marketing copy',()=>{
 const provider=read('../src/data/website-content.jsx');
 const guard=provider.split('\n').find(line=>line.includes('return fallback;')&&line.includes('HomePage'));
 assert.ok(guard);
 const permits=Function('key','const fallback=false;'+guard+';return true;');
 for(const key of ['home.video.url','home.video.poster','home.HomePage.copy.02'])assert.equal(permits(key),true,key);
 assert.equal(permits('home.HomePage.copy.12'),false);
 assert.match(media,/cms\("home\.video\.url", "\/media\/kandyads-concept-showreel\.webm"\)/);
 assert.match(media,/cms\("home\.video\.poster", signage\)/);
 assert.ok(media.includes('key={videoUrl}'));
});
