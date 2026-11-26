/* Original, nonverbal character phrases. No speech, samples, or external audio.
   Shared by the browser and dependency-free regression checks. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ABVoices=api;
})(globalThis,function(){
  'use strict';
  const profiles={
    angler:{base:185,type:'triangle',gain:.105,step:.165,dur:.135,contours:[[1,.82,1.08],[.88,1.12,.94],[1,.92,.76,1.04]],glide:1.13},
    birdsong:{base:570,type:'sine',gain:.085,step:.108,dur:.093,contours:[[.82,1.14,1.38],[1,1.24,.98,1.32],[.9,1.32,1.12]],glide:1.18},
    hatchling:{base:465,type:'sine',gain:.075,step:.102,dur:.083,contours:[[1,1.23],[.94,1.18,1.06],[1.12,.96,1.28]],glide:1.12}
  };
  const families={fox:1.09,bear:.83,bunny:1.16,axolotl:.98};
  const owns=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  function preferences(raw){
    const p=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
    // A previously muted garden should remain quiet on upgrade. Once saved,
    // Voices is an independent preference and changing Sounds cannot affect it.
    return {...p,music:p.music!==false,sfx:p.sfx!==false,voices:typeof p.voices==='boolean'?p.voices:p.sfx!==false};
  }
  function phrase(character,words='',options={},variant=0){
    const p=owns(profiles,character)?profiles[character]:null;
    if(!p)return null;
    const sleepy=character==='hatchling'&&options.mood==='sleepy';
    const splash=character==='hatchling'&&options.mood==='splash';
    const family=character==='hatchling'&&owns(families,options.family)?families[options.family]:1;
    const contour=sleepy?[1,.83,.73]:splash?[.92,1.28,.95]:p.contours[variant%p.contours.length];
    const question=/[?!？！]\s*$/.test(words),long=words.length>75;
    const speed=sleepy?1.55:splash?.82:1;
    const notes=contour.map((ratio,i)=>{
      const end=i===contour.length-1;
      const f=p.base*family*ratio*(sleepy?.82:1);
      return {offset:i*p.step*speed,duration:p.dur*speed,frequency:f,endFrequency:f*(sleepy?.87:end&&question?1.24:character==='angler'&&i%2?.83:p.glide),gain:p.gain*(end?.78:1)*(sleepy?.65:1),type:p.type};
    });
    // A tiny extra pause for longer lines; never speak every character.
    if(long&&notes.length>2)notes[notes.length-1].offset+=.035;
    return {character,variant,mood:options.mood||'normal',family:options.family||null,notes,duration:Math.max(...notes.map(n=>n.offset+n.duration))};
  }
  function createPlayer({context,output,enabled,visible=()=>true,clock=()=>performance.now()}){
    let active=null,token=0,count=0,last=null,lastKey='',lastAt=-Infinity;
    const variants=Object.create(null);
    function stop(){
      token++;
      if(!active)return;
      const old=active;active=null;
      try{old.bus.disconnect();}catch(e){}
      for(const node of old.nodes){try{node.stop();}catch(e){}}
    }
    function play(character,words='',options={}){
      if(!enabled()||!visible()||!owns(profiles,character))return false;
      const ac=context(),out=output();
      if(!ac||!out||ac.state==='closed')return false;
      const key=JSON.stringify([character,words,options.mood||'',options.family||'']);
      const now=clock();
      if(now-lastAt<130||(key===lastKey&&now-lastAt<1050))return false;
      // Drop rapid requests; never queue a backlog. A distinct utterance can
      // replace a previous phrase, and all scheduled oscillators are cancelled.
      stop();
      const request=token;
      function start(){
        if(request!==token||!enabled()||!visible()||context()!==ac||ac.state!=='running'||clock()-now>700)return false;
        const index=variants[character]||0,plan=phrase(character,words,options,index%profiles[character].contours.length);
        const bus=ac.createGain(),nodes=[];
        const group={bus,nodes};active=group;
        try{
          bus.connect(out);
          const t=ac.currentTime+.025;
          for(const n of plan.notes){
            const at=t+n.offset,end=at+n.duration,osc=ac.createOscillator(),g=ac.createGain();
            nodes.push(osc);
            osc.type=n.type;osc.frequency.setValueAtTime(n.frequency,at);osc.frequency.exponentialRampToValueAtTime(n.endFrequency,end);
            g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(n.gain,at+.014);g.gain.exponentialRampToValueAtTime(.0001,end);
            osc.connect(g);g.connect(bus);
            osc.onended=()=>{try{osc.disconnect();g.disconnect();}catch(e){}const i=nodes.indexOf(osc);if(i>=0)nodes.splice(i,1);if(!nodes.length&&active===group){active=null;try{bus.disconnect();}catch(e){}}};
            osc.start(at);osc.stop(end+.012);
          }
          variants[character]=index+1;count++;lastAt=clock();lastKey=key;
          last={character,variant:plan.variant,mood:plan.mood,family:plan.family,duration:plan.duration};
          return true;
        }catch(e){stop();return false;}
      }
      if(ac.state==='running')return start();
      // The existing gesture unlock can still be resuming on mobile Safari.
      // A pending request expires quickly and is invalidated by mute/navigation.
      try{ac.resume().then(start).catch(()=>{});}catch(e){}
      return false;
    }
    return {play,stop,snapshot:()=>({count,last:last&&{...last},active:!!active})};
  }
  return {preferences,phrase,createPlayer};
});
