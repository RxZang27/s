(()=>{const J=[[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5], [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2], [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5], [67, 1], [67, 1], [65, 1], [62, 1], [60, 4]],W=[[67, 1], [72, 1], [72, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [69, 1], [69, 1], [69, 1], [74, 1], [76, 0.5], [74, 0.5], [72, 1], [71, 1], [67, 1], [67, 1], [76, 1], [77, 0.5], [76, 0.5], [74, 1], [72, 1], [69, 1], [67, 0.5], [67, 0.5], [69, 1], [74, 1], [71, 1], [72, 3]];
let ctx=null,on=false,tm=0;const mb=document.getElementById('mb');
function ring(m,t,d){const f=440*2**((m-69)/12);[[1,.5],[2.01,.2],[4.1,.06]].forEach(([k,g])=>{const o=ctx.createOscillator(),a=ctx.createGain();o.type='sine';o.frequency.value=f*k;
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*.35,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,.4)+.5);o.connect(a);a.connect(ctx.destination);o.start(t);o.stop(t+Math.max(d,.4)+.6);});}
const song=(q,spb,t)=>{q.forEach(([m,b])=>{ring(m,t,b*spb);t+=b*spb});return t;};
function loop(t){t=song(J,.27,t)+.5;t=song(W,.36,t)+1.2;const c=ctx;tm=setTimeout(()=>{if(ctx===c)loop(t)},Math.max(200,(t-ctx.currentTime-1)*1000));}
function start(){ctx=new(window.AudioContext||window.webkitAudioContext)();ctx.resume();loop(ctx.currentTime+.15);on=true;mb.textContent='🔊';mb.classList.add('on');}
function stop(){clearTimeout(tm);if(ctx)ctx.close();ctx=null;on=false;mb.textContent='🔇';mb.classList.remove('on');}
mb.onclick=()=>{if(on){stop();localStorage.muted=1}else{start();localStorage.muted=0}};
const first=e=>{if(e.target===mb)return;removeEventListener('pointerdown',first);if(!on&&localStorage.muted!='1')start();};
addEventListener('pointerdown',first);
})();