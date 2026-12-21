const products=[
['Balance','Botanical Tea','#A3B18A','A loose blend of whole flowers and leaves. Sweet chamomile gives way to a clean, minty finish.','Chamomile, lemon balm, spearmint.','Before the day begins','Open a window and put the kettle on.','Steep a spoonful of Balance for five minutes. Watch the flowers open.','Take the first three sips before you look at your phone.'],
['Peace','Aromatherapy Oil','#C7B3D6','A pocket-sized blend with a bright citrus opening and a dry, woody base.','Jojoba oil, lavender, sweet orange and cedarwood oils.','Between appointments','Close your notebook and let your hands fall open.','Place a drop of Peace on a cotton cloth.','Notice how the scent changes over three slow breaths.'],
['Rest','Pillow Mist','#7DA7D9','A fine linen spray with soft notes of lavender and the faint sweetness of orange blossom.','Water, lavender hydrosol, neroli hydrosol, radish root ferment.','As the light fades','Dim the lights and turn back the covers.','Mist your pillow lightly with Rest and let the linen dry.','Lie down and feel the weight of your head settle into the pillow.'],
['Ease','Botanical Balm','#D9B562','A golden balm that melts on contact with warm hands. A little goes a long way on dry knuckles.','Calendula-infused sunflower oil, shea butter, beeswax.','After a day of working with your hands','Wash your hands in warm water and pat them dry.','Warm a little Ease between your palms.','Trace a slow circle around each knuckle with your thumb.']]

const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width: 740px)')
const modal = $('dialog'), result = $('#result'), nav = $('nav')
const arrow = '<svg class="arrow" aria-hidden="true"><use href="#arrow"/></svg>'
const ease = 'cubic-bezier(.21,.78,.23,1)'
function animate(el, frames, duration = 480, delay = 0, easing = ease) {
  if (!motion.matches) return el.animate(frames, {duration, delay, easing, fill:'backwards'})
}
function rise(el, delay=0, distance=11, duration=480) {
  animate(el, [{opacity:0,transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}], duration, delay)
}

// Each blend has a cut for photography, a stone outline and a hand-drawn symbol.
const cuts = [
  '50% 50% 42% 58%/61% 44% 56% 39%',
  '61% 39% 57% 43%/47% 53% 47% 53%',
  '42% 58% 50% 50%/57% 42% 58% 43%',
  '55% 45% 62% 38%/44% 61% 39% 56%'
]
const shapes = [
  '66% 34% 48% 52%/68% 53% 47% 32%',
  '44% 56% 65% 35%/56% 44% 56% 44%',
  '57% 43% 34% 66%/38% 62% 38% 62%',
  '63% 37% 56% 44%/56% 60% 40% 44%'
]
const symbols = [
  ['M4 32Q15 29 24 32T44 32','M13 30a11 11 0 0 1 22 0','M24 8v5M10 14l4 4M38 14l-4 4M5 23l3 1M43 23l-3 1','M16 39q6-2 14 0'],
  ['M5 18C15 9 29 27 37 15C42 7 28 5 29 13','M3 26C15 15 34 37 45 21','M8 34C17 26 31 43 38 33'],
  ['M32 7C25 18 31 30 43 30A18 18 0 1 1 32 7Z','M37 11Q37 18 43 18Q37 18 37 24Q37 18 31 18Q37 18 37 11Z'],
  ['M10 40C20 36 23 23 35 17','M15 36C9 15 30 14 40 7C44 29 31 39 15 36Z','M24 27l-1-7M24 27l9-1']
]
function styleFor(i) {
  return `--c:${products[i][2]};--pos:${i%2*100}% ${i>1?100:0}%;--delay:${i*.12}s;--cut:${cuts[i]};--shape:${shapes[i]}`
}
products.forEach(([name,type], i) => {
  const motif = symbols[i].map(d => `<path pathLength="1" d="${d}"/>`).join('')
  $('#goods').insertAdjacentHTML('beforeend', `
    <button data-id="${i}" style="${styleFor(i)}" aria-haspopup="dialog">
      <span class="photo"></span><strong>${name}${arrow}</strong>${type}
    </button>`)
  $('#stones').insertAdjacentHTML('beforeend', `
    <button style="${styleFor(i)}" aria-pressed="false" aria-controls="result">
      <span class="pebble"></span><svg aria-hidden="true" class="motif" viewBox="0 0 48 48">${motif}</svg>${name}
    </button>`)
})

