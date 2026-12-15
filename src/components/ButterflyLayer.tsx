import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ScenePointerState } from '../types/scene';
import flowerPerches from '../../public/assets/flower-perches.json';
import { portfolioConfig } from '../config/portfolioConfig';
import '../styles/butterflies.css';

type FlightState = 'FLY' | 'APPROACH' | 'LAND' | 'REST' | 'TAKEOFF';
type PerchType = 'flower' | 'hand' | 'headline' | 'section' | 'card';
type Point = { x: number; y: number; type: PerchType; el?: Element };
type Butterfly = {
  id: string; w: number; h: number; size: number; axis: number;
  x: number; y: number; vx: number; vy: number; angle: number;
  state: FlightState; stateAt: number; stateFor: number; target: Point | null;
  phase: number; perchType: PerchType | null; node: HTMLDivElement | null;
};

const SPRITES = [
  ['bf-large-g', 220, 163, 60, .5], ['bf-low-h', 220, 291, 52, .5],
  ['bf-sky-a', 220, 205, 46, .48], ['bf-sky-c', 220, 277, 44, .48],
  ['bf-mid-e', 220, 179, 42, .38], ['bf-sky-b', 220, 172, 40, .51],
] as const;
const TYPES = portfolioConfig.butterflyPerches.order as PerchType[];
const perchOffset = (type: PerchType) => portfolioConfig.butterflyPerches.offsets[type] ?? {x:0,y:0};
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const log = (b: Butterfly, now: number, next: FlightState, perch?: PerchType | null) => {
  if (b.state === next) return;
  b.state = next; b.stateAt = now;
  const w = window as Window & { __butterflyAudit?: boolean; __butterflyLog?: Array<Record<string, unknown>> };
  if(w.__butterflyAudit)(w.__butterflyLog ??= []).push({ t: Math.round(now), id: b.id, state: next, perch: perch ?? b.perchType });
};

function visiblePoint(el: Element, type: PerchType, x: number, y: number): Point | null {
  const r = el.getBoundingClientRect();
  if (!r.width || r.bottom < -10 || r.top > innerHeight + 10 || r.right < 0 || r.left > innerWidth) return null;
  return { x: Math.max(12, Math.min(innerWidth - 12, x)), y: Math.max(12, Math.min(innerHeight - 12, y)), type, el };
}

