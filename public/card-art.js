// Felt cutouts for the animal deck. Coordinates are local to the centre of the patch.
window.drawAnimalPatch = function drawAnimalPatch(ctx, id) {
  if (!/^an-([1-9]|1\d|2[0-4])$/.test(id)) return false;
  const n = Number(id.slice(3));
  const ink = '#312539', cream = '#fff5dc', rose = '#f38f88', gold = '#fca934';
  const fur = ['#fff7e9','#374968','#de9555','#dc7636','#8199ad','#a16145',
    '#c68b5b','#f1be88','#fbb339','#e75a65','#fe8298','#b27148',
    '#99a0a2','#f88c26','#2475ae','#5eacc5','#ffb538','#54ae66',
    '#63507c','#fff5da','#ec632d','#92a0b8','#83b841','#ffbf29'][n-1];
  ctx.save();
  ctx.translate(160,151);
  ctx.lineJoin = ctx.lineCap = 'round';
  function fill(color, edge) {
    ctx.fillStyle=color;
    ctx.fill();
    if (edge) { ctx.lineWidth=5; ctx.strokeStyle=edge; ctx.stroke(); }
  }
  function oval(x,y,w,h,color,angle=0,edge) {
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
    fill(color,edge);
  }
  function path(d,color,edge) {
    const p = new Path2D(d);
    if(color) { ctx.fillStyle=color; ctx.fill(p); }
    if(edge) { ctx.lineWidth=6; ctx.strokeStyle=edge; ctx.stroke(p); }
  }
  function mirror(draw) {
    ctx.save(); draw(); ctx.scale(-1,1); draw(); ctx.restore();
  }
  function eye(x,y,r=10) {
    oval(x,y,r,r*1.15,ink);
    oval(x-2,y-4,r*.34,r*.34,'white');
  }
  oval(0,83,78,11,'#56334427');
  if (n===11) {
    path('M-39 79 C57 35 -66 3 -56 -49 Q-39 -94 14 -84 Q62 -73 42 -23 C-26 -20 62 28 10 85Z',fur,ink);
    path('M28 -55 Q97 -46 74 28 L35 -3Z',cream,ink);
    path('M50 5 L80 -10 Q81 21 74 32Z',ink);
    eye(9,-49); oval(-13,-33,12,7,rose);
  } else if (n===16) {
    path('M-101 27 Q-96 10 -74 3 Q-44 -68 12 -53 L53 -86 L48 -42 Q83 -25 85 27 L110 14 L105 57 L65 72 L66 43 Q26 13 -24 50 Q-76 68 -101 27Z',fur,ink);
    path('M-90 34 Q-15 42 10 12 Q-23 62 -74 47Z',cream);
    path('M6 14 L43 59 Q62 30 36 7',fur,ink); eye(-38,-6);
  } else {
    if(n===8 || n===17) {
      ctx.save();
      for(let i=0;i<18;i++){
        ctx.rotate(Math.PI/9);
        path('M-25 -65 L0 -104 L25 -65Z',n===8?'#814531':fur);
      }
      ctx.restore();
    }
    if(n===15){
      for(let i=-4;i<=4;i++){
        ctx.save(); ctx.rotate(i*.48);
        oval(0,-54,28,52,'#0b8c7a',0,'#075457');
        oval(0,-82,13,16,gold); oval(0,-80,8,10,fur);
        ctx.restore();
      }
      ctx.translate(0,25); ctx.scale(.63,.7);
    }
    if(n===10){
      for(let i=-3;i<=3;i++) oval(i*27,59-Math.abs(i)*6,15,33,fur,-i*.36,ink);
      ctx.translate(0,-19);
    }
    if(n===19) mirror(()=>path('M0 0 Q50 -89 116 -44 Q95 -14 111 16 Q75 10 70 51 L0 47Z',ink));
    if(n===24) mirror(()=>{
      oval(63,-46,30,42,cream,.76,ink);
      path('M20 -24 Q18 -86 40 -91',null,ink); oval(40,-91,9,9,ink);
    });
    if(n===9 || n===12 || n===20) {
      ctx.translate(0,18);
      oval(0,56,39,33,fur);
      mirror(()=>{
        oval(47,-65,18,47,fur,.43,ink); oval(48,-67,9,30,rose,.43);
        if(n===9){ oval(22,-81,6,27,'#85442c'); oval(22,-102,12,11,'#85442c'); }
      });
    }
    if([1,3,5,14,22].includes(n)) mirror(()=>{
      const r=n===22?49:n===5?39:26;
      oval(56,n===22?0:-43,r,r,n===1?ink:fur,0,ink);
      oval(56,n===22?0:-43,r*.68,r*.68,n===1?ink:n===5?cream:rose);
    });
    if([4,6,13,19,21].includes(n)) mirror(()=>{
      path('M18 -42 L78 -90 L74 10Z',fur,ink);
      path('M38 -39 L67 -70 L63 -25Z',rose);
    });
    if(n===18||n===23) mirror(()=>oval(40,-41,31,34,fur,0,ink));
    if(n===20){
      for(let i=0;i<12;i++) oval(65*Math.cos(i*Math.PI/6),55*Math.sin(i*Math.PI/6),25,25,cream);
    }
    const radius=n===22?56: n===12?58:78;
    oval(0,5,radius,n===2?87:71,fur,0,ink);
    if(n===24) {
      path('M-45 -49 Q0 -72 45 -49 Q-1 -22 -45 -49Z',ink);
      path('M-46 55 Q0 65 46 55 Q2 87 -46 55Z',ink);
    }
    if(n===14) {
      path('M-14 -62 L0 -30 L14 -62Z',ink);
      mirror(()=>path('M71 -17 L51 -9 L75 -3 M75 10 L57 18 L71 25',ink));
    }
    if(n===9 || n===17 || n===23) mirror(()=>{
      oval(16,-43,9,10,'#89402c'); oval(40,-30,7,6,'#89402c');
    });
    if(n===7) oval(0,12,69,55,cream);
    if(n===13) oval(0,1,77,30,ink);
    if([2,4,6,15,21].includes(n)) mirror(()=>oval(29,18,36,49,cream,.46));
    if([3,9,12,14,20,13].includes(n)) oval(0,40,44,30,cream);
    mirror(()=>{
      if(n===1 || n===7) oval(35,-1,22,29,ink,.65);
      if([1,7,13,19].includes(n)) oval(34,-1,13,15,cream);
      if(n===6 || n===23) oval(34,-5,29,31,cream,0,ink);
      if(n!==22) oval(51,23,12,7,rose);
      if(n===18) { oval(35,-40,20,21,cream); eye(35,-40); }
      else eye(n===22?27:34,n===6?-6:-1,n===6?17:10);
    });
    if([2,6,15].includes(n)) path('M-15 22 Q0 7 15 22 L0 41Z',gold,ink);
    else if(n===22) path('M-14 22 Q-30 98 44 81 L41 55 Q12 66 15 22',fur,ink);
    else if(n===18) {
      oval(0,21,89,39,'#9acb60',0,ink);
      mirror(()=>{oval(17,12,6,6,ink);path('M28 40 L40 58 L47 36Z',cream);});
      path('M-63 31 Q0 54 63 31',null,ink);
    } else if(n===17 || n===10) oval(0,25,13,14,ink,0,rose);
    else if([19,23,24].includes(n)) path('M-16 21 Q0 44 16 21',null,ink);
    else {
      oval(0,21,n===5?19:13,n===5?24:9,ink);
      if(n!==5) path('M0 25 L0 36 Q-10 46 -18 37 M0 36 Q10 46 18 37',null,ink);
    }
  }
  ctx.restore();
  return true;
};