const stones = all('#stones button')
function choose(i, fromProduct = false) {
  stones.forEach((s,j) => s.setAttribute('aria-pressed', j === i))
  const p = products[i]
  result.innerHTML = `
    <div class="ritual">
      <small class="tone" style="${styleFor(i)}">${p[0]}</small>
      <h3>${p[5]}</h3>
      <ol>${p.slice(6).map((t,j)=>`<li><span aria-hidden="true">0${j+1}</span>${t}</li>`).join('')}</ol>
      <button class="suggestion" data-id="${i}" aria-haspopup="dialog">
        <span class="photo" style="${styleFor(i)}"></span>
        <span>${p[0]}<small>${p[1]}</small></span>${arrow}
      </button>
      <button class="rechoose">Choose another stone ${arrow}</button>
    </div>`
  all('#result h3,#result li,#result button').forEach((el,j)=>rise(el, j*40, 8, 425))
  $('.rechoose').onclick = () => {
    stones[i].focus({preventScroll:true})
    $('#rituals').scrollIntoView({block:'start'})
  }
  if (fromProduct) {
    if (location.hash !== '#rituals') history.pushState(null,'','#rituals')
    stones[i].focus({preventScroll:true})
  }
  frameRitual(fromProduct)
  if (result.classList.contains('compact-result') && stones[i].matches(':focus-visible')) {
    // Keep keyboard navigation with the visible steps.
    const heading=result.querySelector('h3')
    heading.tabIndex=-1
    heading.focus({preventScroll:true})
  }
}
// On shorter screens give the steps their own view, with the choice still identified.
function frameRitual(fromProduct,measureOnly=false) {
  if (!result.querySelector('.ritual')) return
  const bar=nav.getBoundingClientRect()
  const docked=bar.top>innerHeight/2
  const unit = Math.max(1,bar.height / (docked ? 54 : 50))
  const top=docked?20*unit:bar.height+(innerHeight<=390?20:36*unit)
  const bottom=docked?bar.top-20*unit:innerHeight-24*unit
  const stoneTop=$('#stones').getBoundingClientRect().top
  result.classList.remove('compact-result')
  const compact=result.getBoundingClientRect().bottom-stoneTop>bottom-top
  result.classList.toggle('compact-result',compact)
  if (measureOnly) return
  const rect=result.getBoundingClientRect()
  const first=compact?rect.top:$('#rituals h2').getBoundingClientRect().top
  const move=Math.min(rect.top-top,rect.bottom-bottom)
  if(compact || fromProduct)scrollBy({top:Math.max(first-top,move)})
  else if(move>0 || rect.top<top)scrollBy({top:move})
}
stones.forEach((stone,i)=>stone.onclick=()=>{
  if(stone.getAttribute('aria-pressed')==='true')frameRitual(false)
  else choose(i)
})

// Keep the same close, previous and next buttons mounted as the product changes.
$('article').innerHTML = `
  <div class="gallery">
    <div class="plate"><div class="photo" role="img"></div><span class="seal" aria-hidden="true"></span></div>
    <div class="pager">
      <button aria-label="Previous product">${arrow}</button>
      <small aria-hidden="true"></small>
      <button aria-label="Next product">${arrow}</button>
    </div>
  </div>
  <div>
    <div class="description"></div><span class="sr" id="change" aria-live="polite"></span>
    <button class="pill filled" id="tryIt">Try this ritual ${arrow}</button>
  </div>`
const image = $('.gallery .photo')
// Measure the longest blend in the grid so that the pager stays under the thumb.
$('.description').innerHTML = products.map((p,j) => `
  <div class="blend" id="blend-${j}">
    <small>${p[1]}</small><h2 id="name-${j}">${p[0]}</h2>
    <p>${p[3]}</p>
    <h3>Ingredients</h3><p>${p[4]}</p>
    <h3>Suggested ritual</h3><p>${p.slice(6).join(' ')}</p>
  </div>`).join('')
