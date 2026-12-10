// Simple animated wedding figures with plain, untextured heads.
export function buildCouple(T,parent,m,flowers,compact){
 const root=new T.Group();root.position.set(0,.11,.35);root.rotation.y=Math.PI;parent.add(root);
 const skin=new T.MeshStandardMaterial({color:'#d6a889',roughness:.88});
 const hair=new T.MeshStandardMaterial({color:'#211a17',roughness:.82});
 const suit=new T.MeshStandardMaterial({color:'#45443f',roughness:.8});
 const satin=new T.MeshStandardMaterial({color:'#f8f2e6',roughness:.55});
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 function add(g,geo,ma,x=0,y=0,z=0,scale=null){let o=new T.Mesh(geo,ma);o.position.set(x,y,z);if(scale)o.scale.copy(scale);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 const sph=new T.SphereGeometry(1,16,10);
 function oval(g,ma,x,y,z,sx,sy,sz){return add(g,sph,ma,x,y,z,V(sx,sy,sz));}
 function rod(g,a,b,r,ma,r2=r){let o=add(g,new T.CylinderGeometry(r2,r,a.distanceTo(b),14),ma,...a.clone().add(b).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o;}
 function polygon(g,points,ma){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2]);geo.computeVertexNormals();return add(g,geo,ma);}
 function head(g,bride){let pivot=new T.Group();pivot.position.y=bride?1.53:1.64;g.add(pivot);oval(pivot,skin,0,0,0,.105,.145,.1);oval(pivot,hair,0,.018,-.036,.105,.126,.095);for(let a of [-1,1])oval(pivot,skin,a*.104,-.005,0,.023,.039,.023);
  if(bride){oval(pivot,hair,0,.02,-.12,.08,.085,.065);for(let a of [-1,1])oval(pivot,m.gold,a*.114,-.073,.015,.012,.024,.008);}
  return pivot;
 }
 function human(bride,x){let g=new T.Group();g.position.x=x;root.add(g);
  let torso=new T.Group();torso.position.y=bride?.94:1.0;g.add(torso);
  const torsoGeo=new T.LatheGeometry([new T.Vector2(.13,0),new T.Vector2(.115,.15),new T.Vector2(.16,bride?.30:.37),new T.Vector2(.18,bride?.34:.43),new T.Vector2(bride?.15:.08,bride?.35:.46)],32);let body=add(torso,torsoGeo,bride?satin:suit);body.scale.z=.6;
  rod(g,V(0,bride?1.37:1.44,0),V(0,bride?1.50:1.63,0),.052,skin);
  if(bride){oval(g,skin,0,1.325,0,.145,.075,.085);let geo=new T.LatheGeometry([new T.Vector2(.42,.03),new T.Vector2(.38,.1),new T.Vector2(.28,.45),new T.Vector2(.19,.76),new T.Vector2(.135,.95)],64);let p=geo.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i),a=Math.atan2(p.getX(i),p.getZ(i)),s=1+.027*Math.cos(a*18)*(1-y);p.setX(i,p.getX(i)*s);p.setZ(i,p.getZ(i)*s);}geo.computeVertexNormals();add(g,geo,satin);
   for(let side of [-1,1])oval(torso,m.bed,side*.16,.31,.01,.07,.043,.09);
   // A fine veil falls behind the shoulders; animate its hem gently.
   let veilGeo=new T.PlaneGeometry(.7,1.28,16,20),vp=veilGeo.attributes.position;for(let i=0;i<vp.count;i++){let y=vp.getY(i),a=vp.getX(i);vp.setX(i,a*(.4+(.64-y)*.6));vp.setZ(i,Math.sin(a*21)*.02);}
   let veil=add(g,veilGeo,new T.MeshStandardMaterial({color:'#fff9ee',transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false,roughness:1}),0,.91,-.16);veil.rotation.x=-.13;g.userData.veil=veil;
  }else{
   for(let side of [-1,1]){rod(g,V(side*.09,.12,.01),V(side*.085,1.01,0),.073,suit,.085);oval(g,m.black,side*.09,.07,.052,.075,.07,.15);}
   polygon(torso,[[-.073,.43,.105],[.073,.43,.105],[0,.13,.105]],m.bed);
   for(let side of [-1,1])polygon(torso,[[side*.06,.44,.11],[side*.16,.34,.105],[side*.015,.14,.11]],suit);
   rod(torso,V(0,.42,.118),V(0,.19,.118),.018,m.sage,.025);
   for(let y of [.12,.21])oval(torso,m.black,.025,y,.104,.012,.012,.006);
   let boutonniere=new T.Group();torso.add(boutonniere);flowers(boutonniere,-.12,.27,.12,.12);compact(boutonniere);
  }
  let arms=[];
  for(let side of [-1,1]){let arm=new T.Group();arm.position.set(side*.18,bride?.40:.40,0);torso.add(arm);arm.rotation.z=side*.09;oval(arm,bride?skin:suit,0,-.018,0,.053,.055,.052);rod(arm,V(),V(side*.025,-.27,.025),.045,bride?skin:suit,.057);rod(arm,V(side*.025,-.27,.025),V(side*.015,-.48,.14),.034,bride?skin:suit,.044);oval(arm,skin,side*.015,-.5,.15,.033,.06,.025);arms.push(arm);}
  if(bride){let bouquet=new T.Group();bouquet.position.set(-.12,1.03,.26);g.add(bouquet);flowers(bouquet,0,0,0,.32);rod(bouquet,V(0,0,0),V(.02,-.22,.02),.015,m.leaf);compact(bouquet);g.userData.bouquet=bouquet;}
  return {g,torso,head:head(g,bride),arms,bride};
 }
 const jay=human(false,.36),hikaru=human(true,-.36);jay.arms[0].rotation.z=-.32;hikaru.arms[1].rotation.z=.32;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function animate(t){if(reduce)return;for(const [i,a] of [jay,hikaru].entries()){let phase=t*1.35+i*1.7;a.torso.rotation.z=Math.sin(phase)*.012;a.torso.scale.y=1+Math.sin(t*1.5+i)*.005;a.head.rotation.y=Math.sin(t*.35+i)*.10;a.head.rotation.z=Math.sin(phase*.7)*.015;a.arms[0].rotation.x=Math.sin(t*.8+i)*.06;a.arms[1].rotation.x=Math.cos(t*.8+i)*.05;if(a.g.userData.veil)a.g.userData.veil.rotation.z=Math.sin(t*.7)*.025;if(a.g.userData.bouquet)a.g.userData.bouquet.rotation.z=Math.sin(t*.8)*.04;}}
 return {root,jay,hikaru,animate};
}
