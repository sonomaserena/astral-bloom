import {useEffect,useState,type CSSProperties} from 'react';
import {Link} from 'react-router-dom';
import {art,alt,districts,specimens} from '../content/example';
import './wild-grove.css';
const grove=districts.find(d=>d.id==='wild-grove')!;
const motes=[[8,57,12,-2],[18,37,16,-9],[31,64,13,-5],[38,19,18,-11],[48,49,15,-6],[59,32,17,-13],[68,66,12,-8],[79,23,19,-4],[88,54,14,-10],[94,36,17,-6],[27,79,15,-12],[73,82,18,-7]];
export default function WildGrove(){
 const [motion,setMotion]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{const mq=window.matchMedia('(prefers-reduced-motion: reduce)');const changed=()=>{if(mq.matches)setMotion(false)};mq.addEventListener('change',changed);return()=>mq.removeEventListener('change',changed)},[]);
 const source=art('AB-DST-WG-001','large');
 return <article className="wg-district" data-motion={motion?'on':'off'}>
  <div className="wg-top"><Link className="back" to="/example">← Back to garden</Link><span>II / THE CRIMSON LABYRINTH</span><button className="wg-motion" aria-pressed={motion} onClick={()=>setMotion(x=>!x)}>Ambient motion <span aria-hidden="true">{motion?'On':'Off'}</span></button></div>
  <div className="wg-stage">
   <div className="wg-scene" style={{'--scene':`url("${source}")`} as CSSProperties}>
    {failed?<div className="wg-fallback">{alt('AB-DST-WG-001')} <button onClick={()=>setFailed(false)}>Retry image</button></div>:<><img className="scenic wg-painting" src={source} alt={alt('AB-DST-WG-001')} onError={()=>setFailed(true)} fetchPriority="high" width="1440" height="810"/>
    <div className="wg-atmosphere" aria-hidden="true"><div className="wg-canopy"/><div className="wg-lightshaft"/><div className="wg-lantern left"/><div className="wg-lantern right"/>{motes.map(([x,y,t,delay],i)=><i key={i} className="wg-mote" style={{'--x':x+'%','--y':y+'%','--duration':t+'s','--delay':delay+'s','--size':(i%3+2)+'px'} as CSSProperties}/>)}{[0,1,2].map((i)=><i key={i} className="wg-petal" style={{'--x':(24+i*19)+'%','--delay':(-i*8)+'s','--duration':(23+i*4)+'s'} as CSSProperties}/>)}</div></>}
   </div>
   <div className="wg-caption"><div><p className="wg-kicker"><span aria-hidden="true">✦</span> THE WANDERER'S VIEW</p><h1 tabIndex={-1}>Wild Grove</h1><p className="wg-subtitle">Magnetism · The Evernight Rose</p></div><div className="wg-seal" aria-hidden="true">♀ <span>·</span> ♇</div></div>
  </div>
  <div className="wg-journal"><section className="wg-reading"><p className="wg-kicker">01 / THE LANDMARK</p><h2>{grove.feature}</h2><p>{grove.summary}</p><details><summary>Why is this here?</summary><p className="wg-aspect">{grove.aspect}</p><p>Illustrative aspect; no real birth records used. Direction, orb and certainty are not calculated for this example.</p><p>{grove.summary}</p></details></section>
  <aside className="wg-note"><img src={art('AB-KPR-AST-002')} alt={alt('AB-KPR-AST-002')} loading="lazy"/><div><p className="wg-kicker">FROM ASTER'S FIELD JOURNAL</p><h2>Aster’s field note</h2><p>“{grove.note}”</p></div></aside></div>
  <section className="wg-collection"><p className="wg-kicker">02 / THE HERBARIUM</p><h2>Related specimens</h2><div className="wg-specimens">{specimens.filter(s=>(grove.specimens as readonly string[]).includes(s.id)).map(s=><Link key={s.id} to={'/example/herbarium#'+s.id}><img src={art(s.id)} alt="" loading="lazy"/><span><strong>{s.name}</strong><small>{s.planet}</small></span></Link>)}</div></section>
  <Link className="button wg-return" to="/example">Return to garden</Link>
 </article>
}
