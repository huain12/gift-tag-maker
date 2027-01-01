'use strict';
var SMARTLINK='https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17';
function $(id){return document.getElementById(id);}
var THEMES={
 blush:{name:'Blush & Gold',bg:'#fdf6f0',ink:'#5b2a3a',accent:'#c98a2d',soft:'#f6ddd2'},
 sage:{name:'Sage Garden',bg:'#f4f7ef',ink:'#2e4a35',accent:'#7a9a5b',soft:'#dfe9d2'},
 navy:{name:'Navy & Gold',bg:'#f2f4fa',ink:'#1d2a52',accent:'#c9a227',soft:'#d7def2'},
 terracotta:{name:'Terracotta',bg:'#fdf3ec',ink:'#6b3220',accent:'#c25e3a',soft:'#f3d5c4'},
 lilac:{name:'Lilac',bg:'#f7f2fc',ink:'#43265e',accent:'#9a6fc0',soft:'#e4d7f5'},
 mono:{name:'Minimal Mono',bg:'#ffffff',ink:'#222222',accent:'#888888',soft:'#eeeeee'}
};
var PRESETS={
 birthday:'To: Emma | From: Aunt Sara | Happy Birthday!\nTo: Liam | From: Mum & Dad | Have a great day!\nTo: Ava | From: Noah | Wishing you cake and confetti\nTo: Mia | From: Grandma | With lots of love',
 wedding:'To: Mr & Mrs Khan | From: Sara | Congratulations!\nTo: The Happy Couple | From: Ahmed Family | Wishing you a lifetime of love\nTo: Ayesha & Bilal | From: Fatima | Best wishes on your wedding day',
 baby:'To: Baby Noor | From: Aunt Hira | Welcome to the world!\nTo: New Parents | From: Usman | Congratulations on your little one',
 thanks:'To: Mrs Carter | From: The Ahmeds | Thank you so much\nTo: Coach Dan | From: Team Blue | Thanks for a great season',
 blank:'To: | From: | \nTo: | From: | \nTo: | From: | \nTo: | From: | '
};
function parseTags(text){
 return text.split('\n').map(function(l){return l.trim();}).filter(Boolean).slice(0,48).map(function(l){
  var p=l.split('|').map(function(s){return s.trim();});
  return {to:p[0]||'',from:p[1]||'',msg:p[2]||''};
 });
}
function layoutDims(layout,paper){
 var map={'6':[2,3],'8':[2,4],'12':[3,4],'18':[3,6]};
 var g=map[layout]||[3,4];
 var W=paper==='a4'?1240:1275, H=paper==='a4'?1754:1650;
 return {cols:g[0],rows:g[1],W:W,H:H};
}
function fontStack(f){
 if(f==='script')return '"Segoe Script","Brush Script MT",cursive';
 if(f==='sans')return 'Verdana,Geneva,sans-serif';
 if(f==='type')return '"Courier New",monospace';
 return 'Georgia,"Times New Roman",serif';
}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function tagPath(ctx,x,y,w,h,shape){
 if(shape==='circle'){ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);}
 else if(shape==='arch'){ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+w/2);ctx.arc(x+w/2,y+w/2,w/2,Math.PI,0);ctx.lineTo(x+w,y+h);ctx.closePath();}
 else if(shape==='tag'){var cut=w*0.22;ctx.beginPath();ctx.moveTo(x+cut,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.lineTo(x,y+cut);ctx.closePath();}
 else if(shape==='scallop'){var r=Math.min(w,h)/14;ctx.beginPath();var steps=28;for(var i=0;i<=steps;i++){var a=i/steps*Math.PI*2;var rr=1+0.035*Math.sin(a*14);var px=x+w/2+Math.cos(a)*w/2*rr,py=y+h/2+Math.sin(a)*h/2*rr;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();}
 else roundRect(ctx,x,y,w,h,26);
}
function fitText(ctx,text,maxW,base,weight,family){
 var size=base;ctx.font=weight+' '+size+'px '+family;
 while(ctx.measureText(text).width>maxW&&size>12){size-=2;ctx.font=weight+' '+size+'px '+family;}
 return size;
}
function wrap(ctx,text,maxW){
 var words=text.split(/\s+/),lines=[],cur='';
 words.forEach(function(w){var t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;});
 if(cur)lines.push(cur);return lines.slice(0,3);
}
function draw(){
 var canvas=$('sheet');if(!canvas)return;
 var tags=parseTags($('tags').value);
 var copies=Math.max(1,Math.min(12,parseInt($('copies').value,10)||1));
 var all=[];tags.forEach(function(t){for(var i=0;i<copies;i++)all.push(t);});
 var theme=THEMES[$('theme').value]||THEMES.blush;
 var shape=$('shape').value, family=fontStack($('font').value);
 var d=layoutDims($('layout').value,$('paper').value);
 canvas.width=d.W;canvas.height=d.H;
 var ctx=canvas.getContext('2d');
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,d.W,d.H);
 var margin=60,gap=34;
 var cw=(d.W-margin*2-gap*(d.cols-1))/d.cols;
 var ch=(d.H-margin*2-gap*(d.rows-1))/d.rows;
 var perPage=d.cols*d.rows;
 var shown=all.slice(0,perPage);
 shown.forEach(function(t,i){
  var col=i%d.cols,row=Math.floor(i/d.cols);
  var x=margin+col*(cw+gap),y=margin+row*(ch+gap);
  /* cut guide */
  ctx.save();ctx.setLineDash([7,7]);ctx.strokeStyle='#bbbbbb';ctx.lineWidth=1.5;
  ctx.strokeRect(x-8,y-8,cw+16,ch+16);ctx.restore();
  tagPath(ctx,x,y,cw,ch,shape);
  ctx.fillStyle=theme.bg;ctx.fill();
  ctx.strokeStyle=theme.accent;ctx.lineWidth=3;ctx.stroke();
  if($('border').checked){tagPath(ctx,x+14,y+14,cw-28,ch-28,shape);ctx.strokeStyle=theme.soft;ctx.lineWidth=8;ctx.stroke();}
  if($('hole').checked&&(shape==='tag'||shape==='arch'||shape==='rounded')){
   ctx.beginPath();ctx.arc(x+cw/2,y+34,13,0,Math.PI*2);
   ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle=theme.accent;ctx.lineWidth=2.5;ctx.stroke();
  }
  ctx.fillStyle=theme.ink;ctx.textAlign='center';
  var cy=y+ch*0.34;
  if(t.to){var s1=fitText(ctx,t.to,cw*0.8,44,'bold',family);ctx.font='bold '+s1+'px '+family;ctx.fillText(t.to,x+cw/2,cy);cy+=s1*0.9;}
  if(t.msg){ctx.font='italic 30px '+family;ctx.fillStyle=theme.accent;
   wrap(ctx,t.msg,cw*0.78).forEach(function(line){cy+=36;ctx.fillText(line,x+cw/2,cy);});cy+=14;}
  if(t.from){var s2=fitText(ctx,t.from,cw*0.8,32,'normal',family);ctx.font=s2+'px '+family;ctx.fillStyle=theme.ink;ctx.fillText(t.from,x+cw/2,y+ch-42);}
 });
 $('count').textContent=all.length+' tag(s) total · showing first '+shown.length+' on this sheet ('+d.cols+' × '+d.rows+'). Print again or reduce copies for the rest.';
 try{localStorage.setItem('gifttag_v1',JSON.stringify({tags:$('tags').value,theme:$('theme').value,shape:shape}));}catch(e){}
}
var pendingDownload=null;
function gate(fn){pendingDownload=fn;$('gate').hidden=false;$('gate-step2').disabled=true;$('gate-step2').classList.add('disabled');}
function downloadPNG(){
 var a=document.createElement('a');a.download='gift-tags.png';a.href=$('sheet').toDataURL('image/png');a.click();
}
function downloadPDF(){
 var canvas=$('sheet');
 if(window.jspdf&&window.jspdf.jsPDF){
  var paper=$('paper').value;
  var doc=new window.jspdf.jsPDF({unit:'mm',format:paper==='a4'?'a4':'letter',orientation:'portrait'});
  var pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight();
  doc.addImage(canvas.toDataURL('image/png'),'PNG',0,0,pw,ph);
  doc.save('gift-tags.pdf');
 }else{window.print();}
}
function printSheet(){
 var w=window.open('','_blank');
 w.document.write('<title>Gift Tags</title><style>body{margin:0}img{width:100%}</style><img src="'+$('sheet').toDataURL('image/png')+'" onload="window.print()">');
 w.document.close();
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',function(){
 if(!$('sheet'))return;
 try{var saved=JSON.parse(localStorage.getItem('gifttag_v1')||'null');
  if(saved){if(saved.tags)$('tags').value=saved.tags;if(saved.theme&&THEMES[saved.theme])$('theme').value=saved.theme;if(saved.shape)$('shape').value=saved.shape;}
 }catch(e){}
 var q=new URLSearchParams(location.search).get('preset');
 if(q&&PRESETS[q])$('tags').value=PRESETS[q];
 ['tags','copies','theme','shape','layout','paper','font','border','hole'].forEach(function(id){
  $(id).addEventListener('input',draw);$(id).addEventListener('change',draw);
 });
 document.querySelectorAll('[data-preset]').forEach(function(b){
  b.addEventListener('click',function(){$('tags').value=PRESETS[b.getAttribute('data-preset')];draw();});
 });
 $('btn-print').addEventListener('click',printSheet);
 $('btn-png').addEventListener('click',function(){gate(downloadPNG);});
 $('btn-pdf').addEventListener('click',function(){gate(downloadPDF);});
 $('gate-step1').addEventListener('click',function(){
  window.open(SMARTLINK,'_blank','noopener');
  $('gate-step2').disabled=false;$('gate-step2').classList.remove('disabled');
 });
 $('gate-step2').addEventListener('click',function(){
  $('gate').hidden=true;if(pendingDownload)pendingDownload();pendingDownload=null;
 });
 $('gate-close').addEventListener('click',function(){$('gate').hidden=true;pendingDownload=null;});
 draw();
});
if(typeof module!=='undefined'){module.exports={parseTags:parseTags,layoutDims:layoutDims,THEMES:THEMES,PRESETS:PRESETS};}
