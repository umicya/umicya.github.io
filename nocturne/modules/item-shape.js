// Union geometry shared by inventory, warehouse, loot thumbnails and drag previews.
export function itemShape(cells,cell=42,gap=4){
 const minX=Math.min(...cells.map(p=>p[0])),minY=Math.min(...cells.map(p=>p[1]));
 const shape=cells.map(([x,y])=>[x-minX,y-minY]),set=new Set(shape.map(String)),cols=Math.max(...shape.map(p=>p[0]))+1,rows=Math.max(...shape.map(p=>p[1]))+1,pitch=cell+gap;
 const xs=Array.from({length:cols},(_,i)=>[i*pitch,i*pitch+cell]).flat(),ys=Array.from({length:rows},(_,i)=>[i*pitch,i*pitch+cell]).flat(),filled=new Set();
 for(let y=0;y<ys.length-1;y++)for(let x=0;x<xs.length-1;x++){
  const cx=Math.floor(x/2),cy=Math.floor(y/2),right=x%2,bottom=y%2;
  if(set.has(`${cx},${cy}`)&&(!right||set.has(`${cx+1},${cy}`))&&(!bottom||set.has(`${cx},${cy+1}`))&&(!right||!bottom||set.has(`${cx+1},${cy+1}`)))filled.add(`${x},${y}`);
 }
 const edges=new Map();const add=(a,b)=>edges.set(String(a),b);
 for(const k of filled){const[x,y]=k.split(',').map(Number);if(!filled.has(`${x},${y-1}`))add([x,y],[x+1,y]);if(!filled.has(`${x+1},${y}`))add([x+1,y],[x+1,y+1]);if(!filled.has(`${x},${y+1}`))add([x+1,y+1],[x,y+1]);if(!filled.has(`${x-1},${y}`))add([x,y+1],[x,y]);}
 let path='';while(edges.size){const start=edges.keys().next().value;let point=start,first=true;do{const[x,y]=point.split(',').map(Number);path+=`${first?'M':'L'}${xs[x]},${ys[y]} `;first=false;const next=edges.get(point);edges.delete(point);if(!next)throw Error('Invalid item boundary');point=String(next);}while(point!==start);path+='Z ';}
 const width=xs.at(-1),height=ys.at(-1),rectangle=shape.length===cols*rows;
 const anchor=rectangle?[width/2,height/2]:[shape[0][0]*pitch+cell/2,shape[0][1]*pitch+cell/2];
 return{path,width,height,anchor,minX,minY};
}
export function shapeSurface(geometry){return `<svg class="item-silhouette" viewBox="-1 -1 ${geometry.width+2} ${geometry.height+2}" preserveAspectRatio="none" aria-hidden="true"><path d="${geometry.path}"/></svg>`;}
