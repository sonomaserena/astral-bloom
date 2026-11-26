// No browser, dependency, or runner-specific APIs are needed for these checks.
const run=async(api=require('./voices.js'))=>{
 const {preferences,phrase,createPlayer}=api;
 const check=(ok,why)=>{if(!ok)throw Error('voice regression: '+why);};
 check(preferences(null).voices&&preferences({music:false,sfx:true}).voices,'default and legacy audible');
 check(!preferences({music:true,sfx:false}).voices,'legacy quiet stays quiet');
 check(preferences({sfx:false,voices:true}).voices&&!preferences({sfx:true,voices:false}).voices,'explicit independent preference');
 check(preferences({music:false,sfx:true,voices:false}).music===false,'music retained');
 check(preferences(JSON.parse(JSON.stringify(preferences({sfx:false,voices:true})))) .voices,'roundtrip');
 const a=phrase('angler','Hello.'),b=phrase('birdsong','Hello.'),h=phrase('hatchling','Hi!');
 check(a.notes[0].frequency<b.notes[0].frequency&&a.notes[0].type!==b.notes[0].type,'distinct timbre and pitch');
 check(a.notes[1].offset>b.notes[1].offset,'unhurried angler');
 check(JSON.stringify(phrase('birdsong','Hello.',{},1).notes)!==JSON.stringify(b.notes),'melodic variation');
 check(phrase('birdsong','Hello?').notes.at(-1).endFrequency>b.notes.at(-1).endFrequency,'question inflection');
 const fs=['fox','bear','bunny','axolotl'].map(f=>phrase('hatchling','Hi!',{family:f}).notes[0].frequency);
 check(new Set(fs).size===4,'four family pitches');
 check(phrase('hatchling','Hi!',{mood:'sleepy'}).duration>h.duration,'sleepy trill');
 check(phrase('hatchling','Rain!',{mood:'splash'}).notes[1].frequency>h.notes[0].frequency,'splash contour');
 for(const character of ['angler','birdsong','hatchling'])for(let i=0;i<3;i++){
   const p=phrase(character,'A longer line '.repeat(20),{},i);
   check(p.duration<.8&&p.notes.length<=4&&p.notes.every(n=>n.gain<=.11&&n.frequency>=100&&n.endFrequency<1200),'bounded gentle phrase');
 }
 check(phrase('button')===null&&phrase('toString')===null,'unimplemented voices and inherited keys ignored');
 let now=0,enabled=true,visible=true,stops=0,disconnects=0,scheduled=0,resumeResolve;
 const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const ac={state:'running',currentTime:0,createGain:()=>({gain:param(),connect(){},disconnect(){disconnects++;}}),createOscillator:()=>({frequency:param(),connect(){},disconnect(){},start(){scheduled++;},stop(t){if(t===undefined)stops++;}}),resume:()=>new Promise(resolve=>{resumeResolve=()=>{ac.state='running';resolve();};})};
 const output={};
 const player=createPlayer({context:()=>ac,output:()=>output,enabled:()=>enabled,visible:()=>visible,clock:()=>now});
 check(player.play('angler','hello')&&player.snapshot().count===1,'first phrase scheduled');
 check(!player.play('birdsong','hi')&&player.snapshot().count===1,'rapid overlapping request dropped');
 now=200;check(player.play('birdsong','hi')&&stops===a.notes.length&&disconnects>0,'replacement cancels every previous oscillator');
 now=400;check(!player.play('birdsong','hi'),'same phrase debounced');
 const prev=scheduled;enabled=false;player.stop();check(!player.play('hatchling','hi')&&scheduled===prev&&!player.snapshot().active,'mute stops active and blocks future');
 enabled=true;now=1400;ac.state='suspended';check(!player.play('hatchling','wake',{mood:'sleepy'}),'wait for gesture resume');
 enabled=false;player.stop();resumeResolve();await Promise.resolve();check(scheduled===prev,'mute invalidates pending resume');
 enabled=true;now=2200;ac.state='suspended';player.play('hatchling','wake',{mood:'sleepy'});resumeResolve();await Promise.resolve();
 check(player.snapshot().last.mood==='sleepy'&&player.snapshot().count===3,'resume plays once');
 check(player.snapshot().last.character==='hatchling','correct resumed speaker');
 visible=false;player.stop();check(!player.play('angler','bye'),'hidden document blocked');
 visible=true;now=3000;ac.state='suspended';player.play('angler','late');now=3900;resumeResolve();await Promise.resolve();check(player.snapshot().count===3,'expired resume dropped');
 now=4000;ac.state='suspended';player.play('birdsong','hidden');visible=false;player.stop();resumeResolve();await Promise.resolve();check(player.snapshot().count===3,'background cancels pending phrase');
 visible=true;now=5000;ac.state='running';check(player.play('angler','again')&&player.snapshot().last.variant===1,'voice variation advances across conversations');
 const absent=createPlayer({context:()=>null,output:()=>null,enabled:()=>true});check(!absent.play('angler','hi'),'no Web Audio is silent');
 console.log('PASS original voices: profiles, preferences, scheduling, cancellation, mute, resume, expiry');
};
module.exports=run;
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