let currentProduct = 0, closing = false, returnTo = null
function showProduct(i, direction = 0) {
  // Preserve the outgoing photo at the finger's release position while the next one arrives.
  $('.plate .outgoing')?.remove()
  const plate = $('.plate')
  const offset = parseFloat(image.style.translate) || 0
  if (direction && !motion.matches) {
    const old = image.cloneNode(false)
    old.classList.add('outgoing')
    old.setAttribute('aria-hidden','true')
    old.style.cssText = plate.style.cssText
    plate.insertBefore(old, $('.seal'))
    const fade = animate(old, [
      {opacity:1,transform:'translateX('+offset+'px)'},
      {opacity:0,transform:'translateX('+(offset-direction*17)+'px)'}
    ], 260)
    fade.finished.then(()=>old.remove(),()=>old.remove())
  }
  image.style.translate=''
  currentProduct = (i + products.length) % products.length
  const p = products[currentProduct]
  const back = returnTo?.matches('.suggestion') && +returnTo.dataset.id === currentProduct
  $('#tryIt').innerHTML = back ? arrow+' Back to your ritual' : 'Try this ritual '+arrow
  $('#tryIt').classList.toggle('back',back)
  $('.plate').style.cssText = styleFor(currentProduct)
  $('.seal').replaceChildren(stones[currentProduct].querySelector('svg').cloneNode(true))
  image.setAttribute('aria-label', p[0]+' '+p[1])
  $('.pager small').textContent = '0'+(currentProduct+1)+' / 04'
  all('.blend').forEach((el,j)=>{
    el.setAttribute('aria-hidden',j!==currentProduct)
    el.style.visibility = j===currentProduct ? 'visible':'hidden'
    el.querySelector('h2').id = j===currentProduct ? 'title' : 'name-'+j
  })
  $('#change').textContent=direction ? p[0]+', '+p[1]+', '+(currentProduct+1)+' of '+products.length : ''
  modal.scrollTop = 0
  if (direction) {
    animate(image,[{opacity:.24,transform:'translateX('+direction*22+'px)'},{opacity:1,transform:'none'}],320)
    rise($('.description'), 0, 5, 270)
  }
}
function step(dir) {if(!closing) showProduct(currentProduct+dir,dir)}
all('.pager button').forEach((btn,i)=>btn.onclick=()=>step(i?1:-1))
modal.onkeydown = e => {
  if (e.key==='ArrowRight') step(1)
  if (e.key==='ArrowLeft') step(-1)
}
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-id]')
  if (!btn || modal.open) return
  // Stop any ongoing anchor scroll at the position where the product was opened.
  scrollTo({top:scrollY,behavior:'instant'})
  returnTo = btn
  showProduct(+btn.dataset.id)
  modal.showModal()
  modal.scrollTop = 0
  if (mobile.matches) {
    animate(modal,[{transform:'translateY(100%)'},{transform:'none'}],470)
  } else {
    animate(modal,[{opacity:0,transform:'translateY(10px) scale(.965)'},{opacity:1,transform:'none'}],380)
    animate(image,[{transform:'scale(.94)'},{transform:'none'}],590)
  }
  rise($('.description'),46,7,340)
})
async function dismiss() {
  if (closing || !modal.open) return false
  closing = true
  // Start from the current position even if the sheet is still arriving.
  const {transform,opacity}=getComputedStyle(modal)
  modal.classList.add('leaving')
  const end = mobile.matches ? {transform:'translateY(100%)'} : {opacity:0,transform:'scale(.98) translateY(10px)'}
  const animation = animate(modal,[{transform,opacity},end],245,0,'cubic-bezier(.35,0,.65,1)')
  if(animation) {
    animation.effect.updateTiming({fill:'both'})
    await animation.finished.catch(()=>{})
  }
  modal.close()
  modal.getAnimations().forEach(a=>a.cancel())
  if(returnTo?.isConnected) returnTo.focus({preventScroll:true})
  modal.style.transform=''
  modal.classList.remove('leaving')
  closing=false
  return true
}
modal.oncancel = e => {e.preventDefault();dismiss()}
$('#closeBtn').onclick = dismiss
modal.onclick = e => {
  if(e.target !== modal) return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dismiss()
}
$('#tryIt').onclick = async () => {
  const back = $('#tryIt').classList.contains('back')
  if (!await dismiss()) return
  if (back) returnTo.focus({preventScroll:true})
  else choose(currentProduct,true)
}
window.addEventListener('popstate',()=>{ if(modal.open) dismiss() })

