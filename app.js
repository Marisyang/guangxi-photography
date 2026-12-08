const night='A neighbourhood night market in Nanning, full of everyday energy: generous food, easy prices and the pleasure of eating as you wander.';
// Backgrounds are sampled from each supplied Group image, then blended with a warm light neutral.
const groups=[
 {id:2,title:'The First Bend of the Hongshui River',description:'In Banwen Village, Donglan County, the Hongshui River curves through one of its most distinctive landscapes.',sample:[73,116,120]},
 {id:3,title:'Dayao Mountain',description:'Photographed in Jinxiu, Pan Yao dress and architecture bring the character of Yao culture into view.',sample:[108,85,65]},
 {id:4,title:'Qingxiu Mountain',description:'Yellow trumpet trees bloom on Qingxiu Mountain, a place celebrated for its flowers and gardens.',sample:[162,189,170]},
 {id:5,title:'Nanhu Bridge',description:'At Nanhu Bridge, illuminated fountains pour from either side, creating a curtain of colour often called the rainbow waterfall.',sample:[47,43,42]},
 {id:8,title:'Detian Waterfall',description:'On the China–Vietnam border, Detian joins Ban Gioc in a vast transnational cascade, about 200 metres wide and 70 metres high.',sample:[62,86,92]},
 {id:9,title:'Panwangjie',description:'Opened in 2026 in Jinxiu, this mountain landscape unfolds from viewing walkways and a scenic lift.',sample:[58,81,81]},
 {id:10,title:'Langxi Night Market',description:night,sample:[144,58,33]},
 {id:11,title:'White-headed Langur',description:'Native to China, the rare white-headed langur lives among the limestone hills of Chongzuo.',sample:[53,69,39]},
 {id:12,title:'Langxi Night Market',description:night,sample:[167,77,50]},
 {id:13,title:'Nongla',description:'Mountain scenery and local life follow the cycling routes that wind through Nongla.',sample:[74,96,109]},
 {id:14,title:'Qingxiu Mountain',description:'Nanning’s green heart, photographed when its yellow trumpet trees are in bloom.',sample:[105,133,130]}
];
const cover={id:0,title:'Guangxi, through my lens',description:'A collection of landscapes, people and everyday moments, photographed by Lilac.',sample:[110,132,117]};
const slides=[cover,...groups],$=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const loadStatus=$('status') || (()=>{const el=document.createElement('div');el.id='status';el.className='load-status';el.setAttribute('role','status');document.querySelector('.stage').appendChild(el);return el})();
let index=0,playing=!reduced.matches,timer,lastWheel=0,startX=null,animating=false,dragged=false;
function color(sample,weight){return '#'+sample.map((v,i)=>Math.round(v*weight+[244,241,229][i]*(1-weight)).toString(16).padStart(2,'0')).join('')}
function imagePath(item,original=false){return item.id?`assets/group-${item.id}-preview.png`:'assets/cover.jpg'}
function schedule(){clearInterval(timer);if(playing)timer=setInterval(()=>{if(!document.querySelector('dialog[open]'))show(index+1)},8500);$('play').textContent=playing?'Ⅱ':'▶';$('play').setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')}
function update(){let s=slides[index];$('photo').src=imagePath(s);$('photo').alt=s.id?`${s.title}, Group ${s.id}, photographic card by Lilac`:'Guangxi photography cover by Lilac';$('eyebrow').textContent=s.id?`COLLECTION  /  GROUP ${s.id}`:'A PHOTOGRAPHIC JOURNEY';$('title').textContent=s.title;$('description').textContent=s.description;$('number').textContent=String(index).padStart(2,'0');$('explore').textContent=s.id?'VIEW COMPLETE IMAGE ↗':'EXPLORE COLLECTION ↗';$('backdrop').style.backgroundColor=color(s.sample,.48)}
// Decode neighbouring images ahead of time so backgrounds and photographs change together.
const imageCache=new Map();
function preload(n){
 const path=imagePath(slides[(n+slides.length)%slides.length]);
 if(!imageCache.has(path)){
  const img=new Image();
  const ready=new Promise((resolve,reject)=>{
   img.onload=()=>{if(img.decode)img.decode().then(()=>resolve(img),()=>resolve(img));else resolve(img)};
   img.onerror=()=>reject(new Error('Could not load '+path));
   img.src=path;
  });
  imageCache.set(path,ready);
  ready.catch(()=>imageCache.delete(path));
 }
 return imageCache.get(path);
}
function warmNeighbours(){preload(index+1).catch(()=>{});preload(index-1).catch(()=>{})}
async function show(n){
 if(animating)return;
 const target=(n+slides.length)%slides.length;
 if(target===index)return;
 animating=true;$('art').setAttribute('aria-busy','true');loadStatus.textContent='Loading image…';
 try{await preload(target)}catch(error){
  console.error(error);loadStatus.textContent='Image could not be loaded. Please try again.';
  $('art').removeAttribute('aria-busy');animating=false;return;
 }
 loadStatus.textContent='';$('art').removeAttribute('aria-busy');
 const p=$('photo'),info=$('info');
 const finish=()=>{index=target;update();warmNeighbours()};
 if(reduced.matches){finish();animating=false;return}
 try{
  const oldPhoto=p.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(-18px) scale(.98)'}],{duration:260,easing:'ease-in',fill:'forwards'});
  const oldText=info.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'});
  await Promise.all([oldPhoto.finished,oldText.finished]);
  finish();
  const newPhoto=p.animate([{opacity:0,transform:'translateY(25px) scale(.98)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:650,easing:'cubic-bezier(.2,.7,.2,1)'});
  const newText=info.animate([{opacity:0},{opacity:1}],{duration:650,easing:'ease-out'});
  oldPhoto.cancel();oldText.cancel();
  await Promise.all([newPhoto.finished,newText.finished]);
 }finally{animating=false}
}
function advance(n){show(n);schedule()}
function openLightbox(){const s=slides[index];$('lightboxTitle').textContent=s.id?`GROUP ${s.id} / ${s.title}`:'GUANG XI';$('largePhoto').src=imagePath(s);$('largePhoto').alt=$('photo').alt;$('original').href=imagePath(s,true);$('lightbox').showModal()}
$('galleryList').innerHTML=groups.map((g,i)=>`<button data-index="${i+1}"><span>${String(i+1).padStart(2,'0')} / GROUP ${g.id}</span>${g.title} <span>↗</span></button>`).join('');
$('galleryList').addEventListener('click',e=>{let b=e.target.closest('button');if(b){$('gallery').close();advance(+b.dataset.index)}});
$('home').onclick=$('navHome').onclick=()=>advance(0);$('navCollection').onclick=$('galleryButton').onclick=()=>$('gallery').showModal();$('navAbout').onclick=$('aboutButton').onclick=()=>$('about').showModal();$('explore').onclick=()=>index?openLightbox():$('gallery').showModal();$('art').onclick=()=>{if(dragged){dragged=false;return}openLightbox()};$('prev').onclick=()=>advance(index-1);$('next').onclick=()=>advance(index+1);$('play').onclick=()=>{playing=!playing;schedule()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight')advance(index+1);if(e.key==='ArrowLeft')advance(index-1)});
$('stage').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<15||Date.now()-lastWheel<1000)return;if(innerWidth<=480&&document.documentElement.scrollHeight>innerHeight)return;lastWheel=Date.now();e.preventDefault();advance(index+(e.deltaY>0?1:-1))},{passive:false});
$('art').addEventListener('pointerdown',e=>{startX=e.clientX});$('art').addEventListener('pointerup',e=>{if(startX===null)return;let d=e.clientX-startX;startX=null;if(Math.abs(d)>50){dragged=true;advance(index+(d<0?1:-1));e.preventDefault()}});
$('art').addEventListener('click',e=>{if(startX!==null)startX=null});
update();warmNeighbours();$('stage').classList.add('enter');schedule();
