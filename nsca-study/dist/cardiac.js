(() => {
  'use strict';
  const clamp = x => Math.max(0, Math.min(1, x));
  function smooth(t) {
    const x = clamp(t);
    return x*x*(3-2*x);
  }

  // Coordinates refer to the local BodyParts3D atlas. Use the same continuous
  // field for walls, surface vessels and paths to keep their junctions together.
  const longAxis = [.56,-.64,.52];
  function strokes([x,y,z]) {
    const [a,b,c] = longAxis;
    const u=x-.033, v=y-6.19, w=z-.142;
    const length = a*u+b*v+c*w;
    const ventricle = smooth((length+.10)/.21);
    const attached = smooth((6.45-y)/.20) * smooth((y-5.74)/.23);
    const atrium = (1-ventricle)*attached;
    const twist = .18*(clamp(length/.4)-.47);
    // Radial shortening, slight twist, and basal movement toward the apex.
    const base = attached*.044*(1-clamp(length/.47));
    const radial = -.14*ventricle*attached;
    const rotate = twist*ventricle*attached;
    const left = smooth((x+.06)/.135);
    return [
      -.14*atrium*(x-(-.075+.185*left)),
      -.14*atrium*(y-6.175),
      -.14*atrium*(z-(.19-.14*left)),
      radial*(u-length*a) + a*base + rotate*(b*w-c*v),
      radial*(v-length*b) + b*base + rotate*(c*u-a*w),
      radial*(w-length*c) + c*base + rotate*(a*v-b*u)
    ];
  }

  // Precompute soft contact shading around the small surface vessels.
  function coronaryShadows(pieces, points) {
    const cell = .014, bins = new Map();
    const key = (x,y,z) => Math.floor(x/cell)+256*Math.floor(y/cell)+65536*Math.floor(z/cell);
    for (const piece of pieces) {
      if (!['coronary','cardiacVeins'].includes(piece.id)) continue;
      for (let i=piece.pointStart;i<piece.pointEnd;i+=6) {
        const id=key(points[i],points[i+1],points[i+2]);
        if(!bins.has(id))bins.set(id,[]);
        bins.get(id).push(i);
      }
    }
    const offsets=[];
    for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)offsets.push(x+y*256+z*65536);
    return (x,y,z)=>{
      const id=key(x,y,z);
      let distance=cell*cell;
      for(const offset of offsets){
        const nearby=bins.get(id+offset);
        if(!nearby)continue;
        for(const i of nearby){
          distance=Math.min(distance,(x-points[i])**2+(y-points[i+1])**2+(z-points[i+2])**2);
        }
      }
      return .29*(1-smooth(Math.sqrt(distance)/cell));
    };
  }

  const colors = {
    myocardium:[.76,.25,.24], atrium:[.67,.29,.38], aorta:[.95,.36,.28],
    pulmonary:[.24,.61,.76], vein:[.28,.44,.71], coronary:[1,.66,.33], cardiacVein:[.28,.52,.66]
  };

  function prepare({points,ranges,materials}) {
    const pieces=ranges.filter(piece=>piece.layer==='cardiac');
    const motion=new Float32Array(pieces.reduce((n,r)=>n+r.pointEnd-r.pointStart,0));
    const shadow=coronaryShadows(pieces,points);
    let offset=0;
    for(const r of pieces){
      r.strokeOffset=offset;
      r.color=colors[r.tissue] || r.color;
      const wall=r.tissue==='atrium'||r.tissue==='myocardium';
      for(let i=r.pointStart;i<r.pointEnd;i+=6,offset+=6){
        const x=points[i],y=points[i+1],z=points[i+2];
        motion.set(strokes([x,y,z]),offset);
        if(!wall)continue;
        materials[i/3]=shadow(x,y,z);
        materials[i/3+1]=180*(y-6.1+.38*x+.3*z) + 4*Math.sin(x*32+z*20);
      }
    }
    return motion;
  }

  const phases=[
    {name:'心室充盈',sample:.16,flow:'静脉 → 心房 → 心室',explanation:'房室瓣开放，血液从心房流入舒张的心室。'},
    {name:'心房收缩',sample:.41,flow:'心房 → 心室',explanation:'左右心房收缩，进一步充盈心室。'},
    {name:'心室射血',sample:.74,flow:'右心室 → 肺动脉 · 左心室 → 主动脉',explanation:'心室收缩，房室瓣关闭。室内压力升高至半月瓣开放，左右心室同时射血。'},
    {name:'心室舒张',sample:.93,flow:'静脉 → 心房（心室暂不进血）',explanation:'半月瓣关闭，心室开始放松。室内压力继续下降，房室瓣随后开放。'}
  ];

  const phaseEnd = {fill:.32, atrial:.46, ejection:.84};
  const ejectionStart = .50;
  function cycle(t, state) {
    state.atrial = smooth((t-.32)/.14)*(1-smooth((t-.46)/.11));
    state.ventricular = t < phaseEnd.atrial
      ? .14*(1-smooth(t/.23))
      : smooth((t-phaseEnd.atrial)/.38)*(1-.86*smooth((t-phaseEnd.ejection)/.16));
    return t < phaseEnd.fill ? 0 : t < phaseEnd.atrial ? 1 : t < phaseEnd.ejection ? 2 : 3;
  }
  // Between the open intervals both valve sets are closed (isovolumetric phases).
  const valveOpen = {
    av: t => t < phaseEnd.atrial + .01,
    sl: t => t >= ejectionStart && t < phaseEnd.ejection
  };

  // Vessel landmarks use the atlas coordinate system. The intrachamber
  // routes are teaching paths projected through the opaque heart wall.
  const RA = [-.075,6.17,.19], RV = [.10,6.04,.315];
  const LA = [.126,6.23,.045], LV = [.27,6.015,.215];
  const fork = [.13,6.41,.136], vein = [.425,6.21,-.15];
  const routes = {
    right: {
      color: {shade:'#174c91', body:'#269bff', crest:'#c8f0ff', text:'#a1e4ff'},
      summary:'经腔静脉回到右心，再由肺动脉流向肺。',
      detail:'上、下腔静脉的血液流入右心房，经三尖瓣进入右心室，再经肺动脉瓣和肺动脉流向肺。',
      chambers:[['右心房',RA,'atrial'],['右心室',RV,'ventricular']],
      vessels:[
        ['return',.025,[[-.08,6.52,.13],[-.08,6.38,.13],RA],'来自上半身'],
        ['return',.025,[[-.08,5.77,.125],[-.075,5.97,.13],RA],'来自下半身'],
        ['fill',.031,[RA,[-.002,6.106,.225],[.05,6.045,.276],RV]],
        ['out',.030,[RV,[.115,6.15,.322],[.12,6.29,.26],[.13,6.39,.219],fork]],
        ['branch',.022,[fork,[.20,6.36,.02],[.295,6.285,-.085],[.376,6.17,-.128]],'至左肺'],
        ['branch',.022,[fork,[-.03,6.372,.031],[-.16,6.328,-.003],[-.272,6.18,-.082]],'至右肺']
      ],
      valves:[['av','fill',[-.002,6.106,.225]],['sl','out',[.115,6.15,.322]]]
    },
    left: {
      color: {shade:'#a0203c', body:'#ff4158', crest:'#ffe0da', text:'#ffb7ae'},
      summary:'经肺静脉回到左心，再由主动脉流向全身。',
      detail:'肺静脉的血液流入左心房，经二尖瓣进入左心室，再经主动脉瓣和主动脉流向全身。',
      chambers:[['左心房',LA,'atrial'],['左心室',LV,'ventricular']],
      vessels:[
        ['return',.023,[vein,[.22,6.222,-.056],LA],'来自肺'],
        ['fill',.031,[LA,[.194,6.137,.108],[.243,6.077,.159],LV]],
        ['out',.031,[LV,[.179,6.084,.18],[.082,6.194,.149],[.038,6.326,.174],[.03,6.438,.176],
          [.066,6.503,.106],[.099,6.519,-.01],[.123,6.474,-.115],[.12,6.414,-.18]],'至全身']
      ],
      valves:[['av','fill',[.194,6.137,.108]],['sl','out',[.082,6.194,.149]]]
    }
  };

  function sampleCurve(nodes){
    const points=[];
    for(let i=0;i<nodes.length-1;i++){
      const p=nodes[i-1]||nodes[i], q=nodes[i], r=nodes[i+1], s=nodes[i+2]||r;
      for(let j=0;j<10;j++){
        const t=j/10, pos=q.map((b,k)=>{
          const a=p[k], c=r[k], d=s[k];
          return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
        });
        points.push([...pos,...strokes(pos)]);
      }
    }
    const end=nodes.at(-1);
    points.push([...end,...strokes(end)]);
    const distances=[0];
    for(let i=1;i<points.length;i++){
      const [x,y,z]=points[i], [px,py,pz]=points[i-1];
      distances.push(distances[i-1]+Math.hypot(x-px,y-py,z-pz));
    }
    return {points, distances, length:distances.at(-1)};
  }

  for(const route of Object.values(routes)){
    route.curves=route.vessels.map(([kind,width,nodes,label])=>({kind,width,label,...sampleCurve(nodes)}));
    const trunk=route.curves.find(curve=>curve.kind==='out').length;
    const branches=route.curves.filter(curve=>curve.kind==='branch');
    route.ejectionLength=trunk+Math.max(0,...branches.map(curve=>curve.length));
    for(const branch of branches)branch.before=trunk;
    // Anchor each valve marker on the nearest sample of its path.
    route.valveMarks=route.valves.map(([type,kind,at])=>{
      const curve=route.curves.find(item=>item.kind===kind);
      let index=1, best=Infinity;
      curve.points.forEach((p,i)=>{
        const d=Math.hypot(p[0]-at[0],p[1]-at[1],p[2]-at[2]);
        if(d<best&&i>0&&i<curve.points.length-1){best=d;index=i;}
      });
      return {type,curve,index};
    });
    route.chamberPoints=route.chambers.map(([text,at,beat])=>({text,beat,point:[...at,...strokes(at)]}));
  }

  // How strongly each part of a route carries blood at a moment of the cycle.
  function activity(kind,t){
    if(kind==='return')return 1;
    const [from,to]=kind==='fill'?[0,phaseEnd.atrial]:[ejectionStart,phaseEnd.ejection];
    if(t<=from||t>=to)return 0;
    return smooth((t-from)/.04)*smooth((to-t)/.045);
  }
  // Whole numbers per beat keep the direction markers continuous across the loop.
  function travel(kind,t){
    if(kind==='return')return 4*t;
    if(kind==='fill')return 3*clamp(t/phaseEnd.atrial);
    return 4*clamp((t-ejectionStart)/(phaseEnd.ejection-ejectionStart));
  }

  function pointAt({distances,projected},d){
    let i=0;
    const last=distances.length-2;
    while(i<last&&distances[i+1]<d)i++;
    const a=projected[i], b=projected[i+1];
    const mix=clamp((d-distances[i])/((distances[i+1]-distances[i])||1));
    return [a[0]+(b[0]-a[0])*mix, a[1]+(b[1]-a[1])*mix, Math.atan2(b[1]-a[1],b[0]-a[0])];
  }

  // Draw moving rounded volumes of color along the hidden paths.
  function collectPackets(packets, curve, route, scale, time) {
    const {kind,projected,distances,length,before=0,width}=curve;
    const spacing=.071;
    let leading, count, opacity;
    if(kind==='return'){
      leading=length+(time*4%1)*spacing;
      count=Math.ceil(length/spacing)+1;
      opacity=.86;
    } else {
      const filling=kind==='fill';
      const from=filling ? 0 : ejectionStart;
      const to=filling ? phaseEnd.atrial : phaseEnd.ejection;
      if(time<=from || time>=to)return;
      const progress=(time-from)/(to-from);
      const span=filling ? length : route.ejectionLength;
      leading=(span+spacing*4)*(progress+.24*progress*(1-progress))-before;
      count=filling?5:8;
      opacity=smooth((time-from)/.04)*smooth((to-time)/.045);
    }
    const diameter=Math.min(17,Math.max(3.2,width*scale));

    // Cumulative 3D distances keep the speed steady between unequal samples.
    function between(from,to){
      let i=0;
      while(distances[i+1]<from)i++;
      const section=[];
      function within(d) {
        const mix=(d-distances[i])/(distances[i+1]-distances[i]);
        return projected[i].map((value,k)=>value+(projected[i+1][k]-value)*mix);
      }
      section.push(within(from));
      while(distances[i+1]<to)section.push(projected[++i]);
      section.push(within(to));
      return section;
    }

    for(let i=0;i<count;i++){
      const head=leading-spacing*i;
      const size=1+.22*Math.sin(2.4*i+width*33);
      const tail=head-spacing*1.23*size;
      if(head<=0||tail>=length)continue;
      const track=between(Math.max(0,tail),Math.min(length,head));
      const entry=smooth(head/.04);
      const exit=smooth((length-tail)/.04);
      const layer=track[Math.floor(track.length/2)][2];
      // Only packets whose head is still inside the path get an arrow tip.
      packets.push({track,layer,diameter:diameter*size,opacity:opacity*entry*exit,color:route.color,tip:head<length-.01});
    }
  }

  function paintPacket(ctx,{track,diameter,opacity,color,tip}) {
    const [x,y]=track[0], [endX,endY]=track.at(-1);
    if(opacity<.02)return;
    const trace=()=>{
      ctx.beginPath();
      ctx.moveTo(x,y);
      for(let i=1;i<track.length;i++)ctx.lineTo(track[i][0],track[i][1]);
    };
    // Soft halo so the stream reads against the dark stage and translucent walls.
    trace();
    ctx.strokeStyle=color.body;
    ctx.lineWidth=diameter*1.9;
    ctx.globalAlpha=opacity*.16;
    ctx.stroke();
    const gradient=ctx.createLinearGradient(x,y,endX+.001,endY);
    gradient.addColorStop(0,color.shade+'00');
    gradient.addColorStop(.28,color.shade+'92');
    gradient.addColorStop(.60,color.body);
    gradient.addColorStop(.93,color.body);
    gradient.addColorStop(1,color.body+'D4');
    trace();
    ctx.strokeStyle=gradient;
    ctx.lineWidth=diameter;
    ctx.globalAlpha=opacity;
    ctx.stroke();
    // Arrow tip at the leading edge of the packet.
    let k=track.length-2;
    while(k>0&&Math.hypot(endX-track[k][0],endY-track[k][1])<1.5)k--;
    const dx=endX-track[k][0], dy=endY-track[k][1], run=Math.hypot(dx,dy);
    if(tip&&run>=.8){
      const ux=dx/run, uy=dy/run;
      const baseX=endX-ux*diameter*.12, baseY=endY-uy*diameter*.12;
      const half=diameter*.74, reach=diameter*.95;
      ctx.beginPath();
      ctx.moveTo(endX+ux*reach,endY+uy*reach);
      ctx.lineTo(baseX-uy*half,baseY+ux*half);
      ctx.lineTo(baseX+uy*half,baseY-ux*half);
      ctx.closePath();
      ctx.fillStyle=color.body;
      ctx.globalAlpha=opacity;
      ctx.fill();
    }
    const [midX,midY]=track[Math.floor(track.length*.6)];
    ctx.beginPath();
    ctx.moveTo(midX,midY);
    ctx.lineTo(endX,endY);
    ctx.strokeStyle=color.crest;
    ctx.lineWidth=diameter*.28;
    ctx.globalAlpha=opacity*.56;
    ctx.stroke();
  }

  // Faint lumen along each path; brighter while that segment is carrying blood.
  function paintChannel(ctx,curve,route,scale,time){
    const act=activity(curve.kind,time);
    const {projected}=curve;
    ctx.beginPath();
    ctx.moveTo(projected[0][0],projected[0][1]);
    for(let i=1;i<projected.length;i++)ctx.lineTo(projected[i][0],projected[i][1]);
    ctx.strokeStyle=route.color.shade;
    ctx.lineWidth=Math.min(20,Math.max(4,curve.width*scale*1.15));
    ctx.globalAlpha=.20+.18*act;
    ctx.stroke();
  }

  // Chevrons that march with the blood and stay visible when paused.
  function paintChevrons(ctx,curve,route,scale,time){
    const act=activity(curve.kind,time);
    const spacing=.058;
    const offset=(travel(curve.kind,time)%1)*spacing;
    const size=Math.min(6.5,Math.max(3.4,curve.width*scale*.38));
    for(let d=offset;d<curve.length;d+=spacing){
      const fade=smooth(d/.028)*smooth((curve.length-d)/.028);
      if(fade<.05)continue;
      const [x,y,angle]=pointAt(curve,d);
      const c=Math.cos(angle), s=Math.sin(angle);
      const at=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
      const a=at(-size*.55,-size), b=at(size*.45,0), e=at(-size*.55,size);
      ctx.beginPath();
      ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...e);
      ctx.globalAlpha=(.30+.62*act)*fade;
      ctx.strokeStyle=route.color.shade;
      ctx.lineWidth=Math.max(1.6,size*.42)+2.2;
      ctx.stroke();
      ctx.strokeStyle=route.color.crest;
      ctx.lineWidth=Math.max(1.6,size*.42);
      ctx.stroke();
    }
  }

  function paintValve(ctx,mark,time){
    const {curve,index,type}=mark;
    const p=curve.projected[index], a=curve.projected[index-1], b=curve.projected[index+1];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const open=valveOpen[type](time);
    const r=6.5;
    ctx.save();
    ctx.translate(p[0],p[1]);
    ctx.rotate(angle);
    ctx.globalAlpha=.92;
    ctx.beginPath();
    ctx.arc(0,0,r+3.5,0,Math.PI*2);
    ctx.fillStyle='rgba(9,24,29,.74)';
    ctx.fill();
    ctx.lineWidth=2.2;
    ctx.lineCap='round';
    ctx.beginPath();
    if(open){
      // Leaflets pushed apart in the direction of flow.
      ctx.moveTo(-r*.25,-r);ctx.quadraticCurveTo(r*.45,-r*.85,r*.85,-r*.42);
      ctx.moveTo(-r*.25,r);ctx.quadraticCurveTo(r*.45,r*.85,r*.85,r*.42);
      ctx.strokeStyle='#dff789';
    } else {
      // Leaflets meet across the opening.
      ctx.moveTo(0,-r);ctx.quadraticCurveTo(-r*.35,0,0,r);
      ctx.strokeStyle='#e9eef0';
    }
    ctx.stroke();
    ctx.restore();
  }

  function paintTag(ctx,text,x,y,w,h,{color,emphasis=false}){
    ctx.font='600 11px -apple-system, "PingFang SC", "Noto Sans SC", system-ui, sans-serif';
    const width=ctx.measureText(text).width+12, height=19;
    const left=Math.max(4,Math.min(w-width-4,x-width/2));
    const top=Math.max(4,Math.min(h-height-4,y-height/2));
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(left,top,width,height,9.5);
    else ctx.rect(left,top,width,height);
    ctx.globalAlpha=1;
    ctx.fillStyle=emphasis?'rgba(43,58,22,.9)':'rgba(9,24,29,.78)';
    ctx.fill();
    ctx.strokeStyle=emphasis?'#dff789':color;
    ctx.globalAlpha=emphasis?1:.6;
    ctx.lineWidth=emphasis?1.5:1;
    ctx.stroke();
    ctx.globalAlpha=1;
    ctx.fillStyle=emphasis?'#f1fbd0':color;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(text,left+width/2,top+height/2+.5);
  }

  function fit(canvas){
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1);
    if(!w||!h)return null;
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.lineCap=ctx.lineJoin='round';
    return {ctx,w,h};
  }

  // The back canvas sits behind the translucent heart; the front one carries
  // labels and valve markers that must stay legible.
  function paint(back,front,state,frame,side,time,annotate) {
    const below=fit(back), above=fit(front);
    if(!below||!above)return;
    const {ctx,w,h}=below;
    const cx=Math.cos(state.pitch), sx=Math.sin(state.pitch), cy=Math.cos(state.yaw), sy=Math.sin(state.yaw);
    const scale=h*frame.scale/2;
    function project(p) {
      const x=p[0]+state.atrial*p[3]+state.ventricular*p[6]-frame.center[0];
      const y=p[1]+state.atrial*p[4]+state.ventricular*p[7]-frame.center[1];
      const z=p[2]+state.atrial*p[5]+state.ventricular*p[8]-frame.center[2];
      const depth=cy*z-sy*x;
      return [w/2+scale*(cy*x+sy*z),h/2-scale*(cx*y-sx*depth),sx*y+cx*depth];
    }
    const visible=side==='both'?[routes.right,routes.left]:[routes[side]];
    for(const route of visible){
      for(const curve of route.curves)curve.projected=curve.points.map(project);
    }
    for(const route of visible)for(const curve of route.curves)paintChannel(ctx,curve,route,scale,time);
    const packets=[];
    for(const route of visible)for(const curve of route.curves)collectPackets(packets,curve,route,scale,time);
    packets.sort((a,b)=>a.layer-b.layer);
    for(const packet of packets)paintPacket(ctx,packet);
    for(const route of visible)for(const curve of route.curves)paintChevrons(ctx,curve,route,scale,time);
    ctx.globalAlpha=1;

    if(!annotate)return;
    const top=above.ctx;
    for(const route of visible)for(const mark of route.valveMarks)paintValve(top,mark,time);
    // Push chamber tags away from the middle of the heart so they do not cover the valves.
    const chambers=visible.flatMap(route=>route.chamberPoints.map(c=>({...c,route,at:project(c.point)})));
    const all=[routes.right,routes.left].flatMap(route=>route.chamberPoints.map(c=>project(c.point)));
    const middle=[0,1].map(k=>all.reduce((n,p)=>n+p[k],0)/all.length);
    for(const {text,beat,route,at} of chambers){
      const dx=at[0]-middle[0], dy=at[1]-middle[1], run=Math.hypot(dx,dy)||1;
      const squeeze=beat==='atrial'?state.atrial>.35:state.ventricular>.55&&time>=phaseEnd.atrial;
      paintTag(top,squeeze?text+' · 收缩':text,at[0]+dx/run*26,at[1]+dy/run*20,w,h,{color:route.color.text,emphasis:squeeze});
    }
    for(const route of visible){
      for(const curve of route.curves){
        if(!curve.label)continue;
        const start=curve.kind==='return';
        const p=curve.projected[start?0:curve.projected.length-1];
        const q=curve.projected[start?4:curve.projected.length-5];
        const dx=p[0]-q[0], dy=p[1]-q[1], run=Math.hypot(dx,dy)||1;
        paintTag(top,curve.label,p[0]+dx/run*22,p[1]+dy/run*16,w,h,{color:route.color.text});
      }
    }
  }

  function mount(root, state, draw, framing, refresh, paced) {
    const stage=root.querySelector('.na-stage');
    const screen=document.createElement('canvas');
    screen.className='na-flow';
    screen.hidden=true;
    screen.setAttribute('aria-hidden','true');
    // Composite the deformed heart surface in front of the blood.
    stage.querySelector('.na-canvas').before(screen);
    const marks=document.createElement('canvas');
    marks.className='na-flow na-flow--marks';
    marks.hidden=true;
    marks.setAttribute('aria-hidden','true');
    stage.querySelector('.na-canvas').after(marks);
    const legend=document.createElement('div');
    legend.className='beat-legend';
    legend.hidden=true;
    legend.setAttribute('aria-hidden','true');
    legend.innerHTML=`<span data-oxygen="right"><i></i>贫氧血</span><span data-oxygen="left"><i></i>富氧血</span>
      <span class="beat-legend-arrow"><b>›››</b>血流方向</span>`;
    marks.after(legend);
    const deck=document.createElement('section');
    deck.className='beat-deck';deck.setAttribute('aria-label','心脏搏动与血流');
    stage.after(deck);
    deck.innerHTML=`
      <div class="beat-routes" role="group" aria-label="血流示意">
        <button type="button" data-route="both">双侧血流</button>
        <button type="button" data-route="right">贫氧血 · 右心</button>
        <button type="button" data-route="left">富氧血 · 左心</button>
        <button type="button" data-route="none">仅看外观</button>
        <button type="button" class="beat-toggle" data-labels aria-pressed="true">标注</button>
      </div>
      <div class="beat-path"></div>
      <div class="beat-playback">
        <button type="button" data-play></button>
        <label class="beat-speed">速度
          <select aria-label="心搏演示速度">
            <option value="12000">12 秒 / 搏</option>
            <option value="8000">8 秒 / 搏</option>
            <option value="4000" selected>4 秒 / 搏</option>
            <option value="2000">2 秒 / 搏</option>
            <option value="1000">1 秒 / 搏</option>
          </select>
        </label>
        <input type="range" min="0" max="1000" step="1" aria-label="心动周期进度">
      </div>
      <div class="beat-phases" role="group" aria-label="暂停并查看心动阶段">
        ${phases.map((p,i)=>`<button type="button" data-phase="${i}">${p.name}</button>`).join('')}
      </div>
      <div class="beat-valves" aria-label="瓣膜状态">
        <span data-valve="av"><i></i><span>房室瓣<small>三尖瓣 · 二尖瓣</small></span><b></b></span>
        <span data-valve="sl"><i></i><span>半月瓣<small>肺动脉瓣 · 主动脉瓣</small></span><b></b></span>
      </div>
      <p class="beat-explanation"><strong></strong><span></span></p>`;
    const note=document.createElement('p');
    note.className='beat-note';
    const slider=deck.querySelector('input'),play=deck.querySelector('[data-play]');
    const speed=deck.querySelector('select'),explanation=deck.querySelector('.beat-explanation');
    const path=deck.querySelector('.beat-path');
    const compact=root.classList.contains('nsca-anatomy--compact');
    if(compact){
      root.querySelector('.na-instruction').after(note);
    }else{
      explanation.setAttribute('aria-live','off');
      root.querySelector('.na-study').before(explanation,path);
      root.querySelector('.na-note').before(note);
    }
    const phaseButtons=[...deck.querySelectorAll('[data-phase]')];
    const routeButtons=[...deck.querySelectorAll('[data-route]')];
    const labelButton=deck.querySelector('[data-labels]');
    const valveChips=[...deck.querySelectorAll('[data-valve]')];
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let enabled=false, playing=false,visible=false,side='both',shownSide,phase,annotate=true;
    let time=.16,raf=0,previous=0;
    const valveShown={};

    function updateValves(){
      for(const chip of valveChips){
        const open=valveOpen[chip.dataset.valve](time);
        if(valveShown[chip.dataset.valve]===open)continue;
        valveShown[chip.dataset.valve]=open;
        chip.classList.toggle('is-open',open);
        chip.querySelector('b').textContent=open?'开放':'关闭';
      }
    }
    function updatePhase() {
      const index=cycle(time,state);
      slider.value=Math.round(1000*time);
      updateValves();
      if(phase===index)return;
      phase=index;
      phaseButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===phase)));
      explanation.firstChild.textContent=phases[phase].flow;
      explanation.lastChild.textContent=phases[phase].explanation;
      slider.setAttribute('aria-valuetext',phases[phase].name);
      stage.querySelector('.na-caption').lastChild.textContent=phases[phase].name;
    }
    function tick(now) {
      if(!previous)previous=now;
      if(now-previous>=(paced?70:30)){
        time=(time+(now-previous)/Number(speed.value))%1;
        previous=now;
        updatePhase();draw();
      }
      raf=requestAnimationFrame(tick);
    }
    function isRunning(){
      return enabled&&playing&&visible&&!document.hidden;
    }
    function sync(){
      cancelAnimationFrame(raf);raf=0;previous=0;
      if(isRunning())raf=requestAnimationFrame(tick);
      play.textContent=playing?'❚❚ 暂停':'▶ 播放';
      play.setAttribute('aria-label',playing?'暂停心脏搏动':'播放心脏搏动');
      play.setAttribute('aria-pressed',String(playing));
    }
    function pause(){
      if(!playing)return false;
      playing=false;
      sync();
      return true;
    }
    function toggle(){
      if(!enabled)return false;
      playing=!playing;
      sync();
      draw();
      return true;
    }
    function seek(value){
      pause();
      time=value;
      updatePhase();
      draw();
    }
    play.onclick=toggle;
    slider.oninput=()=>seek(Number(slider.value)/1000);
    phaseButtons.forEach((b,i)=>b.onclick=()=>seek(phases[i].sample));
    routeButtons.forEach(b=>b.onclick=()=>{
      side=b.dataset.route;
      if(side!=='none'&&state.mode!=='whole'){
        state.mode='whole'; state.zoom=1; refresh();
      }
      draw();
    });
    labelButton.onclick=()=>{
      annotate=!annotate;
      labelButton.setAttribute('aria-pressed',String(annotate));
      draw();
    };

    function updateOverlay(){
      const active=state.layer==='cardiac';
      if(active!==enabled || shownSide===undefined) {
        enabled=active;
        root.classList.toggle('na-heart',enabled);
        deck.hidden=note.hidden=!enabled;
        if(!compact)explanation.hidden=path.hidden=!enabled;
        if(enabled){
          phase=undefined;updatePhase();
          // Start beating on entry unless the reader prefers reduced motion.
          playing=!motion.matches;
        }
        else {
          playing=false;
          state.atrial=state.ventricular=0;
          stage.querySelector('.na-caption').lastChild.textContent='人体解剖模型';
        }
        shownSide='';
        sync();
      }
      const detail=state.mode!=='whole';
      state.seeThrough=enabled&&!detail&&side!=='none';
      screen.hidden=marks.hidden=legend.hidden=!state.seeThrough;
      if(!enabled)return;
      const route=detail?'detail':side;
      if(shownSide!==route){
        shownSide=route;
        const selected=detail?'none':side;
        routeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===selected)));
        labelButton.disabled=selected==='none';
        legend.querySelectorAll('[data-oxygen]').forEach(item=>{
          item.hidden=selected!=='both'&&item.dataset.oxygen!==selected;
        });
        if(selected==='none'){
          path.textContent=detail?'选择一种血流视图，可回到整体位置。':'观察心房和心室收缩时的轮廓变化。';
          note.textContent='搏动为教学示意。';
        }else{
          const sides=selected==='both'?['right','left']:[selected];
          path.innerHTML=sides.map(key=>{
            const label=key==='right'?'贫氧血':'富氧血';
            const description=selected==='both'?routes[key].summary:routes[key].detail;
            return `<p><strong data-oxygen="${key}">${label}</strong>${description}</p>`;
          }).join('');
          note.textContent='心壁和血管壁呈半透明，可直接观察血流。箭头和移动的血团指示血流方向，瓣膜标记显示开闭。'+
            '播放时也可拖动旋转、缩放模型，空格键可播放或暂停。'+
            (selected!=='right'?'流入左心的红色血流包含肺静脉回流示意。':'');
        }
      }
      if(!screen.hidden && screen.clientHeight){
        paint(screen,marks,state,framing(state,screen.clientWidth/screen.clientHeight),side,time,annotate);
      }
    }
    function syncVisibility(){
      sync();
      if(playing)draw();
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(stage);
    const preferMotion=()=>{if(motion.matches&&pause())draw();};
    motion.addEventListener('change',preferMotion);
    document.addEventListener('visibilitychange',syncVisibility);
    return {
      updateOverlay,
      pause,
      toggle,
      dispose(){
        observer.disconnect();cancelAnimationFrame(raf);
        motion.removeEventListener('change',preferMotion);
        document.removeEventListener('visibilitychange',syncVisibility);
      }
    };
  }
  window.NSCACardiac={prepare,mount};
})();
