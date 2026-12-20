/* Two swept chrome strokes. Knots are x, y, depth, width radius,
   thickness radius and nib rotation in the original 525-unit artwork. */
(() => {
  const hero = document.querySelector('.atelier');
  if (!hero) return;
  const stage = hero.querySelector('.sculpture');
  const spin = stage.querySelector('.turn');
  const pause = stage.querySelector('.pause');
  const canvas = stage.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px)');
  const english = document.documentElement.lang === 'en';
  const strokes = [
    [
      [38,462,7,.2,.2,-.25],[42,457,8,18,14,-.27],[57,436,8,42,29,-.32],
      [82,389,15,53,30,-.45],[109,338,34,41,21,-.85],[133,286,56,35,18,-1.23],
      [158,228,63,38,19,-.74],[197,157,49,39,20,-.26],[238,118,20,30,18,.24],
      [263,116,-7,26,17,.75],[277,146,-32,23,17,1.14],[267,204,-60,28,15,.53],
      [243,273,-51,28,16,.22],[244,298,-34,23,16,.57],[264,307,-7,22,12,1.01],
      [289,282,20,20,12,1.14],[331,224,53,23,14,.62],[371,177,69,26,13,.29],
      [398,152,64,24,11,.74],[433,113,36,19,10,1.18],[475,79,15,24,15,.48],
      [496,57,4,15,11,.04],[501,45,2,.2,.2,-.2]
    ],
    [
      [410,140,57,.2,.2,-.6],[403,146,41,12,8,-.64],[389,161,9,20,13,-.83],
      [376,198,-22,27,17,-1.14],[372,259,-7,30,17,-.55],[382,312,29,30,16,.08],
      [404,342,52,21,11,.44],[434,351,57,12,7,.94],[459,340,51,6,3,.52],[476,318,38,.2,.2,.1]
    ]
  ];
  const TAU = Math.PI * 2;
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const unit = a => a.map(v=>v/(Math.hypot(...a)||1));
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  function mesh() {
    const verts = [], indices = [];
    const sides = 48, steps = 14;
    for (const knots of strokes) {
      const base = verts.length / 6;
      const count = (knots.length-1)*steps;
      function sample(u) {
        const f = Math.max(0,Math.min(count,u))/steps;
        const i = Math.min(Math.floor(f),knots.length-2), t=f-i;
        const a=knots[Math.max(0,i-1)], b=knots[i], c=knots[i+1], d=knots[Math.min(i+2,knots.length-1)];
        return b.map((v,k)=>v+0.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))));
      }
      const rings = [];
      for(let i=0;i<=count;i++) {
        const [x,y,z,w,h,roll]=sample(i);
        const [dx,dy,dz]=sub(sample(i+.05),sample(i-.05));
        const forward=unit([dx,-dy,dz]);
        const side=unit(cross(forward,[0,0,1]));
        const up=cross(side,forward);
        const center=[x-262,263-y,z];
        const ring=[];
        for(let j=0;j<sides;j++){
          const a=j*TAU/sides;
          const across=Math.cos(a)*w, depth=Math.sin(a)*h;
          const s=across*Math.cos(roll)-depth*Math.sin(roll);
          const t=across*Math.sin(roll)+depth*Math.cos(roll);
          ring.push(center.map((v,k)=>v+side[k]*s+up[k]*t));
        }
        rings.push(ring);
      }
      for(let i=0;i<=count;i++)for(let j=0;j<sides;j++){
        const next=(j+1)%sides;
        const n=unit(cross(sub(rings[Math.min(count,i+1)][j],rings[Math.max(0,i-1)][j]),
                         sub(rings[i][next],rings[i][(j+sides-1)%sides])));
        verts.push(...rings[i][j],...n);
        if(i===count)continue;
        const a=base+i*sides+j,b=base+i*sides+next;
        indices.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
    return [new Float32Array(verts),new Uint16Array(indices)];
  }

  const vs=`#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    uniform vec4 pose;
    uniform float scale;
    out vec3 N,P;
    mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 orient(vec3 p){
      p.xz=rotate(pose.x)*p.xz;
      p.yz=rotate(pose.y)*p.yz;
      p.xy=rotate(pose.z)*p.xy;
      return p;
    }
    void main(){
      P=orient(position);
      N=orient(normal);
      gl_Position=vec4((P.xy+vec2(0.,pose.w))*scale/286.,-P.z/520.,1.-P.z/1550.);
    }`;
  const fs=`#version 300 es
    precision highp float;
    in vec3 P,N;
    uniform vec3 light;
    out vec4 color;
    float box(float x,float low,float high,float edge){
      return smoothstep(low-edge,low+edge,x)*(1.-smoothstep(high-edge,high+edge,x));
    }
    void main(){
      vec3 n=normalize(N);
      vec3 view=normalize(vec3(0.,0.,1550.)-P);
      vec3 r=reflect(-view,n);
      float a=light.x;
      r.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*r.xz;
      float v=r.y+.26*r.x+.00085*P.y+light.y;
      float h=r.x-.35*r.z+.00055*P.x;
      vec3 steel=vec3(.76,.88,.90);
      vec3 mint=vec3(.26,1.,.79);
      vec3 c=vec3(.012,.021,.029)+steel*(.045+.15*max(0.,r.y));
      // Broad softboxes and narrow strip lights reflected by the curved nib.
      c+=steel*box(v,.11,.73,.065)*(.2+.78*smoothstep(.12,.72,v));
      c+=vec3(.99,1.,1.)*box(v,.65,.71,.023)*.36;
      c+=steel*box(v,-.84,-.23,.1)*(.78-.69*smoothstep(-.84,-.21,v));
      c+=mint*box(v,-.98,-.84,.045)*.68;
      c+=vec3(.85,.96,1.)*box(h,-.66,-.32,.08)*(.25+.68*r.z*r.z);
      c*=1.-.86*box(h,.12,.43,.045);
      c+=mint*box(h,.68,.78,.05)*(.45+.44*r.z);
      c+=vec3(.85,1.,.97)*box(v,-.09,-.058,.018)*.62;
      float rim=pow(1.-abs(dot(n,view)),3.);
      c+=rim*mix(steel,mint,.7)*.64;
      float sweep=P.x+.52*P.y-light.z;
      c+=exp(-sweep*sweep*.00027)*(.12+1.18*pow(abs(r.z),4.))*vec3(.8,1.,.96);
      color=vec4(c,1.);
    }`;
  // Tapered bands in world space, occluded by the chrome mesh.
  const trailVS=`#version 300 es
    uniform vec3 arc;
    out float along,across;
    void main(){
      float t=float(gl_VertexID/2)/192.;
      float edge=float(gl_VertexID%2)*2.-1.;
      float band=arc.y;
      float angle=arc.x-4.25*t+band*.12;
      float radius=242.+band*7.;
      vec3 p=vec3(radius*cos(angle),70.*sin(angle)+35.*cos(angle*.72+arc.x*.28)+band*5.,radius*sin(angle));
      p.xy=mat2(.935,.355,-.355,.935)*p.xy;
      p.y+=edge*arc.z;
      gl_Position=vec4(p.xy/286.,-p.z/520.,1.-p.z/1550.);
      along=t;across=edge;
    }`;
  const trailFS=`#version 300 es
    precision highp float;
    in float along,across;
    uniform float opacity;
    out vec4 color;
    void main(){
      float intensity=smoothstep(0.,.09,along)*pow(1.-along,1.8);
      float profile=exp(-across*across*6.);
      color=vec4(vec3(.47,1.,.84),profile*intensity*opacity);
    }`;

  let gl, draw, frame=0, shown=false, paused=false, last=0;
  let elapsed=0, turnStart=-10, nextTurn=13, mx=0,my=0,tx=0,ty=0;
  const intro=document.body.classList.contains('intro');
  const storageKey='medvedys-motion-paused';
  try{paused=localStorage.getItem(storageKey)==='true';}catch{}
  if(paused)elapsed=2;
  function labelPause(){
    stage.classList.toggle('paused',paused);
    pause.setAttribute('aria-label',paused?(english?'Resume motion':'Продолжить анимацию'):(english?'Pause motion':'Приостановить анимацию'));
  }
  labelPause();
  function init() {
    gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)return false;
    function link(vertex,fragment){
      const program=gl.createProgram();
      function attach(type,source){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
      }
      attach(gl.VERTEX_SHADER,vertex);
      attach(gl.FRAGMENT_SHADER,fragment);
      gl.linkProgram(program);
      return gl.getProgramParameter(program,gl.LINK_STATUS)?program:null;
    }
    const program=link(vs,fs),trail=link(trailVS,trailFS);
    if(!program||!trail)return false;
    const arc=gl.getUniformLocation(trail,'arc'),opacity=gl.getUniformLocation(trail,'opacity');
    const scale=gl.getUniformLocation(program,'scale');
    gl.useProgram(program);
    const [data,triangles]=mesh();
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(let i=0;i<2;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    const pose=gl.getUniformLocation(program,'pose'),light=gl.getUniformLocation(program,'light');
    draw=()=>{
      const t=elapsed;
      const u=Math.min(1,(t-turnStart)/2.65);
      const turn=u<1 ? TAU*(u*u*u*(10+u*(-15+6*u))) : 0;
      const reveal=intro?Math.pow(Math.max(0,1-t/1.65),3):0;
      const yaw=turn-1.42*reveal+.265*Math.sin(t*.66)+mx*.37;
      const pitch=.115*Math.sin(.93*t)-my*.29+.18*Math.sin(turn*.5);
      const roll=.064*Math.sin(t*.77)+.12*reveal-.09*Math.sin(turn);
      const shimmer=((t+1.5)%7.6)*340-670;
      const speed=16*u*u*(1-u)*(1-u);
      gl.useProgram(program);
      gl.uniform1f(scale,1.-.115*speed);
      gl.uniform4f(pose,yaw,pitch,roll,6*Math.sin(.82*t));
      gl.uniform3f(light,.39*Math.sin(.56*t)+mx*.42,.105*Math.sin(.71*t)+my*.13,shimmer);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
      const flash = intro && t < 1.8 ? .78*Math.sin(Math.PI*t/1.8)**2 : 0;
      const strength = Math.max(speed,flash);
      if(strength>.005){
        const angle=flash>speed ? t*4.-1. : turn*1.35-2.2;
        gl.useProgram(trail);
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
        function ribbon(offset,width,gain){
          gl.uniform3f(arc,angle,offset,width);
          gl.uniform1f(opacity,strength*gain);
          gl.drawArrays(gl.TRIANGLE_STRIP,0,386);
        }
        ribbon(0,39,.2);
        ribbon(0,4.2,1.4);
        ribbon(1,2.2,.87);
        ribbon(-1.6,2.,.57);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
      }
    };
    return true;
  }
  function size(){
    if(!draw)return;
    const side=Math.min(mobile.matches?740:1440,Math.round(stage.clientWidth*Math.min(devicePixelRatio*1.35,2.4)));
    if(side && side!==canvas.width){
      canvas.width=canvas.height=side;
      gl.viewport(0,0,side,side);
      draw();
    }
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(last && now-last < (mobile.matches?30:14))return;
    const delta=last?Math.min(.06,(now-last)/1000):0;
    last=now;elapsed+=delta;
    const smooth=1-Math.exp(-delta*5);
    mx+=(tx-mx)*smooth;my+=(ty-my)*smooth;
    if(elapsed>=nextTurn){turnStart=elapsed;nextTurn=elapsed+18;}
    draw();
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(!shown || document.hidden || reduced.matches || gl?.isContextLost())return;
    if(!draw){
      if(!init())return;
      size();draw();
      stage.classList.add('ready');
    }
    if(!paused)frame=requestAnimationFrame(tick);
  }
  function setPause(value){
    paused=value;
    try{localStorage.setItem(storageKey,String(value));}catch{}
    labelPause();
    sync();
  }
  pause.onclick=()=>setPause(!paused);
  spin.onclick=()=>{
    if(paused)setPause(false);
    if(elapsed-turnStart>=2.65){turnStart=elapsed;nextTurn=elapsed+18;}
  };
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||mobile.matches||paused||!frame)return;
    const rect=hero.getBoundingClientRect();
    tx=(e.clientX-rect.left)/rect.width*2-1;
    ty=(e.clientY-rect.top)/rect.height*2-1;
  });
  hero.addEventListener('pointerleave',()=>{tx=ty=0;});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();cancelAnimationFrame(frame);draw=null;stage.classList.remove('ready');
  });
  canvas.addEventListener('webglcontextrestored',()=>{canvas.width=0;sync();});
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;sync();}).observe(stage);
  new ResizeObserver(size).observe(stage);

  // The landing page remains readable even before the observer runs.
  const entrance=new IntersectionObserver((entries,observer)=>{
    let index=0;
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const item=entry.target;
      observer.unobserve(item);
      if(paused || reduced.matches || item.matches(':focus-within'))continue;
      item.animate([
        {opacity:.24,transform:'translateY(24px)'},
        {opacity:1,transform:'translateY(0)'}
      ],{duration:620,delay:Math.min(index++,3)*75,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});
    }
  },{rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.stream .plate,.related a,.feature-info,.feature .canvas,#about>div,.service,.contact h2,.contact-links').forEach(item=>entrance.observe(item));
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
})();
