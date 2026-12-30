const $=id=>document.getElementById(id);
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const words=n=>n>=1e7?'₹'+(n/1e7).toFixed(2)+' crore':n>=1e5?'₹'+(n/1e5).toFixed(2)+' lakh':inr(n);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,isNaN(v)?a:v));
let summary='';
function calc(){
 const P=clamp(+$('amt').value,100,1000000),rate=clamp(+$('rate').value,0,30),yrs=clamp(+$('yrs').value,1,40),step=clamp(+$('step').value,0,30),infl=clamp(+$('infl').value,0,15);
 const i=rate/1200;let bal=0,inv=0,monthly=P;const rows=[];
 for(let y=1;y<=yrs;y++){for(let m=0;m<12;m++){bal=(bal+monthly)*(1+i);inv+=monthly;}rows.push({y,monthly,inv,bal});monthly*=1+step/100;}
 const gains=bal-inv,real=bal/Math.pow(1+infl/100,yrs);
 $('maturity').textContent=inr(bal);
 $('maturityWords').textContent='Maturity value · '+words(bal);
 $('invested').textContent=inr(inv);$('gains').textContent=inr(gains);
 $('realVal').textContent=inr(real);$('multiple').textContent=(bal/inv).toFixed(2)+'×';
 $('tbody').innerHTML=rows.map(r=>'<tr><td>'+r.y+'</td><td>'+inr(r.monthly)+'</td><td>'+inr(r.inv)+'</td><td>'+inr(r.bal)+'</td><td>'+inr(r.bal-r.inv)+'</td></tr>').join('');
 // goal planner (no step-up)
 const g=clamp(+$('goalAmt').value,0,1e10),gy=clamp(+$('goalYrs').value,1,40),n=gy*12;
 const req=i===0?g/n:g*i/((Math.pow(1+i,n)-1)*(1+i));
 $('goalOut').textContent=inr(req)+' / month ('+words(req)+')';
 summary='ArthaSIP SIP Calculator India: '+inr(P)+'/month at '+rate+'% for '+yrs+' years'+(step?', '+step+'% step-up':'')+' → maturity '+inr(bal)+' ('+words(bal)+'), invested '+inr(inv)+', gains '+inr(gains)+'. https://india-sip-calculator.pages.dev/';
 draw(rows);
}
function draw(rows){
 const c=$('chart'),x=c.getContext('2d'),W=c.width,H=c.height;x.clearRect(0,0,W,H);
 const max=Math.max(...rows.map(r=>r.bal))*1.08,px=i=>34+i*(W-48)/Math.max(1,rows.length-1),py=v=>H-28-(v/max)*(H-48);
 x.strokeStyle='#dfe6f0';for(let k=0;k<4;k++){const y=20+k*(H-48)/3;x.beginPath();x.moveTo(34,y);x.lineTo(W-14,y);x.stroke();}
 const line=(key,color,fill)=>{x.beginPath();rows.forEach((r,i)=>i?x.lineTo(px(i),py(r[key])):x.moveTo(px(i),py(r[key])));x.strokeStyle=color;x.lineWidth=3;x.stroke();if(fill){x.lineTo(px(rows.length-1),H-28);x.lineTo(px(0),H-28);x.closePath();x.fillStyle='rgba(5,150,105,.14)';x.fill();}};
 line('bal','#059669',true);line('inv','#0f2942',false);
 x.fillStyle='#64748b';x.font='13px Instrument Sans, Arial';x.fillText(words(max/1.08),36,16);x.fillText('Year '+rows.length,W-70,H-8);
}
[['amt','amtR'],['rate','rateR'],['yrs','yrsR'],['step','stepR']].forEach(([a,b])=>{
 $(a).addEventListener('input',()=>{$(b).value=$(a).value;calc();});
 $(b).addEventListener('input',()=>{$(a).value=$(b).value;calc();});
});
['infl','goalAmt','goalYrs'].forEach(id=>$(id).addEventListener('input',calc));
document.querySelectorAll('[data-preset]').forEach(btn=>btn.addEventListener('click',()=>{const[a,r,y]=btn.dataset.preset.split(',');$('amt').value=a;$('amtR').value=a;$('rate').value=r;$('rateR').value=r;$('yrs').value=y;$('yrsR').value=y;calc();}));
$('copyBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(summary);$('copyMsg').textContent='Summary copied.';}catch(e){$('copyMsg').textContent=summary;}});
$('shareBtn').addEventListener('click',async()=>{if(navigator.share){try{await navigator.share({title:'SIP Calculator India',text:summary,url:location.href});}catch(e){}}else{$('copyBtn').click();}});
$('printBtn').addEventListener('click',()=>window.print());
calc();
