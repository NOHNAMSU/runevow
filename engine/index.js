'use strict';
const createKits = require('./kits');
const createRules = require('./rules');
const createDuelClass = require('./duel');

// No DOM, network, storage or clock. Inject a repeatable draw stream for replays.
module.exports = function createCombat(random = Math.random) {
  if (typeof random !== 'function') throw new TypeError('Expected a random number source');
  const rules = createRules(createKits(), random);
  return { ...rules, Duel: createDuelClass(rules) };
};
