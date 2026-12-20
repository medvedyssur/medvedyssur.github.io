const $ = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = $('header');
if (header) {
  const toggle = $('.hamb'), menu = $('nav');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
    if (open) menu.querySelector('a').focus();
  };
  toggle.onclick = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget) && event.relatedTarget !== toggle) setMenu(false);
  });
  menu.onclick = () => setMenu(false);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {setMenu(false);toggle.focus();}
  });
  const shade = () => header.classList.toggle('scrolled', scrollY > 16);
  shade();addEventListener('scroll', shade, {passive:true});
}
const storage = {
  get(key){try{return sessionStorage.getItem('na-'+key)}catch{return null}},
  set(key,value){try{sessionStorage.setItem('na-'+key,value)}catch{}}
};
const en = document.documentElement.lang === 'en';
const languageLinks = all('.langs a');
function syncLanguageLinks() {
  for (const link of languageLinks) {
    const target = new URL(link.href);
    target.search = location.search;
    target.hash = location.hash;
    link.href = target.href;
  }
}
syncLanguageLinks();
addEventListener('hashchange', syncLanguageLinks);
for (const link of languageLinks) link.addEventListener('click', () => {
  try { localStorage.setItem('medvedys-language', link.lang); } catch {}
});
const projects = $('#projects');
const strip = projects && $('.filters');
if (projects && strip) {
  const arrows = all('[data-scroll]');
  function updateArrows() {
    arrows[0].disabled = strip.scrollLeft <= 1;
    arrows[1].disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
  }
  for (const arrow of arrows) arrow.onclick = () => strip.scrollBy({
    left: Number(arrow.dataset.scroll) * strip.clientWidth * .8,
    behavior: reduced.matches ? 'instant' : 'smooth'
  });
  strip.addEventListener('scroll', updateArrows, {passive:true});
  new ResizeObserver(updateArrows).observe(strip);
  const plurals = new Intl.PluralRules(en ? 'en' : 'ru');
  function applyFilter() {
    const requested = new URL(location.href).searchParams.get('filter') || 'automation';
    const buttons = all('[data-filter]');
    const active = buttons.some(b => b.dataset.filter === requested) ? requested : 'all';
    projects.dataset.active = active;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === active));
    let count = 0;
    for (const group of all('[data-group]')) {
      group.hidden = active !== 'all' && group.dataset.group !== active;
      if (!group.hidden) count += all('.plate,.web-link,.related a', group).length;
    }
    const forms = en ? {one:'project',other:'projects'} : {one:'проект',few:'проекта',many:'проектов',other:'проекта'};
    $('#count').textContent = count + ' ' + forms[plurals.select(count)];
    const selected = strip.querySelector('[aria-pressed=true]');
    if (strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft += selected.getBoundingClientRect().left - strip.getBoundingClientRect().left - 5;
    }
    updateArrows();
    syncLanguageLinks();
  }
  for (const button of all('[data-filter]')) button.onclick = () => {
    const url = new URL(location.href);
    if (button.dataset.filter === 'automation') url.searchParams.delete('filter');
    else url.searchParams.set('filter', button.dataset.filter);
    url.hash = 'projects';
    history.pushState(null, '', url);
    applyFilter();
    projects.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
  };
  applyFilter();
  addEventListener('popstate', applyFilter);
}