// Swipe the picture to browse, or pull down from the sheet handle.
let gesture
modal.onpointerdown = e => {
  if (!e.isPrimary || e.button || closing || !e.target.matches('.handle,.gallery .photo'))return
  if (e.target===image) image.getAnimations().forEach(a=>a.finish())
  gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,pull:e.target.matches('.handle')}
  e.target.setPointerCapture(e.pointerId)
}
modal.onpointermove = e => {
  if (gesture?.id!==e.pointerId || motion.matches)return
  if (gesture.pull) modal.style.transform='translateY('+Math.max(0,e.clientY-gesture.y)+'px)'
  else image.style.translate=Math.max(-26,Math.min(26,(e.clientX-gesture.x)*.25))+'px'
}
modal.onpointercancel = modal.onpointerup = e => {
  if (gesture?.id!==e.pointerId)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
  const pull=gesture.pull, valid=e.type==='pointerup'
  gesture=null
  if (pull && valid && dy>70) {dismiss();return}
  if (pull) {
    animate(modal,[{transform:getComputedStyle(modal).transform},{transform:'none'}],300)
    modal.style.transform=''
  } else {
    const start=getComputedStyle(image).translate
    if (valid && Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1)
    else {
      image.style.translate=''
      animate(image,[{translate:start},{translate:'none'}],215)
    }
  }
}

const email=$('form input'), warning=$('#warning')
const notice=$('#note').textContent
email.oninvalid=e=>{
  e.preventDefault()
  email.setAttribute('aria-invalid','true')
  email.setAttribute('aria-describedby','warning note')
  warning.textContent=email.validity.valueMissing?'Enter your email address.':'Use an address like name@example.com.'
  email.focus()
  email.closest("footer > div").scrollIntoView({block:"nearest",behavior:"instant"})
}
email.oninput=()=>{
  email.removeAttribute('aria-invalid')
  email.setAttribute('aria-describedby','note')
  warning.textContent=''
  if ($('#note').textContent!==notice) $('#note').textContent=notice
}
$('form').onsubmit = e => {
  e.preventDefault()
  e.target.reset()
  const status = $('[role=status]')
  status.textContent='Thank you! Preview only · No address saved.'
  animate(status,[{opacity:0},{opacity:1}])
}

