import assert from 'node:assert/strict';
import {sites,restoreSurvey,investigate,surveyAction,rewardKey} from '../src/temple/survey.js';
const [camp,ruin,tower]=sites;
for(const [a,b] of [[ruin,tower],[tower,ruin]]){
  for(const order of [[camp,a,b],[a,camp,b],[a,b,camp]]){
    let flags=restoreSurvey(null);
    assert(!investigate(flags,null));
    for(const site of order){
      assert(investigate(flags,site));
      assert(!investigate(flags,site));
      flags=restoreSurvey(JSON.parse(JSON.stringify(flags)));
    }
    if(!flags.complete){
      assert.equal(surveyAction(flags,camp),'Spojiť');
      assert(investigate(flags,camp));
    }
    assert(flags.complete);
    assert(sites.every(site=>!investigate(flags,site)));
  }
}
assert(!restoreSurvey({complete:true,camp:true,ruin:1,tower:true}).complete);
assert.notEqual(rewardKey('mara'),rewardKey('adam'));
console.log('PASS six discovery orders, resume, invalid flags, duplicate actions and hero keys');