if (document.querySelector(".hero")) {
  if (!storage.get('visited')) {document.body.classList.add('intro');storage.set('visited','1');}
  const sectionObserver=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      for(const link of all('nav a')){if(link.hash==='#'+e.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
    }
  },{rootMargin:'-10% 0px -55% 0px'});
  all('main section[id]').forEach(s=>sectionObserver.observe(s));
  const appearance=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');appearance.unobserve(e.target);}
  },{threshold:.04});
  all('.project,.section').forEach(e=>appearance.observe(e));
  $('#copy').onclick=async()=>{
    const email='medvedyssur@gmail.com';
    try{
      if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(email);
      else{const input=document.createElement('textarea');input.value=email;document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();$('#copy').focus();if(!ok)throw Error();}
      $('#status').textContent=en ? 'Email address copied' : 'Адрес скопирован';
    }catch{$('#status').textContent=en ? 'Select the email address and copy it manually.' : 'Выделите адрес почты и скопируйте его вручную.';}
  };
}
const dialog=$('dialog');
if(dialog){
  let shots=[];let index=0,startX=0,startY=0;
  const area=document.createElement('div'),zoom=document.createElement('button')
  area.className='zoom-area'
  zoom.className='zoom-toggle'
  const viewer=$('.viewer',dialog)
  $('img',viewer).replaceWith(area)
  viewer.append(zoom)
  function scale(full){
    area.classList.toggle('full',full)
    zoom.textContent=full?(en?'Fit':'Вписать'):'1:1'
    zoom.setAttribute('aria-label',full?(en?'Fit to screen':'Вписать в экран'):(en?'Original size':'Исходный размер'))
    area.scrollTo(0,0)
  }
  zoom.onclick=()=>scale(!area.classList.contains('full'))
  area.onclick=e=>{
    if(Math.abs(e.clientX-startX)<40 || e.pointerType!=='touch')zoom.click()
  }
  function show(i){
    index=(i+shots.length)%shots.length;
    const shot=shots[index],source=$('img',shot),poster=$('.poster',shot)
    area.replaceChildren(poster?poster.cloneNode(true):new Image())
    const image=$('img',area)
    image.loading='eager'
    image.src=shot.dataset.full || source.src;image.alt=source.alt
    scale(false)
    $('.viewer-nav span').textContent=(index+1)+' / '+shots.length+' · '+source.alt;
    $('[data-prev]').hidden=$('[data-next]').hidden=shots.length<2;
  }
  for (const el of all('[data-shot]')) el.onclick = () => {
    shots = all('[data-shot]', el.closest('.collection,.web-pair') || document);
    show(shots.indexOf(el)); dialog.showModal();
  };
  $('[data-close]').onclick=()=>dialog.close();
  $('[data-prev]').onclick=()=>show(index-1);$('[data-next]').onclick=()=>show(index+1);
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1);});
  dialog.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
  dialog.addEventListener('touchend',e=>{if(area.classList.contains('full'))return;const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy))show(index+(dx<0?1:-1));},{passive:true});
}
for(const t of all('footer time'))t.textContent=String(new Date().getFullYear());
if (header && (!CSS.supports('animation-timeline:scroll()') || reduced.matches)) {
  let pending = false;
  function refreshProgress() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      const range = document.documentElement.scrollHeight - innerHeight;
      header.style.setProperty('--progress', range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0);
      pending = false;
    });
  }
  addEventListener('scroll', refreshProgress, {passive:true});
  new ResizeObserver(refreshProgress).observe(document.body);
}



const caseBack = document.querySelector('.case .back');
if (caseBack && document.referrer) {
  try {
    const previous = new URL(document.referrer);
    const allowed = ['all','automation','web','thumbs','ads','products','print'];
    const filter = previous.searchParams.get('filter');
    if (previous.origin === location.origin && allowed.includes(filter)) {
      caseBack.href = '/' + document.documentElement.lang + '/?filter=' + filter + '#projects';
    }
  } catch {}
}
for(const feature of all('.feature')){
 const canvas=$('.canvas',feature), picture=$('img',canvas)
 const label=picture.alt.split(' — ')[0]
 for(const button of all('[data-screen]',feature))button.onclick=()=>{
  const mobile=button.dataset.screen.includes('mobile')
  for(const other of all('[data-screen]',feature))other.setAttribute('aria-pressed',String(other===button))
  picture.src='/assets/'+button.dataset.screen+'.webp'
  picture.alt=label+' — '+button.textContent
  canvas.classList.toggle('mobile',mobile)
  if(!reduced.matches)picture.animate([{opacity:.3},{opacity:1}],{duration:380})
 }
}
