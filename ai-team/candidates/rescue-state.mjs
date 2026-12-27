// Candidate from AI run 52151666114, hardened during manual review.
// Not yet integrated into campaign.
export function rescueTransition(state, event) {
  const transitions = {
    stranded: {secure_ladder:'secured_ladder',secure_latch:'secured_latch'},
    secured_ladder: {begin_evacuation:'evacuating',abort:'stranded'},
    secured_latch: {begin_evacuation:'evacuating',abort:'stranded'},
    evacuating: {arrive_safe:'safe',abort:'stranded'},
    safe: {}
  };
  if (typeof state !== 'string' || !Object.hasOwn(transitions,state)) return null;
  if (typeof event !== 'string' || !Object.hasOwn(transitions[state],event)) return state;
  return transitions[state][event];
}
