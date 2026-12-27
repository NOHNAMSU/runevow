'use strict';
// Short synthesized cues, activated by the first player input.
let audio;
const cues = {
  "arenaSelect": [
    440,
    720,
    0.14
  ],
  "arenaIncoming": [
    380,
    65,
    0.36
  ],
  "arenaCast": [
    850,
    65,
    0.36
  ],
  "arenaHit": [
    160,
    32,
    0.32
  ],
  "arenaAlert": [
    220,
    480,
    0.48
  ]
};
function sound(name){
  const [from,to,duration]=cues[name];
  if(!audio)return;
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  osc.frequency.setValueAtTime(from,t);
  osc.frequency.exponentialRampToValueAtTime(to,t+duration);
  gain.gain.setValueAtTime(.075,t);
  gain.gain.exponentialRampToValueAtTime(.001,t+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);osc.stop(t+duration);
}
