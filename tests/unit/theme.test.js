import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSION_THEMES, NEUTRAL_THEME_CLASS, themeClass, themeForMission, themeName } from '../../js/theme.js';

const PLANET_NAMES = ['contact', 'translation', 'heist', 'memory', 'destination'];

test('themes are total and aligned with planet palette names for missions 1 to 5', () => {
  assert.equal(MISSION_THEMES.length, 5);
  for (let n = 1; n <= 5; n += 1) {
    assert.equal(themeForMission(n).number, n);
    assert.equal(themeName(n), PLANET_NAMES[n - 1]);
    assert.equal(themeClass(n), `theme-mission-${n}`);
  }
  assert.equal(new Set(MISSION_THEMES.map((t) => t.className)).size, 5);
});

test('invalid mission numbers map to the neutral theme', () => {
  for (const bad of [0, 6, -1, 1.5, NaN, Infinity, '1', null, undefined, {}, []]) {
    assert.equal(themeForMission(bad), null);
    assert.equal(themeClass(bad), NEUTRAL_THEME_CLASS);
    assert.equal(themeName(bad), 'neutral');
  }
});
