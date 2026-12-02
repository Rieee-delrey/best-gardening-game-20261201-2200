// Verdant Vale v2 — villager orders: the market that pays half again.
// Three villagers each want a few of one crop. Harvesting that crop
// fills their order a piece at a time; a filled order pays at once and
// a fresh order takes its place, so there is always a reason to plant
// one more row of what somebody asked for.

import {
  VILLAGERS, ORDER_MIN, ORDER_MAX, ORDER_PAY_MULT, CROPS,
} from './config.js';
import { seasonIndex, bedOf } from './state.js';
import { sellPrice } from './garden.js';

// A fresh order for villager i: a crop from their list, 2-4 of them.
export function newOrder(state, villagerIndex, random = Math.random) {
  const villager = VILLAGERS[villagerIndex % VILLAGERS.length];
  const crop = villager.wants[Math.floor(random() * villager.wants.length)];
  const want = ORDER_MIN + Math.floor(random() * (ORDER_MAX - ORDER_MIN + 1));
  return {
    villager: villager.name,
    colour: villager.colour,
    crop,
    want,
    have: 0,
    reward: 0, // priced when the order is made, from the day's market
  };
}

// Price an order from the day's market, then keep it fixed: the reward
// on the panel is the reward the player gets, whatever the season does.
export function priceOrder(state, order) {
  const each = sellPrice(state, order.crop);
  order.reward = Math.round(order.want * each * ORDER_PAY_MULT);
  return order;
}

// Fill orders from a harvest: every crop of the matching kind counts.
// Returns the list of orders that completed on this harvest, already
// paid and replaced, so the caller only has to announce them.
export function fillOrders(state, cropId, count = 1) {
  const done = [];
  for (let i = 0; i < state.orders.length; i++) {
    const order = state.orders[i];
    if (order.crop !== cropId || order.have >= order.want) continue;
    order.have = Math.min(order.want, order.have + count);
    if (order.have >= order.want) {
      if (!order.reward) priceOrder(state, order);
      state.coins += order.reward;
      state.ordersFilled += 1;
      done.push(order);
      // A fresh order from the same villager takes its place.
      const fresh = priceOrder(state, newOrder(state, i, state.random));
      state.orders[i] = fresh;
    }
  }
  return done;
}

// The season's favoured crop, for the orders panel hint. Kept here so
// the panel and the pricing agree on which crop the season rewards.
export function seasonHint(day) {
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
  return seasons[seasonIndex(day)];
}

// How many plots in this bed hold a scarecrow: a guarded bed never
// catches aphids, and the render uses the count for its scarecrow.
export function bedGuarded(state, bed) {
  return state.plots.some((p, i) => bedOf(i) === bed && p.scarecrow);
}
