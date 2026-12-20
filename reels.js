/* Project previews are separate from the case links and still image gallery. */
(() => {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
  const tr = (ru,en) => lang === 'ru' ? ru : en;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.sculpture');
  function mutedMotion() {
    if (hero) return hero.classList.contains('paused');
    try { return localStorage.getItem('medvedys-motion-paused') === 'true'; }
    catch { return false; }
  }
  const element = (tag, cls, parent) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (parent) parent.append(node);
    return node;
  };
  function wrap(node,cls){
    const block=element('div',cls);
    node.replaceWith(block);
    block.append(node);
    return block;
  }
  const icons = {
    pause:'M7 5h4v14H7zM14 5h4v14h-4z',
    play:'M7 4v16l13-8z',
    replay:'M12 5a8 8 0 1 1-7.85 9.5h2.5a5.6 5.6 0 1 0 1.6-5.6L11 12H3V4l3.5 3.2A8 8 0 0 1 12 5'
  };
  const labels = {
    pause:tr('Пауза','Pause'),play:tr('Смотреть демо','Play preview'),replay:tr('Повторить','Replay')
  };
  const jobs = new Map();
  const watch = new IntersectionObserver(entries=>{
    for(const entry of entries){
      const job=jobs.get(entry.target);
      job.visible=entry.isIntersecting && entry.intersectionRatio>=.24;
      job.sync();
    }
  },{threshold:[0,.24]});
  const curves = {
    build:['M108 132Q132 132 151 134','M309 134H346'],
    calls:['M107 126H145','M205 126H217Q230 126 230 111V104Q230 83 246 83H256','M205 126H217Q230 126 230 141V160Q230 179 246 179H256','M305 83H314Q327 83 327 100V110Q327 126 344 126H360','M305 179H314Q327 179 327 162V142Q327 126 344 126H360']
  };
  function flow(box,type){
    const test=type==='build';
    const layer=element('div','signal '+type,box);
    const paths=curves[type].map(d=>'<path pathLength="100" d="'+d+'"/>').join('');
    const bars=test?'':Array.from({length:29},(_,i)=>{
      const x=17+i*3;
      return '<path d="M'+x+' 107V145"/>';
    }).join('');
    layer.innerHTML='<svg viewBox="0 0 460 259" aria-hidden="true"><g class="cables">'+paths+'</g><g class="levels">'+bars+'</g>'+
      (test?'<path class="tick" pathLength="100" d="M365 133L382 147L407 112"/>':'<g class="report"><path d="M374 137l-2 14M382 131l-3 21M390 126l-3 27M398 118l-4 36"/></g>')+'</svg>';
    const captions=test?tr(['Запуск теста','Проверка корзины','Подтверждение заказа'],['Run test','Check cart','Confirm order']):
      tr(['Аудиозапись','Распознавание речи','Анализ разговора','Файл отчёта'],['Recording','Speech recognition','Call analysis','Report file']);
    const effects=[];
    function effect(n,keys,start,duration,easing='ease-in-out'){
      const a=n.animate(keys,{delay:start,duration,endDelay:total-start-duration,easing,fill:'both'});
      a.pause();effects.push(a);
    }
    const total=6400;
    layer.querySelectorAll('.cables path').forEach((path,i)=>{
      const delay=(test?[1050,3210]:[810,2190,2390,3650,3850])[i];
      effect(path,[{strokeDashoffset:108,opacity:0},{strokeDashoffset:78,opacity:1,offset:.24},{strokeDashoffset:0,opacity:1,offset:.82},{strokeDashoffset:-22,opacity:0}],delay,950);
    });
    layer.querySelectorAll('.levels path').forEach((bar,i)=>{
      const h=.14+.85*Math.pow(Math.sin(i*.27),2);
      effect(bar,Array.from({length:15},(_,j)=>({
        transform:'scaleY('+(h*(.2+.8*Math.abs(Math.sin(j*1.4+i*.52))))+')',
        opacity:j===0||j===14?0:.94
      })),80+i*8,2000);
    });
    const steps=test?[[16,50,280],[50,50,1890],[84,50,4000]]:[[13,49,310],[38,49,1440],[61,32,2800],[61,69,3010],[87,50,4350]];
    for(const [x,y,t] of steps){
      const glow=element('div','signal-glow',layer);
      glow.style.left=x+'%';glow.style.top=y+'%';
      effect(glow,[{opacity:0,scale:.4},{opacity:1,scale:1,offset:.36},{opacity:0,scale:1.24}],t,1640);
    }
    if(test){
      effect(layer.querySelector('.tick'),[{strokeDashoffset:100,opacity:0},{strokeDashoffset:0,opacity:1,offset:.42},{strokeDashoffset:0,opacity:0}],4120,1640);
    }else{
      effect(layer.querySelector('.report'),[{opacity:0,transform:'scaleY(0)'},{opacity:1,transform:'scaleY(1)',offset:.42},{opacity:0,transform:'scaleY(1)'}],4340,1520);
    }
    captions.forEach((text,i)=>{
      const c=element('div','signal-caption',layer);c.textContent=text;
      const t=total/captions.length;
      effect(c,[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none',offset:.19},{opacity:1,transform:'none',offset:.8},{opacity:0,transform:'translateY(-4px)'}],i*t,t);
    });
    return effects;
  }
  function reel(target,type){
    const link=target.closest('a');
    const host=wrap(link||target,'reel');
    const box=link?wrap(target,'reel-art'):target;
    const isMovie=!curves[type];
    const title=link?link.querySelector('span').textContent.replace('↗','').trim():target.querySelector('img').alt;
    const control=element('button','reel-control',host);
    control.type='button';
    const frame=element('div','reel-fx',box);
    frame.setAttribute('aria-hidden','true');
    const progress=element('div','reel-progress',frame);
    let movie, animations=[], finished=false, manual=false, stopped=false, playing=false;
    let blocked=false;
    if(isMovie){
      movie=element('video','reel-video',frame);
      movie.muted=true;
      movie.playsInline=true;
      movie.preload='none';
      movie.disablePictureInPicture=true;
      movie.addEventListener('ended',end);
      movie.addEventListener('playing',()=>frame.classList.add('on-air'));
      movie.addEventListener('timeupdate',()=>{
        if(movie.duration)progress.style.transform='scaleX('+movie.currentTime/movie.duration+')';
      });
      movie.addEventListener('error',()=>{frame.remove();control.remove();watch.unobserve(host);jobs.delete(host);});
    }
    function icon(key){
      control.setAttribute('aria-label',labels[key]+' · '+title);
      control.title=labels[key];
      control.dataset.action=key;
      control.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="'+icons[key]+'"/></svg>';
    }
    function end(){
      playing=false;finished=true;manual=false;
      frame.classList.remove('on-air');
      icon('replay');
    }
    function play(){
      if(playing)return;
      playing=true;icon('pause');
      if(movie){
        if(!movie.src)movie.src='/reels/'+lang+'-'+type+'.mp4';
        movie.play().catch(err=>{
          if(err.name!=='AbortError' && playing){
            stopped=true;hold();
          }
        });
      }else{
        if(!animations.length){
          animations=flow(frame,type);
          const clock=progress.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:6400,fill:'both'});
          clock.onfinish=end;
          animations.push(clock);
        }
        frame.classList.add('on-air');
        animations.forEach(a=>a.play());
      }
    }
    function hold(){
      if(!playing)return;
      playing=false;icon('play');
      movie?.pause();
      animations.forEach(a=>a.pause());
    }
    const job={visible:false,sync(){
      control.hidden=blocked;
      if(blocked || !job.visible || document.hidden || document.querySelector('dialog[open]') ||
          (!manual && (stopped || finished || reduce.matches || mutedMotion() || navigator.connection?.saveData))){
        hold();
      }else play();
    }};
    control.onclick=()=>{
      if(playing){manual=false;stopped=true;hold();return;}
      if(finished){
        if(movie)movie.currentTime=0;
        animations.forEach(a=>a.currentTime=0);
      }
      manual=true;stopped=false;finished=false;job.sync();
    };
    const feature=host.closest('.feature');
    if(feature)for(const button of feature.querySelectorAll('[data-screen]')){
      button.addEventListener('click',()=>{
        blocked=button.dataset.screen.includes('mobile');
        stopped=true;manual=false;
        frame.classList.remove('on-air');
        job.sync();
        if(movie.src)movie.currentTime=0;
        finished=false;icon('play');
      });
    }
    icon('play');jobs.set(host,job);watch.observe(host);
  }
  document.querySelectorAll('[data-group="python"] a img, [data-group="llm"] a img').forEach(img=>{
    const type=img.src.includes('scout-cover')?'scout':img.src.includes('build-cover')?'build':img.src.includes('calls-cover')?'calls':null;
    if(type)reel(img,type);
  });
  document.querySelectorAll('.feature .canvas').forEach(button=>{
    const type=button.closest('.velora')?'velora':button.closest('.fornivo')?'fornivo':null;
    if(type)reel(button,type);
  });
  const detail=document.querySelector('[data-case]');
  if(detail){
    const id=detail.dataset.case;
    if(['scout','build','calls','velora','fornivo'].includes(id)){
      const shot=detail.querySelector('.technical-figure .shot,.case-visual .browser');
      if(shot)reel(shot,id);
    }
  }
  function refresh(){jobs.forEach(job=>job.sync());}
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener('change',refresh);
  const viewer=document.querySelector('dialog');
  if(viewer)new MutationObserver(refresh).observe(viewer,{attributes:true,attributeFilter:['open']});
  if(hero)new MutationObserver(refresh).observe(hero,{attributes:true,attributeFilter:['class']});
})();
/* Short editorial reveals for artwork. Originals remain available in the viewer. */
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=document.querySelector('.sculpture');
  const disabled=()=>{
    if(reduced.matches)return true;
    if(stage)return stage.classList.contains('paused');
    try{return localStorage.getItem('medvedys-motion-paused')==='true';}catch{return false;}
  };
  const last=new WeakMap();
  const ease='cubic-bezier(.16,.88,.25,1)';
  function flip(pair){
    const rect=pair.getBoundingClientRect();
    const [front,back]=pair.children;
    const source=el=>el.matches('img')?el:el.querySelector('img');
    if(!source(front).naturalWidth||!source(back).naturalWidth)return;
    const w=back.offsetWidth,h=back.offsetHeight;
    const face=back.getBoundingClientRect(),other=front.getBoundingClientRect();
    const x=face.x+face.width/2, y=face.y+face.height/2;
    const moving=document.createElement('div');
    moving.className='fly-card';
    moving.setAttribute('aria-hidden','true');
    Object.assign(moving.style,{width:w+'px',height:h+'px',left:x-rect.x-w/2+'px',top:y-rect.y-h/2+'px'});
    for(const node of [back,front]){
      const copy=source(node).cloneNode(false);
      copy.loading='eager';copy.alt='';moving.append(copy);
    }
    const angle=pair.closest('.case')?5:0;
    const dx=other.x+other.width/2-x;
    const dy=other.y+other.height/2-y;
    const pose=(delta,lift,spin,roll)=>'perspective('+w*4+'px) translate3d('+dx*delta+'px,'+(dy*delta-h*lift)+'px,0) rotateZ('+roll+'deg) rotateY('+spin+'deg)';
    pair.append(moving);back.style.opacity='0';
    const flick=moving.animate([
      {transform:pose(1,0,-180,-angle)},
      {transform:pose(.7,.055,-148,-10),offset:.29},
      {transform:pose(.25,.07,-56,6),offset:.63},
      {transform:pose(0,0,0,angle)}
    ],{duration:1580,easing:'cubic-bezier(.48,.06,.22,1)'});
    flick.oncancel=flick.onfinish=()=>{moving.remove();back.style.opacity='';};
  }
  function reveal(card,delay,again){
    if(disabled()||performance.now()-(last.get(card)||-3000)<2300)return;
    last.set(card,performance.now());
    if(card.classList.contains('gift-pair')){
      const sides=Array.from(card.querySelectorAll('img'));
      Promise.all(sides.map(i=>i.decode())).then(()=>{
        if(card.offsetWidth&&!disabled()&&!card.querySelector('.fly-card'))flip(card);
      }).catch(()=>{});
      return;
    }
    const poster=card.querySelector('.poster');
    if(poster){
      for(const [i,piece] of Array.from(poster.querySelectorAll('b,span,em')).entries()){
        piece.animate([{opacity:0,translate:'0 16px',clipPath:'inset(0 0 100% 0)'},{opacity:1,translate:'0 0',clipPath:'inset(-12% 0 -12% 0)'}],
         {duration:770,delay:delay+100*i,easing:ease,fill:'backwards'});
      }
    }
    const frame=poster||card.querySelector('.art-frame');
    if(!again){
      const cover=card.closest('.thumbs');
      frame.animate([
        {clipPath:cover?'inset(46% 0 46% 0)':'inset(0 0 95% 0)'},
        {clipPath:'inset(0 0 0 0)'}
      ],{duration:940,easing:ease,delay,fill:'backwards'});
    }
    const flare=document.createElement('i');
    flare.className='studio-light';flare.setAttribute('aria-hidden','true');
    frame.append(flare);
    const sweep=flare.animate([{transform:'translateX(-150%) skewX(-17deg)'},{transform:'translateX(370%) skewX(-17deg)'}],
      {duration:1050,delay:delay+(again?0:280),easing:'ease-in-out',fill:'both'});
    sweep.oncancel=sweep.onfinish=()=>flare.remove();
  }
  const seen=new IntersectionObserver(entries=>{
    let n=0;
    for(const e of entries){
      if(!e.isIntersecting)continue;
      reveal(e.target,Math.min(n++,2)*115,false);
      seen.unobserve(e.target);
    }
  },{threshold:.12});
  for(const card of document.querySelectorAll('.plate,.gift-pair')){
    const photo=card.querySelector(':scope > img');
    if(photo&&card.matches('.plate')){
      const frame=document.createElement('span');
      frame.className='art-frame';
      photo.replaceWith(frame);frame.append(photo);
    }
    seen.observe(card);
    card.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse')reveal(card,0,true);
    });
  }
})();
