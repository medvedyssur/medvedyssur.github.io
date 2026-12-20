const find=s=>document.querySelector(s)
const storeGet=k=>{try{return sessionStorage.getItem(k)}catch{return null}}
const storeSet=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}}
const dishes=[
 ['Карпаччо из свёклы','Козий сыр, микрозелень',620],
 ['Спаржа на гриле','Соус голландез, чёрный перец',710],
 ['Стейк на углях','Крем из сельдерея, демиглас',1690],
 ['Судак','Томаты, каперсы, зелёное масло',1120],
 ['Шоколадный мусс','Тёмный шоколад, вишня',490],
 ['Груша в сиропе','Ванильное мороженое, фисташки',530]
]
const image=i=>`<div class="food" style="--pos:${i%3*50}% ${i>2?100:0}%"></div>`
const cart=dishes.map((_,i)=>Math.min(99,Math.max(0,parseInt(storeGet('dish'+i),10)||0)))
const price=()=>cart.reduce((sum,n,i)=>sum+n*dishes[i][2],0)+' ₽'
function update(){
 cart.forEach((n,i)=>storeSet('dish'+i,n))
 find('#qty').textContent=cart.reduce((a,b)=>a+b,0)
 if(find('#total'))find('#total').textContent='Корзина · '+price()
}
const page=document.body.className
function menu(active){
 find('#filters').innerHTML=['Все','Закуски','Горячее','Десерты'].map((name,i)=>`<button data-filter="${i}" aria-pressed="${active===i}">${name}</button>`).join('')
 find('#dishes').innerHTML=dishes.map(([name,desc,cost],i)=>active&&Math.floor(i/2)!==active-1?'':`<article>${image(i)}<h2>${name}</h2><p>${desc}</p><div class="line"><strong>${cost} ₽</strong><button data-add="${i}">${addLabel(i)}</button></div></article>`).join('')
}
const addLabel=i=>cart[i]?'В корзине · '+cart[i]+'  +':'Добавить +'
function renderItems(){
 const checkout=page==='checkout'
 if(checkout)find('form').hidden=!cart.some(Boolean)
 find('#items').innerHTML=!cart.some(Boolean)?'<p>Корзина пуста</p><a class="primary" href="menu.html">Перейти в меню ↗</a>':
 cart.map((n,i)=>!n?'':`<div class="line">${image(i)}<strong>${dishes[i][0]}</strong>${checkout?n+' шт.':`<span><button aria-label="Убрать одну порцию" data-remove="${i}">−</button>${n}<button aria-label="Добавить порцию" data-add="${i}">+</button></span>`}${n*dishes[i][2]} ₽</div>`).join('')+'<h2>Итого　'+price()+'</h2>'+(checkout?'':'<div class="actions"><a href="menu.html">К меню</a><a href="checkout.html" class="primary">Оформить ↗</a></div>')
}
if(page==='menu')menu(0)
if(find('#items'))renderItems()
update()
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.addEventListener('click',e=>{
 const {add,remove,filter}=e.target.dataset
 if(filter){menu(+filter);find('[aria-pressed=true]').focus({preventScroll:true});return}
 if(!add&&!remove)return
 const i=Number(add||remove)
 if(!Number.isInteger(i)||i<0||i>=dishes.length)return
 cart[i]=Math.max(0,Math.min(99,cart[i]+(add?1:-1)));update()
 if(page==='menu')e.target.textContent=addLabel(i)
 else {renderItems();(find('[data-'+(add?'add':'remove')+'="'+i+'"]')||find('#items button')||find('#items a')).focus({preventScroll:true})}
})
if(page==='booking'){
 const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1)
 find('input').min=tomorrow.toLocaleDateString('sv-SE')
 const seat=find('select'),pics=['window','counter','room']
 const i=Number(new URLSearchParams(location.search).get('seat'))
 seat.selectedIndex=pics[i]?i:0
 seat.onchange=()=>{
   find('.split img').src='/velora/'+pics[seat.selectedIndex]+'.webp'
   find('.split img').alt=seat.selectedOptions[0].text
 }
 seat.onchange()
}
if(page==='checkout'){
 find('select').onchange=e=>{
 const field=find('input')
 field.disabled=field.parentNode.hidden=!!e.target.selectedIndex
 }
}
if(find('form'))find('form').onsubmit=e=>{
 e.preventDefault()
 if(page==='checkout'){cart.fill(0);update();find('#items').hidden=true}
 e.target.innerHTML='<h2 tabindex="-1">Демонстрация завершена</h2><p>'+(page==='booking'?'Реальная бронь не создана.':'Заказ не отправлен в ресторан.')+'</p><a href="./">На главную ↗</a>'
 find('form h2').focus()
}
find('.lang').onclick=e=>{
 if(page==='booking')e.currentTarget.search='?seat='+find('select').selectedIndex
}
