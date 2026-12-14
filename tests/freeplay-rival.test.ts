import {test} from 'node:test';import assert from 'node:assert/strict';import {bootGame} from './helpers/game-harness.ts';
import {cityIndexOf} from '../src/levels.ts';import {emptyPermanent,KAIJU,PERMANENT_KEY} from '../src/campaign.ts';
// Free Play's rival defaults to the city's own (Paris: Myrmex), follows a change of city, and can still be picked by hand.
test('Free Play rival defaults to the chosen city\'s boss',async()=>{
 const p={...emptyPermanent(),unlocked:[...KAIJU],conquered:['sfo','nyc','mex','par']},h=await bootGame(.75,new Map([[PERMANENT_KEY,JSON.stringify(p)]]));
 try{h.click('#freeplay');assert.equal(h.state().freeChoice.boss,'Kaiban','San Francisco opens with its own rival');
  h.node('#free-city').value=String(cityIndexOf('par'));h.callbacks.get('#free-city:change')!();assert.equal(h.state().freeChoice.boss,'Myrmex','switching to Paris switches the rival to Myrmex');
  h.node('#free-kaiju').value='Belial';h.node('#free-city').value=String(cityIndexOf('par'));h.node('#free-block').value='8';h.node('#free-boss').value='Myrmex';h.click('#free-start');h.step(2);
  assert.equal(h.state().blockName,'Tour Eiffel');assert.equal(h.state().bossName,'Myrmex');
 }finally{h.cleanup();}
});
