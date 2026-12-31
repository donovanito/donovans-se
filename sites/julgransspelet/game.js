const $ = s => document.querySelector(s)
const tree = $('#tree'), nav = $('nav'), decor = $('#decor'), light = $('#light')
const names = ['Röd kula','Guldkula','Blå kula','Rosett','Polkagris','Pepparkaka','Stjärna','Ljus','Snöflinga','Glitter']
const starter = [[1,198,100],[0,152,174],[3,239,196],[2,202,247],[4,110,282],[1,290,295],[0,185,334],[5,256,376],[1,101,407],[2,320,436],[3,151,480],[0,246,495]]
let pieces = starter, selected = 0, audio, enabled = true, drag
const historyStack = []
try { pieces = JSON.parse(localStorage.hedvigsGran || 'null') || starter } catch {}
function bell(freq){
  if(!enabled || !window.AudioContext)return
  audio ||= new AudioContext()
  audio.resume()
  const osc = audio.createOscillator(), gain = audio.createGain()
  osc.frequency.value = freq
  gain.gain.value = .065
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.55)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime+.56)
}
$('#sound').onclick = e=>{
  enabled = !enabled
  e.currentTarget.setAttribute('aria-pressed',enabled)
  $('#waves').setAttribute('d',enabled?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
  bell(900)
}
function select(n){
  selected=n
  for(const b of nav.children)b.setAttribute('aria-pressed',+b.dataset.n===n)
}
for(const n of [0,1,2,3,4,5,7,8,9]){
  const b=document.createElement('button')
  b.dataset.n=n
  b.setAttribute('aria-label',names[n])
  b.innerHTML='<img alt="" src="'+(n===9?'glitter.svg':n+'.webp')+'">'
  b.onclick=()=>select(n)
  nav.append(b)
}
select(0)
function position(el,x,y){
  el.style.left=x/4+'%'
  el.style.top=y/6+'%'
}
const bulbs=[]
// Follow alternating sweeps of the cable, starting at the lowest branch.
for(let row=0;row<6;row++){
  const w=168-row*28, y=459-row*77, dir=row%2?-1:1
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d','M'+(200-dir*w)+' '+y+' Q200 '+(y+102-row*13)+' '+(200+dir*w)+' '+(y-28))
  path.setAttribute('fill','none')
  path.setAttribute('stroke','#b49551')
  path.setAttribute('stroke-width','1.8')
  $('#cord').append(path)
  const count=15-2*row
  for(let i=0;i<count;i++){
    const p=path.getPointAtLength(path.getTotalLength()*i/(count-1))
    const bulb=document.createElement('i')
    position(bulb,p.x,p.y)
    bulbs.push(bulb)
    $('#lamps').append(bulb)
  }
}
for(const [x,y] of [[184,38],[197,24],[200,10]]){
  const tip=document.createElement("i")
  position(tip,x,y)
  bulbs.push(tip)
  $("#lamps").append(tip)
}
let timer
light.onclick=()=>{
  const on=document.body.classList.toggle('on')
  light.querySelector('span').textContent=on?'Släck granen':'Tänd granen'
  clearTimeout(timer)
  tree.classList.remove('lit')
  bulbs.forEach(b=>b.classList.remove('hot'))
  if(!on)return
  bell(640)
  let i=0
  function step(){
    if(i===bulbs.length){
      tree.classList.add('lit')
      bell(1320)
      bell(1980)
      return
    }
    bulbs[i++].classList.add('hot')
    timer=setTimeout(step,i===bulbs.length?360:65)
  }
  step()
}
function glitter(points){
  const c=document.createElement('canvas')
  c.width=800;c.height=1200
  c.style.cssText='position:absolute;width:100%;height:100%'
  const ctx=c.getContext('2d')
  ctx.scale(2,2)
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1], dx=points[i][0]-x, dy=points[i][1]-y
    const len=Math.hypot(dx,dy)
    for(let j=0;j<len;j+=.55){
      const a=x+dx*j/len,b=y+dy*j/len,r=j*17+i*3
      ctx.strokeStyle=['#a35710','#f8b42a','#ffe283','#fff9d6'][Math.floor(j*2)%4]
      ctx.lineWidth=1.6
      ctx.beginPath()
      ctx.moveTo(a-6*Math.cos(r),b-6*Math.sin(r))
      ctx.lineTo(a+6*Math.cos(r),b+6*Math.sin(r))
      ctx.stroke()
    }
  }
  return c
}
function draw(){
  decor.replaceChildren()
  pieces.forEach(([n,x,y,path])=>{
    if(path){decor.append(glitter(path));return}
    const img=new Image()
    img.src=n+'.webp'
    img.className='piece'
    img.style.width=(n===3?13:n===7?12:10)+'%'
    position(img,x,y)
    decor.append(img)
  })
  $('#undo').disabled=!historyStack.length&&!pieces.length
}
function save(next,remember=true){
  if(remember)historyStack.push(pieces)
  if(historyStack.length>60)historyStack.shift()
  pieces=next
  try{localStorage.hedvigsGran=JSON.stringify(pieces)}catch{}
  draw()
}
draw()
$('#undo').onclick=()=>save(historyStack.pop() || pieces.slice(0,-1),false)
$('#reset').onclick=()=>$('#restart').showModal()
$('#restart').onclose=e=>{
  if(e.target.returnValue==='yes'){
    save([])
    if(document.body.classList.contains('on'))light.click()
  }
}
$('#help').onclick=()=>$('#guide').showModal()
function point(e){
  const rect=tree.getBoundingClientRect()
  return [(e.clientX-rect.x)*400/rect.width,(e.clientY-rect.y)*600/rect.height]
}
const widthAt=y=>Math.min(177,14+y*.37)
const inside=([x,y])=>y>=49&&y<=530&&Math.abs(x-200)<=widthAt(y)+9
document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return
  const b=e.target.closest('nav button')
  if(!b&&!tree.contains(e.target))return
  const [x,y]=point(e)
  if(b)select(+b.dataset.n)
  const index=b?-1:pieces.findLastIndex(([n,a,d,path])=>path?
    path.some(p=>Math.hypot(x-p[0],y-p[1])<10):Math.hypot(x-a,y-d)<22)
  const n=index<0?selected:pieces[index][0]
  drag={n,index,b,x,y,path:[],moving:false}
  if(!b&&inside([x,y]))drag.path.push([x,y])
  e.target.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
  if(!drag||!e.isPrimary)return
  const p=point(e),d=drag
  if(!d.moving&&Math.hypot(p[0]-d.x,p[1]-d.y)<8)return
  d.moving=true
  if(selected===9){d.n=9;d.index=-1}
  if(d.n===9&&inside(p)){
    const last=d.path.at(-1)
    if(!last||Math.hypot(last[0]-p[0],last[1]-p[1])>4){
      d.path.push(p)
      d.preview?.remove()
      d.preview=glitter(d.path)
      tree.append(d.preview)
    }
    d.ghost?.remove()
    return
  }
  if(!d.ghost){
    d.ghost=new Image()
    d.ghost.className='ghost'
    d.ghost.src=d.n===9?'glitter.svg':d.n+'.webp'
    document.body.append(d.ghost)
  }
  d.ghost.style.left=e.clientX+'px'
  d.ghost.style.top=e.clientY+'px'
})
function release(){
  drag?.ghost?.remove()
  drag?.preview?.remove()
  drag=null
}
document.addEventListener('pointercancel',release)
document.addEventListener('pointerup',e=>{
  if(!drag||!e.isPrimary)return
  const {n,index,b,moving,path}=drag
  release()
  if(b&&!moving)return
  const [x,y]=point(e)
  const next=pieces.filter((_,i)=>i!==index)
  if(index>=0&&!moving){save(next);bell(460);return}
  if(n===9&&path.length>2)next.push([n,x,y,path])
  else if(!inside([x,y]))return
  else if(n===9){
    const w=widthAt(y)*.88
    next.push([n,x,y,Array.from({length:61},(_,i)=>[200+w*(i/30-1),y+18*Math.sin(Math.PI*i/60)-9])])
  }else next.push([n,x,y])
  save(next)
  bell(850+n*55)
})
const snow=$('#snow'),ctx=snow.getContext('2d')
const flakes=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random()*2+.45])
function fall(){
  if(snow.width!==innerWidth||snow.height!==innerHeight){
    snow.width=innerWidth;snow.height=innerHeight
  }
  ctx.clearRect(0,0,snow.width,snow.height)
  for(const f of flakes){
    f[1]=(f[1]+f[2]*.00032)%1
    ctx.beginPath()
    ctx.fillStyle='rgba(255,255,255,'+(.2+f[2]*.21)+')'
    ctx.arc(f[0]*snow.width+12*Math.sin(f[1]*9),f[1]*snow.height,f[2],0,7)
    ctx.fill()
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(fall)
}
fall()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')

// Safari can still zoom on a second tap. Pointer events handle the tree,
// but buttons need their click even when we cancel the native gesture.
let lastTap
document.addEventListener('touchend', e=>{
  if(e.touches.length || e.changedTouches.length!==1){
    lastTap=null
    return
  }
  const {clientX:x,clientY:y}=e.changedTouches[0]
  const time=e.timeStamp
  if(lastTap && time-lastTap.time<400 && Math.hypot(x-lastTap.x,y-lastTap.y)<40 && e.cancelable){
    e.preventDefault()
    const button=e.target.closest('button')
    if(button && button.contains(document.elementFromPoint(x,y)))button.click()
  }
  lastTap={x,y,time}
},{passive:false})
document.addEventListener('dblclick', e=>e.preventDefault())