export const ButterflyLayer: React.FC<{ pointerRef: React.MutableRefObject<ScenePointerState> }> = ({ pointerRef }) => {
  const nodes = useRef<Record<string, HTMLDivElement | null>>({});
  const sim = useRef<Butterfly[]>([]);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 640px)');
    const make = () => SPRITES.map(([id, w, h, size, axis], i): Butterfly => ({
      id, w, h, size, axis, x: innerWidth * (.14 + i * .14), y: innerHeight * (.24 + (i % 3) * .13),
      vx: rand(-90, 90), vy: rand(-45, 45), angle: rand(-Math.PI, Math.PI), state: 'FLY', stateAt: performance.now(),
      stateFor: rand(1800, 3600), target: null, phase: rand(0, 10), perchType: null, node: nodes.current[id] ?? null,
    }));
    sim.current = make();
    const audit=window as Window & {__butterflyAudit?:boolean;__butterflyLog?:Array<Record<string,unknown>>};
    if(audit.__butterflyAudit)(audit.__butterflyLog??=[]).push(...sim.current.map(b=>({t:Math.round(performance.now()),id:b.id,state:'FLY'})));
    let raf = 0, last = 0, lastAudit = 0, lastPerchScan = 0, typeCursor = 0, lastTap = pointerRef.current.hands.lastTapAt;
    let points: Point[] = [];
    const pickPoints = (now=performance.now()): Point[] => {
      const out: Point[] = [];
      const meadow=document.querySelector('.hero-stage');
      const backdrop=document.querySelector('.backdrop-image') as HTMLImageElement|null;
      if(meadow){const r=meadow.getBoundingClientRect(),iw=backdrop?.naturalWidth||2688,ih=backdrop?.naturalHeight||1512,scale=Math.max(r.width/iw,r.height/ih),bw=iw*scale,bh=ih*scale,left=r.left+(r.width-bw)*.5,top=r.top+(r.height-bh)*.6;
        (flowerPerches as {x:number;y:number;phase:number}[]).forEach(f=>{const o=perchOffset('flower'),sway=Math.sin(now*.002+f.phase/255*Math.PI*2)*3;const p=visiblePoint(meadow,'flower',left+f.x*bw+o.x,top+f.y*bh+sway+o.y);if(p) out.push(p)})}
      document.querySelectorAll('.hero-headline').forEach(el => { const r=el.getBoundingClientRect(),o=perchOffset('headline'); const p=visiblePoint(el,'headline',r.left+r.width/2+o.x,r.top+3+o.y); if(p) out.push(p); });
      document.querySelectorAll('.underground-heading,.archive-heading').forEach(el => { const r=el.getBoundingClientRect(),o=perchOffset('section'); const p=visiblePoint(el,'section',r.left+r.width/2+o.x,r.top+2+o.y); if(p) out.push(p); });
      document.querySelectorAll('.project-card').forEach(el => { const r=el.getBoundingClientRect(),o=perchOffset('card'); const p=visiblePoint(el,'card',r.left+o.x,r.top+o.y); if(p) out.push(p); });
      const h=pointerRef.current.hands;
      const ho=perchOffset('hand');
      if(h.robotTip.x>0) out.push({x:h.robotTip.x+ho.x,y:h.robotTip.y+ho.y,type:'hand'});
      if(h.humanIndexTip.x>0) out.push({x:h.humanIndexTip.x+ho.x,y:h.humanIndexTip.y+ho.y,type:'hand'});
      if(h.robotKnuckle1.x>0) out.push({x:h.robotKnuckle1.x+ho.x,y:h.robotKnuckle1.y+ho.y,type:'hand'});
      if(h.robotKnuckle2.x>0) out.push({x:h.robotKnuckle2.x+ho.x,y:h.robotKnuckle2.y+ho.y,type:'hand'});
      if(h.humanKnuckle.x>0) out.push({x:h.humanKnuckle.x+ho.x,y:h.humanKnuckle.y+ho.y,type:'hand'});
      return out;
    };
    const choose = (points: Point[]) => {
      if (!points.length) return null;
      for (let n=0;n<TYPES.length;n++) {
        const type=TYPES[(typeCursor++)%TYPES.length];
        const matches=points.filter(p=>p.type===type);
        if(matches.length) return matches[Math.floor(Math.random()*matches.length)];
      }
      return points[Math.floor(Math.random()*points.length)];
    };
    const setState = (b: Butterfly, state: FlightState, now: number, perch?: PerchType | null) => {
      log(b, now, state, perch); b.node?.setAttribute('data-state', state.toLowerCase());
    };
    const frame = (time: number) => {
      raf=0;
      if(document.hidden || reduced.matches) return;
      const dt=Math.min(.05,Math.max(0,(time-last)/1000||.016)); last=time;
      const scrollFast=Math.abs(pointerRef.current.scrollVelocity)>3;
      const tapped=pointerRef.current.hands.lastTapAt!==lastTap;
      if(tapped) lastTap=pointerRef.current.hands.lastTapAt;
      if(time-lastPerchScan>500){points=pickPoints(time);lastPerchScan=time}
      for(const b of sim.current){
        if(mobile.matches && Number(SPRITES.findIndex(s=>s[0]===b.id))>=3){if(b.node)b.node.style.opacity='0';continue}else if(b.node)b.node.style.opacity='';
        const age=time-b.stateAt;
        if(b.state==='REST'&&b.target){
          const h=pointerRef.current.hands;
          const ho=perchOffset('hand'),hands:Point[]=[h.robotTip,h.robotKnuckle1,h.robotKnuckle2,h.humanIndexTip,h.humanKnuckle].filter(p=>p.x>0).map(p=>({x:p.x+ho.x,y:p.y+ho.y,type:'hand'}));
          const moving=b.perchType==='hand'?hands.sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0]:b.target.el?points.find(p=>p.el===b.target?.el):points.filter(p=>p.type===b.perchType).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
          if(moving)b.target=moving;
        }
        if((scrollFast||tapped) && (b.state==='REST'||b.state==='LAND')) setState(b,'TAKEOFF',time);
        if(b.state==='FLY'){
          b.angle += Math.sin(time*.0007+b.phase)*dt*.32;
          const speed=Math.max(50,Math.min(140,Math.hypot(b.vx,b.vy)));
          b.vx=Math.cos(b.angle)*speed; b.vy=Math.sin(b.angle)*speed+Math.sin(time*.0014+b.phase)*13;
          b.x+=b.vx*dt; b.y+=b.vy*dt;
          if(b.x<20||b.x>innerWidth-20){b.angle=Math.PI-b.angle;b.vx*=-1} if(b.y<45||b.y>innerHeight-45){b.angle=-b.angle;b.vy*=-1}
          const px=pointerRef.current; if(px.active&&Math.hypot((px.x+1)*innerWidth/2-b.x,(px.y+1)*innerHeight/2-b.y)<95) setState(b,'TAKEOFF',time);
          if(age>b.stateFor){b.target=choose(points);b.stateFor=rand(2000,3800);if(b.target){b.perchType=b.target.type;setState(b,'APPROACH',time,b.target.type)}}
        } else if(b.state==='APPROACH'){
          if(!b.target){setState(b,'FLY',time);continue}
          const dx=b.target.x-b.x,dy=b.target.y-b.y,d=Math.hypot(dx,dy),f=1-Math.exp(-dt*2.5);
          b.x+=dx*f;b.y+=dy*f;b.angle=Math.atan2(dy,dx);
          if(d<9||age>2400){b.x=b.target.x;b.y=b.target.y;setState(b,'LAND',time,b.target.type)}
        } else if(b.state==='LAND'){
          if(age>520){b.stateFor=rand(3000,8500);setState(b,'REST',time,b.perchType)}
        } else if(b.state==='REST'){
          const glide=1-Math.exp(-dt*2.4);b.x+=((b.target?.x??b.x)-b.x)*glide;b.y+=((b.target?.y??b.y)-b.y)*glide;
          if(age>b.stateFor)setState(b,'TAKEOFF',time,b.perchType);
        } else if(b.state==='TAKEOFF'){
          b.vy=-Math.abs(b.vy)-100;b.y+=b.vy*dt;b.x+=b.vx*dt;
          if(age>460){b.angle=rand(-Math.PI,Math.PI);b.vx=Math.cos(b.angle)*rand(50,140);b.vy=Math.sin(b.angle)*rand(50,110);b.stateFor=rand(2000,3800);setState(b,'FLY',time)}
        }
        const rot=Math.max(-25,Math.min(25,b.vx*.12));
        if(b.node)b.node.style.transform=`translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg)`;
      }
      const audit=window as Window & {__butterflyAudit?:boolean;__butterflyPositions?:Array<Record<string,unknown>>};
      if(audit.__butterflyAudit&&time-lastAudit>1000){lastAudit=time;(audit.__butterflyPositions??=[]).push(...sim.current.map(b=>({t:Math.round(time),id:b.id,state:b.state,x:Math.round(b.x),y:Math.round(b.y)})))}
      raf=requestAnimationFrame(frame);
    };
    const start=()=>{if(!document.hidden&&!reduced.matches&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}};
    const stop=()=>{if(raf){cancelAnimationFrame(raf);raf=0}};
    const changeMotion=()=>{if(reduced.matches){stop();sim.current.forEach(b=>{b.node?.setAttribute('data-state','rest');const p=pickPoints().find(x=>x.type==='flower'||x.type==='section');if(p&&b.node)b.node.style.transform=`translate3d(${p.x}px,${p.y}px,0)`})}else start()};
    const visibility=()=>document.hidden?stop():start();
    const click=({clientX,clientY}:PointerEvent)=>{for(const b of sim.current)if(Math.hypot(clientX-b.x,clientY-b.y)<150){b.vx=(b.x-clientX)*2;b.vy=-Math.abs(b.y-clientY)*2-80;setState(b,'TAKEOFF',performance.now())}};
    const resize=()=>{sim.current.forEach(b=>{b.x=Math.min(innerWidth-20,Math.max(20,b.x));b.y=Math.min(innerHeight-40,Math.max(40,b.y))})};
    document.addEventListener('visibilitychange',visibility);addEventListener('resize',resize);addEventListener('pointerdown',click);reduced.addEventListener('change',changeMotion);start();changeMotion();
    return()=>{stop();document.removeEventListener('visibilitychange',visibility);removeEventListener('resize',resize);removeEventListener('pointerdown',click);reduced.removeEventListener('change',changeMotion)};
  },[pointerRef]);
  return createPortal(<div className="butterfly-stage" aria-hidden="true">{SPRITES.map(([id,w,h,size,axis],i)=><div key={id} className="butterfly-parallax-wrap" data-bf-id={id} data-mobile-hide={i>=3?'true':undefined}>
    <div className="butterfly-escape-wrap"><div ref={el=>{nodes.current[id]=el}} className="butterfly-flight-anchor" data-state="fly">
      <div className="butterfly-bob" style={{'--bf-size':`${size}px`,aspectRatio:`${w}/${h}`} as React.CSSProperties}><img className="butterfly-wing-left" src={`/assets/butterflies/${id}-left.webp`} alt="" draggable={false} style={{transformOrigin:`${axis*100}% 50%`}}/><img className="butterfly-wing-right" src={`/assets/butterflies/${id}-right.webp`} alt="" draggable={false} style={{transformOrigin:`${axis*100}% 50%`}}/></div>
    </div></div></div>)}</div>,document.body);
};
