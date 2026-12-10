// Union the cutaway wall footprints before making surfaces. Shared room boundaries
// must not render two coplanar walls with competing materials (z-fighting).
export function cutawayWallGeometry(T, rooms) {
 const strips=[], half=.06, snap=n=>Math.round(n*1000)/1000;
 for(const room of rooms){
  if(room.t==='deck')continue;
  for(const rect of room.rects){
   const [x,z,w,d]=rect;
   for(let side=0;side<4;side++){
    const horizontal=side%2===0, start=horizontal?x:z, end=start+(horizontal?w:d);
    const fixed=side===0?z:side===2?z+d:side===1?x+w:x;
    const cuts=[...new Set([start,end,...room.rects.flatMap(a=>horizontal?[a[0],a[0]+a[2]]:[a[1],a[1]+a[3]])].filter(v=>v>=start&&v<=end))].sort((a,b)=>a-b);
    for(let k=0;k<cuts.length-1;k++){
     const lo=cuts[k],hi=cuts[k+1],mid=(lo+hi)/2;
     if(hi-lo<.0005)continue;
     const px=horizontal?mid:fixed+(side===1?.01:-.01), pz=horizontal?fixed+(side===2?.01:-.01):mid;
     if(room.rects.some(a=>a!==rect&&px>a[0]&&px<a[0]+a[2]&&pz>a[1]&&pz<a[1]+a[3]))continue;
     strips.push((horizontal?[lo-half,hi+half,fixed-half,fixed+half]:[fixed-half,fixed+half,lo-half,hi+half]).map(snap));
    }
   }
  }
 }
 const xs=[...new Set(strips.flatMap(a=>a.slice(0,2)))].sort((a,b)=>a-b);
 const zs=[...new Set(strips.flatMap(a=>a.slice(2)))].sort((a,b)=>a-b);
 const nx=xs.length-1,nz=zs.length-1, occupied=new Uint8Array(nx*nz);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;
  occupied[i*nz+j]=strips.some(a=>x>a[0]&&x<a[1]&&z>a[2]&&z<a[3])?1:0;
 }
 const vertices=[],uv=[],indices=[];
 const filled=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&occupied[i*nz+j];
 function quad(a,b,c,d){const n=vertices.length/3;vertices.push(...a,...b,...c,...d);uv.push(0,0,0,1,1,1,1,0);indices.push(n,n+1,n+2,n,n+2,n+3);}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)if(filled(i,j)){
  const x=xs[i],xx=xs[i+1],z=zs[j],zz=zs[j+1];
  quad([x,1,z],[x,1,zz],[xx,1,zz],[xx,1,z]);
  if(!filled(i-1,j))quad([x,0,zz],[x,1,zz],[x,1,z],[x,0,z]);
  if(!filled(i+1,j))quad([xx,0,z],[xx,1,z],[xx,1,zz],[xx,0,zz]);
  if(!filled(i,j-1))quad([x,0,z],[x,1,z],[xx,1,z],[xx,0,z]);
  if(!filled(i,j+1))quad([xx,0,zz],[xx,1,zz],[x,1,zz],[x,0,zz]);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