// Keep the pill aligned on font changes, scrolling and direct manipulation.
const sections = all('section,footer'), links = all('nav a')
// Clip the contrast layer to the moving pill, keeping the accessible links in one place.
$('nav i').replaceChildren(...links.map(a=>{
  const label=document.createElement('span')
  label.textContent=a.textContent
  return label
}))
let active, pending, drag, queued=false, timer
function highlight(link) {
  links.forEach(a=>a.classList.toggle('active',a===link))
  nav.style.setProperty('--x',link.offsetLeft+'px')
  nav.style.setProperty('--width',link.offsetWidth+'px')
}
function resetTarget() {
  pending=null
  scrollState(true)
}
function scrollState(force=false) {
  queued=false
  const bottom=innerHeight+scrollY>=document.documentElement.scrollHeight-3
  const current=bottom ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.35).at(-1)
  nav.classList.toggle('compact',scrollY>64)
  if(current!==active || force){
    active=current
    const link=links.find(a=>a.hash==='#'+active?.id) || links[0]
    links.forEach(a=>a===link ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
    if (!drag && !pending) highlight(link)
  }
  if(!motion.matches){
    const photo=$('.portrait').getBoundingClientRect()
    if (photo.bottom>0 && photo.top<innerHeight) {
      $('.portrait img').style.transform='translateY('+Math.max(-11,Math.min(0,-8+photo.top/innerHeight*9))+'%)'
    }
    if(scrollY<innerHeight*1.3) {
      $('.hero').style.translate='0 '+Math.min(16,scrollY*.04)+'px'
      $('.wave').style.transform='scaleY('+(1+Math.min(1,scrollY/innerHeight)*.14)+')'
    }
  }
}
function onScroll(){
  if(pending) {
    clearTimeout(timer)
    timer=setTimeout(resetTarget,125)
  }
  if(!queued){queued=true;requestAnimationFrame(()=>scrollState())}
}
addEventListener('scroll',onScroll,{passive:true})
let lastWidth=innerWidth, lastHeight=innerHeight, resizeTimer
addEventListener('resize',()=>{
  scrollState(true)
  if (lastWidth!==innerWidth || (!matchMedia('(pointer:coarse)').matches && lastHeight!==innerHeight)) {
    lastWidth=innerWidth
    lastHeight=innerHeight
    frameRitual(false,true)
    // Once resizing settles, uncover a recommendation still in the reading area.
    clearTimeout(resizeTimer)
    resizeTimer=setTimeout(()=>{
      if(modal.open || active!==$('#rituals') || pending)return
      const item=result.querySelector('.suggestion')
      if(!item)return
      const bar=nav.getBoundingClientRect()
      const edge=bar.top>innerHeight/2 ? bar.top : innerHeight
      const rect=item.getBoundingClientRect()
      if(rect.top<innerHeight && rect.bottom>edge-12 && result.getBoundingClientRect().top>0)
        frameRitual(false)
    },150)
  }
})
new ResizeObserver(()=>scrollState(true)).observe(nav)
scrollState(true)
document.fonts.ready.then(()=>{
  scrollState(true)
  requestAnimationFrame(()=>nav.classList.add('ready'))
})
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link || link.hash==='#main' || e.defaultPrevented || e.metaKey || e.ctrlKey)return
  pending=links.find(a=>a.hash===link.hash)
  if(pending){
    highlight(pending)
    clearTimeout(timer)
    timer=setTimeout(resetTarget,1100)
  }
})
let dragged=false
nav.addEventListener('click',e=>{
  if(dragged && e.isTrusted && e.detail>0){e.preventDefault();dragged=false}
},true)
nav.onpointerdown=e=>{
  dragged=false
  if(!e.isPrimary || e.button || !e.target.matches('a'))return
  drag={id:e.pointerId,x:e.clientX,over:e.target}
}
nav.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  if(!drag.moved && Math.abs(e.clientX-drag.x)<7)return
  if(!drag.moved) {
    drag.moved=true
    nav.setPointerCapture(e.pointerId)
    nav.classList.add('dragging')
  }
  const next=links.find(a=>a.getBoundingClientRect().right>e.clientX)||links.at(-1)
  if(next!==drag.over){drag.over=next;highlight(next)}
}
function finishDrag(e){
  if(drag?.id!==e.pointerId)return
  const last=drag
  drag=null
  nav.classList.remove('dragging')
  dragged=Boolean(last.moved)
  if(last.moved && e.type==='pointerup' && Math.abs(e.clientY-nav.getBoundingClientRect().top-nav.offsetHeight/2)<nav.offsetHeight/2+35)last.over.click()
  else if(last.moved)resetTarget()
}
window.addEventListener('pointerup',finishDrag)
window.addEventListener('pointercancel',finishDrag)
window.addEventListener('blur',()=>{drag=null;nav.classList.remove('dragging');resetTarget()})

const observer = new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return
    const index=target.matches('button')?[...target.parentNode.children].indexOf(target):0
    if(target.closest('#stones'))target.classList.add('arrived')
    rise(target,index*42)
    observer.unobserve(target)
  })
},{threshold:.05})
all('.portrait,#goods button,#stones button,section h2,.stack').forEach(el=>observer.observe(el))
rise($('.hero'),0,8,530)
all('#home .pill,#about .pill,#stones button').forEach(a=>{
  a.onpointermove=e=>{
    if(e.pointerType!=='mouse'||motion.matches)return
    const r=a.getBoundingClientRect()
    a.style.translate=((e.clientX-r.left-r.width/2)*.032)+'px '+((e.clientY-r.top-r.height/2)*.032)+'px'
  }
  a.onpointerleave=()=>a.style.translate=''
})
motion.onchange=()=>{
  if(motion.matches){
    $('.wave').style.transform=''
    $('.hero').style.translate=''
    $('.portrait img').style.transform=''
    document.getAnimations().filter(a=>a.playState==='running' && a.effect.getTiming().iterations!==Infinity).forEach(a=>a.finish())
  }
  scrollState(true)
}
