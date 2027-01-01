(function(){
var D=document,E=window.ERR,$=function(s){return D.querySelector(s)},L='si';
var KEY='nd_ict_hub_v3';
// the main site's language setting is the single source of truth
try{L=JSON.parse(localStorage.getItem(KEY)).lang==='en'?'en':'si'}catch(e){}
var ref='ND-'+Date.now().toString(36).toUpperCase().slice(-6),
 now=new Date().toISOString().replace('T',' ').slice(0,19)+' UTC',
 reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var ET=D.title.split(' | ')[0];
function lang(l,save){L=l;D.documentElement.lang=l;
 D.querySelectorAll('[data-si]').forEach(function(e){e.textContent=e.getAttribute('data-'+l)});
 var h=$('h1');D.title=(E.code==='OFF'?'':E.code+' ')+(h?h.textContent:ET)+' | ND ICT HUB';
 var lb=$('#lang');if(lb)lb.textContent=l==='si'?'English':'සිංහල';
 if(save){try{var st=JSON.parse(localStorage.getItem(KEY))||{};st.lang=l;localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}}
lang(L);
// stay in sync if the language is changed in another tab
addEventListener('storage',function(e){if(e.key===KEY){try{var n=JSON.parse(e.newValue).lang==='en'?'en':'si';if(n!==L)lang(n)}catch(x){}}});
$('#lang').onclick=function(){lang(L==='si'?'en':'si',true)};
$('#ref').textContent='ref '+ref+'  '+now;
var back=$('#back');if(history.length<2)back.style.display='none';else back.onclick=function(){history.back()};
var rt=$('#retry');if(rt)rt.onclick=function(){location.reload()};
$('#copy').onclick=function(){
 var t='ND ICT HUB error '+E.code+'\nURL: '+location.href+'\nRef: '+ref+'\nTime: '+now+'\nAgent: '+navigator.userAgent,b=this,o=b.getAttribute('data-'+L);
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(function(){}).then(function(){
  b.textContent=L==='si'?'පිටපත් විය ✓':'Copied ✓';setTimeout(function(){b.textContent=b.getAttribute('data-'+L)},1600)})};
// terminal
var term=$('#term'),lines=E.log.map(function(s){return s.replace(/\{path\}/g,location.pathname).replace(/\{ref\}/g,ref)});
function fmt(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/^\$/,'<span class="p">$</span>')
 .replace(/\[ok\]/g,'<i class="g">ok</i>').replace(/\[fail\]/g,'<i class="r">FAIL</i>').replace(/\[warn\]/g,'<i class="y">WARN</i>')}
if(reduce){term.innerHTML=lines.map(fmt).join('\n')}
else{var i=0,out=[];(function step(){
 if(i>=lines.length){term.innerHTML=out.join('\n')+'<span class="cur"></span>';return}
 if(i===0){var c=0,s=lines[0];(function ty(){term.innerHTML=fmt(s.slice(0,++c))+'<span class="cur"></span>';
  if(c<s.length)setTimeout(ty,22);else{out.push(fmt(s));i++;setTimeout(step,320)}})()}
 else{out.push(fmt(lines[i++]));term.innerHTML=out.join('\n')+'<span class="cur"></span>';setTimeout(step,360)}})()}
// auto retry
var au=$('#auto');
if(E.retry&&au){var n=E.retry,t0;
 au.innerHTML='<span id="cd"></span><a id="stop" data-si="නවත්වන්න" data-en="Cancel"></a><div class="bar"><i style="animation-duration:'+n+'s"></i></div>';
 var iv=setInterval(function(){n--;show();if(n<=0){clearInterval(iv);location.reload()}},1000);
 function show(){$('#cd').textContent=L==='si'?'ස්වයංක්‍රීයව නැවත උත්සාහ කරනවා: '+n+'s':'Auto-retry in '+n+'s'}
 show();var st=$('#stop');st.textContent=L==='si'?'නවත්වන්න':'Cancel';
 st.onclick=function(){clearInterval(iv);au.innerHTML=''}}
if(E.code==='OFF')addEventListener('online',function(){location.reload()});
// binary rain
var cv=$('#rain'),cx=cv.getContext('2d'),cols=[],fs=16;
function size(){cv.width=innerWidth;cv.height=innerHeight;cols=[];for(var k=0;k<cv.width/fs;k++)cols.push(Math.random()*cv.height/fs)}
size();addEventListener('resize',size);
function draw(){cx.fillStyle='rgba(5,9,20,.18)';cx.fillRect(0,0,cv.width,cv.height);cx.font=fs+'px JetBrains Mono,monospace';
 cols.forEach(function(y,k){cx.fillStyle=Math.random()>.97?'#F59E0B':'#38BDF8';cx.fillText(Math.random()>.5?'1':'0',k*fs,y*fs);
  cols[k]=y*fs>cv.height&&Math.random()>.975?0:y+1})}
if(!reduce)setInterval(function(){if(!D.hidden)draw()},70);
})();
