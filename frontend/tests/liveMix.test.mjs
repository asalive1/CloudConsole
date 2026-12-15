import assert from "node:assert/strict";
import test from "node:test";
import { guestOnAir, roomMix } from "../src/liveMix.ts";
import { mergeMixerUpdate } from "../src/mixerUpdates.ts";

test("microphones remain muted until their mixer state is known", () => {
  assert.equal(roomMix("program", null, false, true).muted, true);
  assert.equal(roomMix("cue", null, false, true).muted, true);
});

test("program OFF mutes the mic without disabling its cue", () => {
  const channel = { is_on: false, cue_enabled: true, muted: false, fader: 0.6 };
  assert.deepEqual(roomMix("program", channel, false, true), { muted: true, volume: 60 });
  assert.deepEqual(roomMix("cue", channel, false, true), { muted: false, volume: 60 });
  assert.equal(roomMix("program", { ...channel, is_on: true }, false, true).muted, false);
  assert.equal(roomMix("program", { ...channel, is_on: true }, true, true).muted, true);
  assert.equal(roomMix("program", { ...channel, is_on: true }, false, false).muted, true);
});

test("guest on-air indicator follows program routing and connection", () => {
  const channel = { channel_id: "guest", is_on: false, cue_enabled: true, muted: false, fader: 1, revision: 1 };
  assert.equal(guestOnAir(null, false, true), false);
  assert.equal(guestOnAir(channel, false, true), false);
  const on = mergeMixerUpdate(channel, { channel_id: "guest", is_on: true, revision: 2 });
  assert.equal(guestOnAir(on, false, true), true);
  assert.equal(guestOnAir(on, true, true), false);
  assert.equal(guestOnAir(on, false, false), false);
  assert.equal(guestOnAir({ ...on, muted: true }, false, true), false);
  const off = mergeMixerUpdate(on, { channel_id: "guest", is_on: false, revision: 3 });
  assert.equal(guestOnAir(off, false, true), false);
});
