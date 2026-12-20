const find=s=>document.querySelector(s)
const storeGet=k=>{try{return sessionStorage.getItem(k)}catch{return null}}
const storeSet=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}}
const dishes=[
 ['Beet carpaccio','Goat cheese, microgreens',12],
 ['Grilled asparagus','Hollandaise, black pepper',14],
 ['Charcoal steak','Celeriac purée, demi-glace',34],
 ['Pike perch','Tomatoes, capers, herb oil',22],
 ['Chocolate mousse','Dark chocolate, cherry',10],
 ['Poached pear','Vanilla ice cream, pistachios',11]
]
const image=i=>`<div class="food" style="--pos:${i%3*50}% ${i>2?100:0}%"></div>`
const cart=dishes.map((_,i)=>Math.min(99,Math.max(0,parseInt(storeGet('dish'+i),10)||0)))
const price=()=>'$'+cart.reduce((sum,n,i)=>sum+n*dishes[i][2],0)
function update(){
 cart.forEach((n,i)=>storeSet('dish'+i,n))
 find('#qty').textContent=cart.reduce((a,b)=>a+b,0)
 if(find('#total'))find('#total').textContent='Cart · '+price()
}
const page=document.body.className
function menu(active){
 find('#filters').innerHTML=['All','Starters','Mains','Desserts'].map((name,i)=>`<button data-filter="${i}" aria-pressed="${active===i}">${name}</button>`).join('')
 find('#dishes').innerHTML=dishes.map(([name,desc,cost],i)=>active&&Math.floor(i/2)!==active-1?'':`<article>${image(i)}<h2>${name}</h2><p>${desc}</p><div class="line"><strong>$${cost}</strong><button data-add="${i}">${addLabel(i)}</button></div></article>`).join('')
}
const addLabel=i=>cart[i]?'In cart · '+cart[i]+'  +':'Add +'
function renderItems(){
 const checkout=page==='checkout'
 if(checkout)find('form').hidden=!cart.some(Boolean)
 find('#items').innerHTML=!cart.some(Boolean)?'<p>Your cart is empty</p><a class="primary" href="menu.html">Browse menu ↗</a>':
 cart.map((n,i)=>!n?'':`<div class="line">${image(i)}<strong>${dishes[i][0]}</strong>${checkout?n+' pcs':`<span><button aria-label="Remove serving" data-remove="${i}">−</button>${n}<button aria-label="Add serving" data-add="${i}">+</button></span>`}$${n*dishes[i][2]}</div>`).join('')+'<h2>Total　'+price()+'</h2>'+(checkout?'':'<div class="actions"><a href="menu.html">Menu</a><a href="checkout.html" class="primary">Checkout ↗</a></div>')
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
 e.target.innerHTML='<h2 tabindex="-1">Demo complete</h2><p>'+(page==='booking'?'No reservation was made.':'No order was sent.')+'</p><a href="./">Home ↗</a>'
 find('form h2').focus()
}
find('.lang').onclick=e=>{
 if(page==='booking')e.currentTarget.search='?seat='+find('select').selectedIndex
}
