import * as T from 'three';
import { buildCouple } from './couple.js?v=099130a540e6';
import { furnishRoom } from './furniture.js?v=099130a540e6';
import { cutawayWallGeometry } from './walls.js?v=099130a540e6';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js?v=099130a540e6';
export const SITE={tent:{x:10.5,z:2.5},welcome:{x:12.3,z:14.1}};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let seed=83;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
export function buildVenue(scene,data){
 const entities=new Map(), labels=[],lights=[],floorGroups={},houseRoof=new T.Group(),exterior=new T.Group(),tentWalls=new T.Group(),tentRoof=new T.Group();
 const mat=(color,roughness=.8,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
 function grain(kind){let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d');let im=x.createImageData(256,256);for(let y=0;y<256;y++)for(let a=0;a<256;a++){let i=(y*256+a)*4,n=rand()*22;let v=kind==='wood'?180+n*.25+Math.sin(a*.31+Math.sin(y*.02))*.9:kind==='grass'?112+n:205+n;im.data[i]=kind==='grass'?v*.70:v;im.data[i+1]=kind==='wood'?v*.96:kind==='grass'?v*1.13:v;im.data[i+2]=kind==='wood'?v*.89:kind==='grass'?v*.48:v;im.data[i+3]=255;}x.putImageData(im,0,0);if(kind==='wood'){x.strokeStyle='#392914';x.globalAlpha=.35;for(let a=0;a<256;a+=32){x.beginPath();x.moveTo(a,0);x.lineTo(a,256);x.stroke();}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='grass'?28:2,kind==='grass'?28:2);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
 const woodTex=grain('wood'),grassTex=grain('grass'),linenTex=grain('linen');linenTex.repeat.set(8,8);
 const m={wood:mat('#b19776',.82,{map:woodTex}),floor:mat('#cdb996',.85,{map:woodTex}),cedar:mat('#a38a6b',.88,{map:woodTex}),roof:mat('#424b4c',.73,{metalness:.18}),frame:mat('#e7e7dc',.39,{metalness:.4}),white:mat('#fcf9ef',.96,{map:linenTex}),sage:mat('#84957a',1,{map:linenTex}),gold:mat('#ae8850',.28,{metalness:.8}),leaf:mat('#5f7145'),leaf2:mat('#374e33'),flower:mat('#e6b39d'),cream:mat('#eee6d5'),glass:new T.MeshPhysicalMaterial({color:'#e8f0e9',roughness:.12,metalness:.1,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}),black:mat('#29312c'),ground:mat('#8b9a63',1,{map:grassTex}),stone:mat('#8a8975'),water:mat('#658e92',.22,{metalness:.42}),wall:mat('#c9b48d'),bed:mat('#faf7ed',1,{map:linenTex}),bulb:mat('#ffe0a1',.35,{emissive:'#ffbc63',emissiveIntensity:2}),screen:mat('#f3eee0',.9,{emissive:'#ccc5ad',emissiveIntensity:.12})};
 const boxG=new T.BoxGeometry(1,1,1),ballG=new T.SphereGeometry(1,12,8),cylG=new T.CylinderGeometry(1,1,1,12);
 function mesh(g,ma,p,pos,scale){let o=new T.Mesh(g,ma);o.position.copy(pos||V());if(scale)o.scale.copy(scale);o.castShadow=!ma.transparent;o.receiveShadow=true;p.add(o);return o;}
 const box=(p,w,h,d,x,y,z,ma=m.wood)=>{let geo=boxG;if(ma.map===woodTex){geo=boxG.clone();let uv=geo.attributes.uv,n=geo.attributes.normal;for(let i=0;i<uv.count;i++){let nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));uv.setXY(i,uv.getX(i)*(nx>.5?d:w)*.5,uv.getY(i)*(ny>.5?d:h)*.5);}uv.needsUpdate=true;}return mesh(geo,ma,p,V(x,y,z),V(w,h,d));};
 const ball=(p,r,x,y,z,ma=m.leaf,scale=V(1,1,1))=>mesh(ballG,ma,p,V(x,y,z),scale.multiplyScalar(r));
 const cyl=(p,r,h,x,y,z,ma=m.wood)=>mesh(cylG,ma,p,V(x,y,z),V(r,h,r));
 function beam(p,a,b,r,ma=m.frame){let d=V().subVectors(b,a),o=mesh(cylG,ma,p,V().addVectors(a,b).multiplyScalar(.5),V(r,d.length(),r));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
 function compact(g){g.updateMatrixWorld(true);let inverse=g.matrixWorld.clone().invert(),buckets=new Map(),old=[];g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){let geo=o.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(geo);old.push(o);}});old.forEach(o=>o.removeFromParent());buckets.forEach((geos,ma)=>{let merged=mergeGeometries(geos,false);let o=new T.Mesh(merged,ma);o.castShadow=!ma.transparent;o.receiveShadow=true;g.add(o);geos.forEach(x=>x.dispose());});}
 function entity(id,name,kind,x,y,z,info={}){let g=new T.Group();g.position.set(x,y,z);g.userData={id,name,kind,...info};entities.set(id,g);scene.add(g);return g;}
 function label(g,name,height=1.5,kind='place'){labels.push({object:g,name,height,kind});}
 const petalG=new T.SphereGeometry(1,7,5);
 const flowerPetal=(g,r,x,y,z,ma,scale=V(1,1,1))=>mesh(petalG,ma,g,V(x,y,z),scale.multiplyScalar(r));
 function flowers(g,x,y,z,scale=.6){cyl(g,.10*scale,.35*scale,x,y+.175*scale,z,m.gold);for(let i=0;i<16;i++){let a=rand()*Math.PI*2,r=rand()*.4*scale,yy=y+.4*scale+rand()*.24*scale;let fx=x+Math.cos(a)*r,fz=z+Math.sin(a)*r,fm=i%3?m.cream:m.flower;flowerPetal(g,.045*scale,fx,yy,fz,fm);for(let petal=0;petal<7;petal++){let pa=petal*Math.PI*2/7,pp=flowerPetal(g,.07*scale,fx+Math.cos(pa)*.045*scale,yy-.015*scale,fz+Math.sin(pa)*.045*scale,fm,V(.75,.45,1.1));pp.rotation.y=pa;}}for(let i=0;i<12;i++){let a=rand()*Math.PI*2;let o=flowerPetal(g,.16*scale,x+Math.cos(a)*.32*scale,y+.34*scale,z+Math.sin(a)*.32*scale,m.leaf,V(1.8,.2,.65));o.rotation.y=a;}}
 function chair(g,x,z,rot=0,y=0,white=true){let c=new T.Group();c.userData.chair=true;c.userData.facing=[Math.sin(rot),0,Math.cos(rot)];c.position.set(x,y,z);c.rotation.y=rot;g.add(c);let ma=white?m.frame:m.wood;box(c,.46,.065,.43,0,.45,0,m.white);for(let a of [-.18,.18]){beam(c,V(a,.02,-.17),V(a,.92,-.17),.022,ma);beam(c,V(a,.02,.17),V(a,.45,.17),.022,ma);}box(c,.44,.07,.045,0,.89,-.17,ma);beam(c,V(-.18,.53,-.17),V(.18,.85,-.17),.014,ma);beam(c,V(.18,.53,-.17),V(-.18,.85,-.17),.014,ma);return c;}
 function table(g,w,d,x=0,z=0,height=.77){
  box(g,w,.05,d,x,height-.02,z,m.wood);
  for(let a of [-1,1])for(let b of [-1,1])box(g,.055,height,.055,x+a*(w/2-.15),height/2,z+b*(d/2-.15),m.wood);
  let top=new T.PlaneGeometry(w+.035,d+.035,20,32);top.rotateX(-Math.PI/2);let pp=top.attributes.position;for(let i=0;i<pp.count;i++)pp.setY(i,Math.sin(pp.getX(i)*42)*Math.sin(pp.getZ(i)*18)*.0025);top.computeVertexNormals();mesh(top,m.white,g,V(x,height+.015,z));
  for(let side=0;side<4;side++){
   let horizontal=side%2===0,len=horizontal?w:d,geo=new T.PlaneGeometry(len,.55,Math.ceil(len*28),8),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){let u=p.getX(i),v=p.getY(i),drop=(.275-v)/.55,wave=(Math.sin(u*26)+Math.sin(u*47)*.3)*.012*drop;p.setZ(i,wave);p.setY(i,v+Math.sin(u*18)*.008*drop);}
   geo.computeVertexNormals();let cloth=new T.Mesh(geo,m.white);cloth.position.set(x+(side===1?w/2+.02:side===3?-w/2-.02:0),height-.26,z+(side===0?d/2+.02:side===2?-d/2-.02:0));cloth.rotation.y=side===0?0:side===1?Math.PI/2:side===2?Math.PI:-Math.PI/2;cloth.castShadow=true;cloth.receiveShadow=true;g.add(cloth);
  }
 }
 // Land is a gently sloping lawn, with a fall to the shore. Site contours are estimated.
 const terrain=new T.PlaneGeometry(360,240,180,120);terrain.rotateX(-Math.PI/2);let pos=terrain.attributes.position;let colors=[];
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),edge=Math.max(0,z-27);let localX=x+17.62,localZ=z+27;let indoors=data.floors['1F'].rooms.some(r=>r.t!=='deck'&&r.rects.some(a=>localX>=a[0]-.3&&localX<=a[0]+a[2]+.3&&localZ>=a[1]-.3&&localZ<=a[1]+a[3]+.3));let y=indoors?-.2:(x>-19.3&&x<-6.7&&z>26.8&&z<34.4)?-.15:z>35?-1.5:Math.max(-.85,-edge*.12)+Math.max(0,-z-100)*.012;pos.setY(i,y);let c=new T.Color(z>30?'#d8d0b6':'#eff3cf');c.multiplyScalar(.95+rand()*.05);colors.push(c.r,c.g,c.b);}terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();let landMat=m.ground.clone();landMat.color.set('#ffffff');landMat.vertexColors=true;mesh(terrain,landMat,scene); 
 const waterGeo=new T.PlaneGeometry(1900,1500,80,80);waterGeo.rotateX(-Math.PI/2);const water=mesh(waterGeo,m.water,scene,V(0,-1.02,790));water.castShadow=false;
 m.water.onBeforeCompile=s=>{s.uniforms.waveTime={value:0};m.water.userData.shader=s;s.vertexShader='uniform float waveTime;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y += sin(position.x*0.7+waveTime)*0.035+sin(position.z*1.2+waveTime*0.8)*0.018;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal = normalize(normal + vec3(sin(vViewPosition.x*2.0)*0.035,0.0,cos(vViewPosition.z*1.7)*0.05));');};
 // Distant island/ridgeline silhouette, intentionally not a surveyed terrain model.
 for(let layer=0;layer<3;layer++){let geo=new T.PlaneGeometry(1800,220,160,10);geo.rotateX(-Math.PI/2);let p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),h=(25+Math.sin(x*.006+layer)*15+Math.sin(x*.014)*11+Math.sin(x*.027)*5)*(1-Math.abs(z)/113);if(layer===0)h+=Math.exp(-Math.pow((x+110)/85,2))*65*(1-Math.abs(z)/113);p.setY(i,Math.max(-2,h));}geo.computeVertexNormals();mesh(geo,mat(['#617c7d','#7b9295','#91a5ac'][layer],1),scene,V(0,-2,410+layer*170));}
 // Instance tree trunks and lobed foliage: dense, soft silhouettes with few draw calls.
 let trees=[];
 const plant=(x,z,h=7,r=2.7,birch=false)=>trees.push({x,z,h,r,birch});
 // July 2024 aerial / owner property plan: open rear arrival loop, garden islands,
 // eastern service/glamping loop, dense shoreline band, farmland beyond the north boundary.
 for(let x=-80;x<125;x+=4.7){if(x>-19&&x<-7)continue;plant(x,34+(rand()-.5)*3,6+rand()*5,2.4+rand()*1.4);}
 for(let z=-58;z<29;z+=5.5){plant(-40+(rand()-.5)*6,z,6+rand()*4,2.8);plant(119+(rand()-.5)*6,z,6+rand()*4,2.8);}
 for(let x=-35;x<115;x+=6){if(x>-12&&x<7)continue;plant(x,-59+(rand()-.5)*2,5+rand()*3,2.3);}
 for(let [x,z,h,r] of [[-13,-42,6,2.8],[-5,-45,7,3], [3,-43,5,2.3],[-1,-37,5,2.2],[-28,-20,8,3],[-25,-6,8,3],[-26,7,6,2.5],[-21,17,5,2.3],[0,19,5,2.4],[6,20,4,2],[29,0,7,3],[28,-13,8,3.4],[33,-30,6,2.7],[41,-26,5,2.2],[45,-40,7,3.1],[60,-43,8,3],[77,-40,7,3],[93,-36,8,3.4],[105,-20,7,3],[88,-9,7,3],[75,-25,5,2.4],[66,-24,6,2.6],[100,12,6,2.6]])plant(x,z,h,r);
 for(let [x,z] of [[-13,-5.5],[-11.7,-5.8],[-9.5,-6],[-18,-15]])plant(x,z,8+rand()*2,2.4,true);
 // Leaf clusters on alpha-tested cards preserve light through a natural canopy.
 const leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=128;const ctx=leafCanvas.getContext('2d');
 for(let k=0;k<160;k++){let a=rand()*Math.PI*2,r=Math.sqrt(rand())*56,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;ctx.save();ctx.translate(x,y);ctx.rotate(rand()*6.28);ctx.fillStyle=`hsl(${76+rand()*35} 25% ${36+rand()*35}%)`;ctx.beginPath();ctx.ellipse(0,0,2+rand()*3,4+rand()*5,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 const leafTex=new T.CanvasTexture(leafCanvas);leafTex.colorSpace=T.SRGBColorSpace;
 const foliageMat=new T.MeshStandardMaterial({map:leafTex,alphaTest:.38,side:T.DoubleSide,roughness:1,color:'#c2c9a2'});
 const trunks=new T.InstancedMesh(cylG,m.wood,trees.length),foliage=new T.InstancedMesh(new T.PlaneGeometry(1,1),foliageMat,trees.length*70);
 let dummy=new T.Object3D(),j=0;trees.forEach((t,i)=>{dummy.rotation.set(0,0,0);t.ground=t.z>27?-(t.z-27)*.12:0;dummy.position.set(t.x,t.h/2+t.ground,t.z);dummy.scale.set(.18,t.h,.18);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);for(let k=0;k<70;k++){let a=rand()*Math.PI*2,r=Math.cbrt(rand())*t.r,yy=(rand()-.5)*t.r*1.4;dummy.position.set(t.x+Math.cos(a)*r,t.h+t.ground-.8+yy,t.z+Math.sin(a)*r);let ss=1.4+rand()*1.3;dummy.scale.set(ss,ss,ss);dummy.rotation.set(rand()*Math.PI,rand()*Math.PI,rand()*Math.PI);dummy.updateMatrix();foliage.setMatrixAt(j,dummy.matrix);foliage.setColorAt(j,new T.Color().setHSL(.24,.15,.65+rand()*.3));j++;}});trunks.castShadow=true;foliage.castShadow=true;scene.add(trunks,foliage);const branches=new T.Group();scene.add(branches);for(const t of trees){let bark=t.birch?mat('#c7c5ad'):m.wood;if(t.birch)beam(branches,V(t.x,t.ground,t.z),V(t.x+.12,t.h*.82+t.ground,t.z),.095,bark);for(let k=0;k<3;k++){let a=k*2.1;beam(branches,V(t.x,t.h*.52+t.ground,t.z),V(t.x+Math.cos(a)*t.r*.72,t.h+t.ground-.8,t.z+Math.sin(a)*t.r*.72),t.birch?.035:.055,bark);}}compact(branches);
 // Hard surfaces traced from the listing property plan and July 2024 aerial panorama.
 // Widths and metric offsets remain estimates; the topology is observed.
 const hardscape=new T.Group();scene.add(hardscape);
 const asphalt=mat('#727773'),concrete=mat('#c0c0b5'),pathMaterial=mat('#a3967c');
 function ribbon(points,width,material,closed=false,y=.055){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,y,z)),closed,'centripetal');let p=[],uv=[],idx=[],steps=points.length*14;
  for(let i=0;i<=steps;i++){let t=i/steps,c=curve.getPoint(t),tangent=curve.getTangent(t),side=V(-tangent.z,0,tangent.x).normalize().multiplyScalar(width/2);p.push(...c.clone().add(side).toArray(),...c.clone().sub(side).toArray());uv.push(0,t*steps*.15,1,t*steps*.15);if(i<steps){let k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,material,hardscape);return curve;
 }
 // Main house loop with a curved return at both ends, not a road through a forest.
 ribbon([[-32,22],[-37,8],[-36,-20],[-29,-42],[-13,-52],[7,-51],[24,-43],[30,-27],[34,-12],[40,10],[33,23],[10,24],[-15,24]],4.5,asphalt,true);
 // Circular arrival drive and planted center island behind the entrance.
 ribbon([[-21,-39],[-18,-49],[-3,-52],[12,-48],[17,-38],[10,-31],[-4,-30],[-18,-32]],4.3,asphalt,true);
 box(hardscape,13,.08,5,-3,-.005,-28.7,concrete);
 ribbon([[-4,-53],[-3,-67],[8,-76],[14,-112]],4.0,asphalt);
 // Existing eastern loop and service apron visible in the aerial panorama.
 ribbon([[31,-29],[55,-47],[85,-46],[108,-31],[112,-4],[104,20],[82,26],[57,25],[35,22]],4.2,asphalt,true);
 box(hardscape,23,.08,17,48,0,4,asphalt);
 // Separate narrow lakeshore walking path, with a dock approach.
 ribbon([[-100,32],[-50,32],[-23,32],[-13,32],[3,32],[48,32],[96,33],[140,34]],2.0,pathMaterial,false,-.08);
 box(hardscape,12.6,.10,7.4,-13,-.12,30.6,pathMaterial);
 for(let i=0;i<3;i++)box(hardscape,5,.12,1.1,-3,.12-i*.06,-7.1+i*.8,concrete);
 // House terrace paving joints.
 for(let px=-5.5;px<14;px+=1.0)box(hardscape,.012,.005,2.8,px,.235,-9.3,m.stone);
 compact(hardscape);
 // The current aerial shows fields beyond the rear boundary, not solid woodland.
 const surroundings=new T.Group();scene.add(surroundings);
 const cropMaterials=[mat('#6a8550'),mat('#7f965b')],cropRow=mat('#89996b');
 for(let i=0;i<6;i++){let xx=-93+i*36;box(surroundings,33,.03,45,xx,.035,-90,cropMaterials[i%2]);for(let k=0;k<16;k++)box(surroundings,.08,.04,43,xx-15+k*2,.055,-90,cropRow);}
 // Adjacent service building; contextual massing only, outside the wedding layout.
 box(surroundings,11,3.5,7,57,1.75,-9,m.cream);box(surroundings,11.4,.16,7.5,57,3.58,-9,m.roof);
 for(let i=0;i<4;i++)box(surroundings,1.4,1,.08,53.5+i*2.3,1.7,-5.46,m.black);
 // Low clipped garden shrubs seen between the house lawn and the shore-side drive.
 for(let x=-23;x<32;x+=4){if(x>-18&&x<-8||x>10&&x<27)continue;for(let k=0;k<4;k++)ball(surroundings,.65,x+(k-1.5)*.5,.7,20,m.leaf,V(1,1.1,1));}
 for(let [x,z] of [[-13,-42],[0,-40],[7,-44],[-27,1],[-23,14],[30,-23]])for(let k=0;k<7;k++)ball(surroundings,.5,x+Math.sin(k*2)*1.3,.6,z+Math.cos(k*2)*.9,m.leaf2,V(1,1,1));
 compact(surroundings);
 const pathPts=[V(-13,-.25,36),V(-13,.02,28),V(-9,.06,25),V(7,.06,25),V(SITE.tent.x+4.2,.12,SITE.tent.z+11.5)];
 const pathCurve=new T.CatmullRomCurve3(pathPts);
 const routeGroup=new T.Group();scene.add(routeGroup);routeGroup.visible=false;let rpts=pathCurve.getPoints(100).map(p=>p.add(V(0,.17,0)));let line=new T.Line(new T.BufferGeometry().setFromPoints(rpts),new T.LineDashedMaterial({color:'#fff2a8',dashSize:.5,gapSize:.35,linewidth:2}));line.computeLineDistances();routeGroup.add(line);
 // Lakehouse uses the corrected metric room footprint, not the superseded pixel plan.
 exterior.position.set(-17.62,.14,-27);houseRoof.position.copy(exterior.position);scene.add(exterior,houseRoof);
 const foundation=new T.Group();foundation.position.copy(exterior.position);scene.add(foundation);
 // Continuous slabs and perimeter-only shell. Open ground and terrace are not enclosed rooms.
 function floorSlab(group,rect,y,material=m.floor){const [x,z,w,d]=rect;box(group,w,.18,d,x+w/2,y,z+d/2,material);}
 for(const r of data.floors['1F'].rooms)if(r.en!=='Open ground')for(const rect of r.rects)floorSlab(foundation,rect,-.02,r.t==='deck'?concrete:r.t==='garage'?m.stone:m.floor);
 function edgeWall(group,a,b,height,base,windows=true){let mid=V((a[0]+b[0])/2,base,(a[1]+b[1])/2),len=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]);let gg=new T.Group();gg.position.copy(mid);gg.rotation.y=ang;group.add(gg);if(windows&&len>2.5){box(gg,len,.8,.18,0,.4,0,m.cedar);box(gg,len,height-2.15,.18,0,2.15+(height-2.15)/2,0,m.cedar);let n=Math.max(1,Math.floor(len/2.8));for(let i=0;i<n;i++){let xx=-len/2+(i+.5)*len/n;box(gg,len/n-.55,1.35,.08,xx,1.475,0,windowMaterial);box(gg,.55,1.35,.22,xx-len/n/2+.275,1.475,0,m.cedar);for(let yy of [.8,2.15])box(gg,len/n-.55,.06,.24,xx,yy,0,m.black);box(gg,.05,1.35,.24,xx,1.475,0,m.black);}}else box(gg,len,height,.2,0,height/2,0,m.cedar);}
 const shellFloors={'1F':new T.Group(),'2F':new T.Group()};exterior.add(shellFloors['1F'],shellFloors['2F']);
 const windowMaterial=mat('#344344',.22,{metalness:.45});
 for(let fk of ['1F','2F']){
  const rooms=data.floors[fk].rooms.filter(r=>r.en!=='Open ground'&&r.en!=='Deck / Terrace');
  const rects=rooms.flatMap(r=>r.rects),y=fk==='1F'?0:3;
  const contains=(x,z)=>rects.some(a=>x>a[0]-.001&&x<a[0]+a[2]+.001&&z>a[1]-.001&&z<a[1]+a[3]+.001);
  for(const [x,z,w,d] of rects){
   // Segment each side at the other rectangles' boundaries, then exclude interior edges.
   for(let side=0;side<4;side++){
    let horizontal=side%2===0,start=horizontal?x:z,end=start+(horizontal?w:d),fixed=side===0?z:side===2?z+d:side===1?x+w:x;
    let cuts=[start,end,...rects.flatMap(a=>horizontal?[a[0],a[0]+a[2]]:[a[1],a[1]+a[3]])].filter(v=>v>=start&&v<=end).sort((a,b)=>a-b);
    cuts=[...new Set(cuts)];
    for(let k=0;k<cuts.length-1;k++){let lo=cuts[k],hi=cuts[k+1],mid=(lo+hi)/2;if(hi-lo<.005)continue;let ox=horizontal?mid:fixed+(side===1?.03:-.03),oz=horizontal?fixed+(side===2?.03:-.03):mid;if(contains(ox,oz))continue;
     edgeWall(shellFloors[fk],horizontal?[lo,fixed]:[fixed,lo],horizontal?[hi,fixed]:[fixed,hi],3,y,true);
    }
   }
   // Closed ceiling beneath roof; no exposed gaps between the schematic gables.
   floorSlab(houseRoof,[x,z,w,d],y+3,m.roof);
  }
 }
 compact(foundation);
 function gable(group,x,z,w,d,h,base){const g=new T.BufferGeometry();let points=[-w/2,0,-d/2,w/2,0,-d/2,w/2,h,0,-w/2,h,0,-w/2,h,0,w/2,h,0,w/2,0,d/2,-w/2,0,d/2];g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,1,1,1,1,0,0,0],2));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7,0,3,7,1,6,2,0,7,6,0,6,1]);g.computeVertexNormals();let o=mesh(g,m.roof,group,V(x,base,z));o.material.side=T.DoubleSide;for(let xx=-w/2;xx<=w/2;xx+=.8){beam(group,V(x+xx,base,z-d/2),V(x+xx,base+h,z),.018,m.black);beam(group,V(x+xx,base+h,z),V(x+xx,base,z+d/2),.018,m.black);}return o;}
 gable(houseRoof,17.7,9.6,27.5,14.5,2.8,6.0);gable(houseRoof,2.5,6.8,5.8,8.5,1.7,3.0);gable(houseRoof,32.3,10.6,6.5,12.3,2,3.0);
 box(houseRoof,1,2.5,.9,11,8,8,m.stone);
 for(let x=7;x<30;x+=5)box(houseRoof,1.2,.08,1.1,x,7.4,6.0,m.glass).rotation.x=.35;
 compact(shellFloors['1F']);compact(shellFloors['2F']);compact(houseRoof);
 // Interiors build only on first request.
 let interiorsBuilt=false;
 function interiors(){if(interiorsBuilt)return;interiorsBuilt=true;
 for(const [fk,fp] of Object.entries(data.floors)){
  let fg=new T.Group();fg.position.set(-17.62,fk==='1F'?.14:3.14,-27);floorGroups[fk]=fg;scene.add(fg);
  mesh(cutawayWallGeometry(T,fp.rooms),m.wall,fg);
  for(let ri=0;ri<fp.rooms.length;ri++){
   let r=fp.rooms[ri];if(r.en==='Open ground')continue;if(r.en==='Open to below'){
    let railing=new T.Group();fg.add(railing);
    for(const [x,z,w,d] of r.rects){for(let k=0;k<=Math.ceil(w/.6);k++){let xx=x+k*w/Math.ceil(w/.6);for(let zz of [z,z+d])box(railing,.04,.92,.04,xx,.46,zz,m.wood);}for(let k=0;k<=Math.ceil(d/.6);k++){let zz=z+k*d/Math.ceil(d/.6);for(let xx of [x,x+w])box(railing,.04,.92,.04,xx,.46,zz,m.wood);}for(let zz of [z,z+d])box(railing,w,.06,.07,x+w/2,.95,zz,m.wood);for(let xx of [x,x+w])box(railing,.07,.06,d,xx,.95,z+d/2,m.wood);}
    compact(railing);let a=new T.Object3D();const rect=r.rects[r.rects.length-1];a.position.set(rect[0]+rect[2]/2,.3,rect[1]+rect[3]/2);a.userData={id:'void-2F',name:'Open to below',roomName:'Open to below',floor:'2F',kind:'room',rects:r.rects,estimated:true,furniture:{note:'A genuine void overlooking the lower floor; not an exterior terrace. Railing details are schematic.'}};entities.set(a.userData.id,a);fg.add(a);label(a,'Open to below',.3,'room');continue;
   }
   let g=new T.Group();g.userData={id:'room-'+fk+'-'+ri,name:r.en||'Unidentified room',ja:r.ja,kind:'room',floor:fk,roomName:r.en,rects:r.rects,estimated:true};fg.add(g);entities.set(g.userData.id,g);
   for(let rr of r.rects){const [x,z,w,d]=rr;box(g,w,.16,d,x+w/2,0,z+d/2,r.t==='deck'?concrete:r.t==='garage'?m.stone:m.floor);

   }
   let [x,z,w,d]=[...r.rects].sort((a,b)=>b[2]*b[3]-a[2]*a[3])[0];
   const furniture=furnishRoom({T,g,r,x,z,w,d,m,box,ball,cyl,beam,chair,table,mesh});
   g.userData.furniture=furniture;
   compact(g);let anchor=new T.Object3D();anchor.position.set(x+w/2,1.1,z+d/2);g.add(anchor);anchor.userData.entity=g;label(anchor,r.en||'Unidentified',.3,'room');
  }
 }
 }
 const house=entity('house','The Lakehouse','house',0,0,-18,{estimated:true,reference:'../brochure/p12.jpg'});label(house,'The Lakehouse',9);
 // Reception coordinates exactly mirror tentLayouts().row: 15 m across, 10 m deep.
 const tx=SITE.tent.x,tz=SITE.tent.z,base=.12;
 let tent=entity('tent','Reception marquee','tent',tx,base,tz,{width:15,depth:10,reference:'../brochure/p03.jpg'});label(tent,'Reception · 52 seats',4.8);
 box(tent,15,.16,10,7.5,0,5,m.floor);
 for(let x of [0,3,6,9,12,15]){for(let z of [0,10])beam(tent,V(x,0,z),V(x,2.7,z),.045);beam(tent,V(x,2.7,0),V(x,4.65,5),.045);beam(tent,V(x,4.65,5),V(x,2.7,10),.045);}
 for(let z of [0,5,10])beam(tent,V(0,z===5?4.65:2.7,z),V(15,z===5?4.65:2.7,z),.045);
 tent.add(tentWalls,tentRoof);
 for(let x of [0,15])box(tentWalls,.018,2.65,10,x,1.35,5,m.glass);
 box(tentWalls,15,2.65,.018,7.5,1.35,0,m.glass);
 // Guest entrance is 2.4 m wide; welcome table sits to its left, outside the opening.
 box(tentWalls,3,2.65,.018,1.5,1.35,10,m.glass);box(tentWalls,9.6,2.65,.018,10.2,1.35,10,m.glass);
 for(let z of [2.5,7.5]){let p=box(tentRoof,15,.018,Math.hypot(5,1.95),7.5,3.675,z,m.glass);p.rotation.x=z<5?Math.atan2(1.95,5):-Math.atan2(1.95,5);}
 // White fabric swags and fairy lights run under the gable frames.
 const decoration=new T.Group();tent.add(decoration);
 for(let x of [1.5,4.5,7.5,10.5,13.5]){
  const pts=[];for(let i=0;i<=40;i++){let z=i/4,y=4.3-Math.abs(z-5)*.29-.32*Math.sin(Math.PI*z/5)**2;pts.push(V(x,y,z));}
  let clothGeo=new T.BufferGeometry(),vertices=[],uvs=[],indices=[];for(let k=0;k<pts.length;k++){let p=pts[k];for(let side of [-1,1]){vertices.push(p.x+side*.24,p.y+Math.sin(k*.6)*.035,p.z);uvs.push((side+1)/2,k/40);}if(k<pts.length-1){let i=k*2;indices.push(i,i+1,i+2,i+1,i+3,i+2);}}clothGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));clothGeo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));clothGeo.setIndex(indices);clothGeo.computeVertexNormals();let clothMat=m.white.clone();clothMat.side=T.DoubleSide;mesh(clothGeo,clothMat,decoration);
  for(let i=0;i<=24;i++){let z=i*10/24,y=4.3-Math.abs(z-5)*.29-.42*Math.sin(Math.PI*z/5)**2;ball(decoration,.027,x+.13,y-.10,z,m.bulb);}
 }
 for(let x of [3,7.5,12]){let light=new T.PointLight('#ffd398',0,13,2);light.position.set(x,3.2,5);tent.add(light);lights.push(light);}
 compact(decoration);
 const banks=[],seats=[];
 for(let b=0;b<4;b++){
  let g=entity('bank'+(b+1),'Tables '+(b*2+1)+' + '+(b*2+2),'bank',tx+1.95+b*3.3,base,tz+3.2,{bank:b+1,width:1.2,depth:3.6,reference:'../decor-refs/centrepiece-vase.jpg',movable:true});banks.push(g);
  table(g,1.2,3.6,.6,1.8);box(g,.27,.015,3.64,.6,.825,1.8,m.sage);
  for(let z of [.55,1.8,3.05])flowers(g,.6,.82,z,.52);
  for(let z of [.95,2.25,2.65]){cyl(g,.065,.20,.6,.93,z,m.glass);cyl(g,.04,.13,.6,.905,z,m.cream);ball(g,.013,.6,.985,z,m.bulb,V(.6,1.6,.6));}
  for(let k=0;k<35;k++){let z=k*.1;let l=ball(g,.07,.6+Math.sin(k*2)*.13,.85,z,m.leaf,V(1.5,.15,.65));l.rotation.y=k*.8;}
  for(let side of ['a','b'])for(let i=0;i<6;i++){
   let n=b*2+1+Math.floor(i/3),id='t'+n+side+(i%3+1),x=side==='a'?-.375:1.575,z=.3+i*.6;
   let seat=new T.Group();seat.position.set(x,0,z);g.add(seat);chair(seat,0,0,side==='a'?Math.PI/2:-Math.PI/2);seat.userData={id,name:'Seat '+id,kind:'seat',seat:id};entities.set(id,seat);compact(seat);seats.push(seat);label(seat,id,1.05,'seat');
   cyl(g,.19,.015,side==='a'?.24:.96,.835,z,m.cream);cyl(g,.075,.13,side==='a'?.41:.79,.90,z+.16,m.glass);box(g,.018,.012,.21,side==='a'?.03:1.17,.842,z,m.gold);box(g,.13,.02,.17,side==='a'?.24:.96,.85,z,m.sage);
  }
  let id='t'+(b*2+2)+'e',seat=new T.Group();g.add(seat);seat.position.set(.6,0,3.975);chair(seat,0,0,Math.PI);seat.userData={id,name:'Seat '+id,kind:'seat',seat:id};entities.set(id,seat);compact(seat);seats.push(seat);label(seat,id,1.05,'seat');
  // Merge only the bank furniture, retaining separately selectable guest seats.
  let furnishings=new T.Group();g.children.filter(o=>o.isMesh).forEach(o=>furnishings.add(o));g.add(furnishings);compact(furnishings);label(g,'Tables '+(b*2+1)+' · '+(b*2+2),1.5,'bank');
 }
 const head=entity('couple','Couple’s table','couple',tx+7.5,base,tz+1.1,{movable:true,width:1.8,depth:1.2,reference:'../decor-refs/hikaru-front-elevation-mockup.jpg'});table(head,1.8,1.2,0,0,1.05);flowers(head,0,1.1,.4,1);chair(head,-.48,-.8,0,.32);chair(head,.48,-.8,0,.32);
 // Macrame backdrop: rope strands rather than a solid block.
 for(let x=-1.3;x<=1.3;x+=.11)beam(head,V(x,2.65,-.95),V(x,1.15+Math.abs(x)*.4,-.95),.012,m.cream);beam(head,V(-1.5,2.7,-.95),V(1.5,2.7,-.95),.035,m.wood);for(let x of [-1.5,1.5])beam(head,V(x,0,-.95),V(x,2.7,-.95),.035,m.wood);
 for(let side of [-1,1]){flowers(head,side*1.45,.35,0,1.5);for(let i=0;i<14;i++){let x=side*1.45+(rand()-.5)*.7,y=1.5+rand()*.8;beam(head,V(side*1.45,.3,0),V(x,y,rand()*.3),.008,m.wood);ball(head,.13,x,y,0,m.cream,V(.5,3,.5));}}compact(head);label(head,'The couple',2.85);
 const buffet=entity('buffet','Catering & service','buffet',tx+7.5,base,tz+9.125,{movable:true,width:3,depth:.75});table(buffet,3,.75);for(let i=-1;i<=1;i++){box(buffet,.65,.10,.4,i,.88,0,m.gold);for(let k=0;k<9;k++)ball(buffet,.08,i+(rand()-.5)*.5,.98,(rand()-.5)*.3,m.cream);}compact(buffet);label(buffet,'Catering',1.6);
 const welcome=entity('welcome','Welcome & photographs','welcome',SITE.welcome.x,base,SITE.welcome.z,{estimated:true,movable:true,width:1.8,depth:.7});table(welcome,1.8,.7);box(welcome,.42,.02,.75,0,.83,0,m.sage);for(let x of [-.6,-.2,.3]){box(welcome,.28,.34,.035,x,1.04,0,m.gold);box(welcome,.23,.29,.04,x,1.04,.02,m.cream);}flowers(welcome,.67,.83,0,.7);box(welcome,1.6,.8,.04,0,1.6,-.4,m.cream);for(let k=0;k<12;k++){let x=-.7+(k%6)*.28,y=1.35+Math.floor(k/6)*.4;box(welcome,.18,.14,.02,x,y,-.365,m.white);}compact(welcome);label(welcome,'Welcome · tent entrance',2.4);
 const mc=entity('mc','MC & speeches','mc',tx+2.7,base,tz+1.2,{movable:true,width:3,depth:1.4});cyl(mc,.07,1.4,0,.7,0,m.black);beam(mc,V(0,1.4,0),V(.3,1.5,.1),.025,m.black);box(mc,.38,.65,.3,-1,.35,0,m.black);compact(mc);label(mc,'MC / speeches',1.8);
 const screen=entity('screen','Projection screen','screen',tx+14.5,base,tz+5,{movable:true,width:.15,depth:2.8});box(screen,.07,1.65,2.8,0,2,0,m.black);box(screen,.08,1.5,2.65,-.01,2,0,m.screen);for(let z of [-1.3,1.3])beam(screen,V(0,0,z),V(0,3,z),.025,m.black);compact(screen);
 const projector=entity('projector','Projector','projector',tx+7.7,base+2.8,tz+5,{movable:true,width:.3,depth:.25});box(projector,.3,.12,.25,0,0,0,m.white);ball(projector,.055,.16,0,0,m.glass);compact(projector);
 const sight=new T.Group();scene.add(sight);sight.visible=false;
 function updateSight(){sight.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});sight.clear();let a=projector.position.clone();let b=screen.position.clone().add(V(-.06,2,0));let corners=[V(b.x,b.y-.75,b.z-1.32),V(b.x,b.y+.75,b.z-1.32),V(b.x,b.y+.75,b.z+1.32),V(b.x,b.y-.75,b.z+1.32)];let p=[];for(let i=0;i<4;i++)p.push(...a.toArray(),...corners[i].toArray(),...corners[(i+1)%4].toArray());let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals();mesh(geo,new T.MeshBasicMaterial({color:'#ffe6a1',transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false}),sight);}
 updateSight();
 const dock=entity('dock','Lakeside ceremony','dock',-13,-.3,38.5,{width:5,depth:4,estimated:true,reference:'../brochure/p08.jpg'});box(dock,5,.2,4,0,0,0,m.floor);for(let x of [-2,2])for(let z of [-1.5,1.5])cyl(dock,.1,1.2,x,-.6,z,m.wood);for(let x=-2.4;x<2.5;x+=.22)box(dock,.01,.005,4,x,.104,0,m.wood);compact(dock);label(dock,'Ceremony · 15 minutes',2.5);
 // Photo-referenced articulated wedding avatars, facing the guests on shore.
 const weddingCouple=buildCouple(T,dock,m,flowers,compact);
 const ceremonySeats=entity('ceremonySeats','Ceremony guest seating','ceremonySeats',-13,-.05,32,{estimated:true,movable:true,width:10,depth:4.8});for(let row=0;row<6;row++)for(let side of [-1,1])for(let col=0;col<4;col++)chair(ceremonySeats,side*(1.4+col*.6),-row*.75,0);compact(ceremonySeats);
 const archGroup=new T.Group();dock.add(archGroup);archGroup.visible=false;
 function setArch(kind){archGroup.clear();archGroup.visible=kind!=='none';if(kind==='none')return;if(kind==='square'){for(let x of [-1.5,1.5])beam(archGroup,V(x,0,1),V(x,2.65,1),.045,m.wood);beam(archGroup,V(-1.55,2.65,1),V(1.55,2.65,1),.045,m.wood);}else{const o=mesh(new T.TorusGeometry(1.4,.035,8,64),m.gold,archGroup,V(0,1.4,1));}for(let x of [-1.3,1.3]){box(archGroup,.35,2.5,.07,x,1.3,1,m.white);flowers(archGroup,x,0,1,1.4);}compact(archGroup);}
 function setWalls(value){tentWalls.visible=value!=='open';tentWalls.traverse(o=>{if(o.isMesh)o.material=value==='white'?m.white:m.glass;});}
 function setFloor(value){if(value!=='exterior')interiors();houseRoof.visible=value==='exterior';exterior.visible=value==='exterior'||value==='2F';shellFloors['1F'].visible=true;shellFloors['2F'].visible=value==='exterior';for(let k of Object.keys(floorGroups))floorGroups[k].visible=value===k;}
 function animate(t){weddingCouple.animate(t);if(m.water.userData.shader)m.water.userData.shader.uniforms.waveTime.value=t;}
 return {site:SITE,treeObjects:[trunks,foliage,branches],foundation,weddingCouple,entities,labels,lights,banks,seats,materials:m,tent,tentRoof,tentWalls,houseRoof,exterior,floorGroups,routeGroup,sight,projector,screen,dock,setWalls,setFloor,setArch,updateSight,animate,interiors,routeLength:pathCurve.getLength(),trees:trees.length};
}
