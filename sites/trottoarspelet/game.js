const $=s=>document.querySelector(s)
const person=$('#person'), hint=$('#hint span'), dialog=$('dialog')
const names=['Kvinna med hund','Man med barnvagn','Vuxen och barn','Man med käpp']
let who=0,score=0,looks=0,busy=false,sound=true,phase=0,timer,serial=0
const queue=[]
const cross=$('#cross')
let pending=false,driving=false
new Image().src='megafon.webp'
const lines=['','Titta åt båda hållen','Titta åt vänster','Titta åt höger','Grönt! Nu kan du gå','Grönt för bilen. Kör!','Vänta på grönt','Bilen måste vänta','Bilen kör!','Bra jobbat!','Oj, det var rött! En stjärna mindre','Försök igen!','Stopp!','Tryck på den gula knappen']
const context=new AudioContext()
const loadSound=url=>fetch(url)
 .then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data)).catch(()=>null)
const siren=loadSound("siren.mp3")
const clips=lines.map((_,i)=>i && loadSound("voice/"+i+".mp3?v=5"))
let current,request=0
function unlock(){
 if(context.state!=='running')context.resume().catch(()=>{})
}
for(const event of ['touchend','click','keydown'])document.addEventListener(event,unlock,true)
function silence(){
 request++
 current?.stop()
 current=null
}
function speak(words=hint.textContent){
 return playClip(clips[lines.indexOf(words)])
}
async function playClip(clip){
 silence()
 const ticket=request
 const buffer=await clip
 if(!sound||!buffer||ticket!==request)return
 current=context.createBufferSource()
 current.buffer=buffer
 current.connect(context.destination)
 current.start()
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function intervene(){
 playClip(siren)
 const patrol=$('#patrol'),officer=$('#police')
 $('#traffic').className='signal red'
 message(lines[6],false)
 patrol.hidden=false
 const crossing=person.animate(Array.from({length:15},(_,i)=>({
  bottom:(20+25*i/14+(i%2)*.45)+'%',transform:'rotate('+Math.sin(i*Math.PI/2)*1.5+'deg)'
 })),{duration:2250,fill:'forwards'})
 await patrol.animate([{right:'105%'},{right:'57%'}],{duration:1390,easing:'ease-out'}).finished
 silence()
 officer.src='megafon.webp'
 officer.alt='Polis med megafon'
 officer.hidden=false
 const exit=[{left:'35%',bottom:'40%',opacity:0},{left:'37%',bottom:'36%',opacity:1},{left:'40%',bottom:'32%',opacity:1}]
 await Promise.all([crossing.finished,officer.animate(exit,800).finished])
 message(lines[12])
 const lost=score>0
 points(-1)
 await pause(1250)
 officer.src='7.webp'
 officer.alt='Polis'
 message(lines[lost?10:11])
 crossing.reverse()
 await crossing.finished
 crossing.cancel()
 await officer.animate(exit,{duration:550,direction:'reverse'}).finished
 officer.hidden=true
 await patrol.animate([{right:'57%'},{right:'105%'}],{duration:950,easing:'ease-in'}).finished
 patrol.hidden=true
 reset()
 lights(1)
 if(lost)speak(lines[11])
}
function message(words,voice=true){
 hint.textContent=words
 $('#hint').classList.toggle('stop',words===lines[12])
 $('#hint svg').style.display=words.startsWith('Titta')?'':'none'
 if(voice)speak()
}
function guide(voice=false){
 const prompt=!looks?lines[1]:looks===1?lines[3]:looks===2?lines[2]:
  phase===0?lines[4]:phase===1?lines[13]:lines[6]
 message(prompt,voice)
 cross.classList.toggle('ready',phase===1 && looks===3)
}
function updateButton(){
 cross.disabled=phase!==1||pending||(busy&&!driving)
 cross.querySelector('span').textContent=phase===0?'Grönt':pending||phase!==1?'Vänta':'Tryck'
 cross.classList.toggle('lit',phase===0)
}
function lights(next){
 clearTimeout(timer)
 phase=next
 $('#foot').className='signal '+(phase===0?'green':'red')
 $('#traffic').className='signal '+['red','green','yellow','red'][phase]
 updateButton()
 guide(phase===0 && !dialog.open)
 if(phase===2)timer=setTimeout(()=>lights(3),800)
 if(phase===3)timer=setTimeout(()=>lights(0),450)
 if(phase===0)timer=setTimeout(()=>lights(1),15000)
}
cross.onclick=()=>{
 if(cross.disabled)return
 silence()
 if(driving){
  pending=true
  updateButton()
  message(lines[6],false)
 }else lights(2)
}
function park(){
 queue.forEach((car,i)=>car.style.left=(59+i*26)+'%')
}
function addCar(){
 if(queue.length>=3||busy)return
 const car=new Image()
 car.src=(serial++%3)+'.webp';car.alt='Bil'
 car.style.left='110%'
 $('#lane').append(car)
 queue.push(car)
 updateQueue()
 car.getBoundingClientRect()
 car.style.transition='left 1s ease-out'
 park()
}
function look(bit){
 if(busy)return
 looks|=bit
 $(bit===1?'#left':'#right').classList.add('done')
 const angle=bit===1?-8:8
 glance(bit)
 person.getAnimations().forEach(a=>a.cancel())
 person.animate([{transform:'none'},{transform:'rotate('+angle+'deg)',offset:.4},{transform:'none'}],600)
 guide(true)
}
function points(change){
 score=Math.max(0,score+change)
 $('#score').textContent=score
 $('#points').animate([{scale:1},{scale:1.26},{scale:1}],500)
}
function lock(){
 $("#glance")?.remove()
 busy=true;clearTimeout(timer);updateButton()
}
function reset(){
 looks=0
 document.querySelectorAll('.done').forEach(b=>b.classList.remove('done'))
 busy=false
}
async function walk(){
 if(busy)return
 if(looks!==3)return guide(true)
 lock()
 if(phase!==0)return intervene()
 message('Bra jobbat!')
 const steps=Array.from({length:25},(_,i)=>({bottom:(20+44*i/24+(i%2)*.5)+'%',transform:'scale('+(1-i*.007)+') rotate('+Math.sin(i*Math.PI/2)*1.6+'deg)',opacity:i>22?(24-i)/2:1}))
 await person.animate(steps,who===3?4500:3300).finished
 points(1)
 who=(who+1)%4
 person.src=(3+who)+'.webp';person.alt=names[who]
 person.animate([{bottom:'-5%',opacity:0},{bottom:'20%',opacity:1}],900)
 reset();lights(1)
 message('Grönt för bilen. Kör!')
}
async function drive(){
 if(busy)return
 if(phase!==1)return message('Bilen måste vänta')
 if(!queue.length)addCar()
 driving=true
 lock()
 const car=queue.shift()
 updateQueue()
 message('Bilen kör!')
 const start=car.getBoundingClientRect().left-$('#street').getBoundingClientRect().left; car.style.transition='none'
 const trip=car.animate([{left:start+'px'},{left:'-32%'}],{duration:2450,easing:'ease-in'})
 setTimeout(park,1050)
 await trip.finished
 car.remove();points(1);busy=false
 if(!queue.length)addCar()
 driving=false
 const next=pending?2:1
 pending=false
 lights(next)
}
$('#left').onclick=()=>look(1)
$('#right').onclick=()=>look(2)
$('#walk').onclick=walk
$('#drive').onclick=drive
$('#hint').onclick=()=>speak()
$('#sound').onclick=()=>{
 sound=!sound
 $('#sound').setAttribute('aria-pressed',sound)
 $('#waves').setAttribute('d',sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M22 9L16 15')
 if(sound)speak()
 else silence()
}
$('#help').onclick=()=>{silence();dialog.showModal();speak(lines[1])}
$('#resume').onclick=()=>dialog.close()
dialog.onclose=silence
document.onkeydown=e=>{
 if(dialog.open||e.repeat)return
 const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'walk',ArrowDown:'drive',g:'cross'}[e.key]
 if(action){e.preventDefault();$('#'+action).click()}
}
for(let i=0;i<9;i++)new Image().src=i+'.webp'
addCar();queue[0].style.transition='none'
setTimeout(addCar,2300)
setInterval(addCar,4300)
lights(1)
function updateQueue(){
 const drive=$('#drive')
 if(queue.length>1)drive.dataset.count=queue.length
 else delete drive.dataset.count
}
function glance(bit){
 $('#glance')?.remove()
 const eyes=$('#hint svg').cloneNode(true)
 eyes.id='glance'
 eyes.style.display='block'
 eyes.style.left='50%'
 eyes.style.translate='-50%'
 if(bit===2)eyes.style.transform='scaleX(-1)'
 $('#street').append(eyes)
 eyes.animate([{left:'50%'},{left:bit===1?'43%':'57%',offset:.4},{left:bit===1?'43%':'57%',opacity:0}],950).finished.then(()=>eyes.remove())
}
