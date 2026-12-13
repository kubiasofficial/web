import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

// Small, self-contained guest scene: no textures, external models, audio or postprocessing.
export function mountHologram(target,options={}){
 const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!context)return null;
 const host=target.querySelector('.club-renderer'),renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,40);camera.position.set(0,1.3,8.6);camera.lookAt(0,.25,0);
 const geometries=[],materials=[],outlines=[];let frame=0,dead=false,last=0,start=0,complete=false,shader=null,hideLogo=!!options.hideLogo;
 const geometry=g=>(geometries.push(g),g),material=m=>(materials.push(m),m);
 const add=(g,m)=>{const mesh=new THREE.Mesh(geometry(g),material(m));scene.add(mesh);return mesh;};
 scene.add(new THREE.AmbientLight(0xb590ff,1.8));
 const key=new THREE.DirectionalLight(0xead6ff,3);key.position.set(-2,4,5);scene.add(key);
 const rim=new THREE.DirectionalLight(0x8e40ff,4);rim.position.set(4,-1,-1);scene.add(rim);
 const model=new THREE.Group();model.position.y=1.05;scene.add(model);
 const path=target.querySelector('.club-logo-shape').getAttribute('d');
 const svg=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#a16af4" fill-rule="evenodd" d="'+path+'"/></svg>');
 const holo=material(new THREE.MeshPhysicalMaterial({color:0x9d58ed,emissive:0x6a2ab5,emissiveIntensity:.42,metalness:.25,roughness:.27,clearcoat:.6,transparent:true,opacity:.91,side:THREE.DoubleSide}));
 holo.onBeforeCompile=s=>{shader=s;s.uniforms.holoTime={value:0};s.vertexShader='varying vec3 holoPosition;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nholoPosition=position;');s.fragmentShader='varying vec3 holoPosition;\nuniform float holoTime;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat scan=pow(.5+.5*sin(holoPosition.y*86.0-holoTime*2.0),18.0);gl_FragColor.rgb+=vec3(.06,.03,.09)*scan;');};
 for(const p of svg.paths)for(const shape of SVGLoader.createShapes(p)){
  const g=geometry(new THREE.ExtrudeGeometry(shape,{depth:1.35,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.13,bevelThickness:.16,curveSegments:16}));g.translate(-12,-12,-.675);g.scale(.185,-.185,.185);
  // SVG coordinates point down. Reversing Y also reverses winding; fix it before lighting.
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>Math.floor(i/3)*3+[0,2,1][i%3]));g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,holo);model.add(mesh);
  const edges=new THREE.LineSegments(geometry(new THREE.EdgesGeometry(g,32)),material(new THREE.LineBasicMaterial({color:0xe1baff,transparent:true,opacity:.67})));outlines.push(edges.material);model.add(edges);
 }
 model.rotation.set(-.07,-.16,0);
 const base=add(new THREE.CylinderGeometry(1.63,1.65,.23,64),new THREE.MeshStandardMaterial({color:0x100a1d,metalness:.65,roughness:.28}));base.position.y=-1.64;
 const top=add(new THREE.CylinderGeometry(1.52,1.52,.04,64),new THREE.MeshStandardMaterial({color:0x241139,metalness:.5,roughness:.32}));top.position.y=-1.5;
 const rings=[];for(const [radius,y,width,opacity]of [[1.63,-1.64,.013,.75],[1.08,-1.468,.018,1],[1.32,-1.47,.007,.32]]){
  const ring=add(new THREE.TorusGeometry(radius,width,6,80),new THREE.MeshBasicMaterial({color:0xc795ff,transparent:true,opacity}));ring.rotation.x=Math.PI/2;ring.position.y=y;rings.push(ring);
 }
 const pool=add(new THREE.CircleGeometry(1.06,48),new THREE.MeshBasicMaterial({color:0x8840c7,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.y=-1.464;
 const beam=add(new THREE.CylinderGeometry(1.75,.8,2.1,40,1,true),new THREE.ShaderMaterial({uniforms:{power:{value:0}},vertexShader:'varying vec2 beamUV;varying vec3 beamNormal;varying vec3 beamView;void main(){beamUV=uv;vec4 p=modelViewMatrix*vec4(position,1.0);beamNormal=normalize(normalMatrix*normal);beamView=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float power;varying vec2 beamUV;varying vec3 beamNormal;varying vec3 beamView;void main(){float edge=pow(abs(dot(normalize(beamNormal),normalize(beamView))),2.0);float alpha=edge*pow(1.0-beamUV.y,1.5)*power;gl_FragColor=vec4(.59,.29,1.0,alpha);}',transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));beam.position.y=-.4;
 const glow=new THREE.PointLight(0x9b48ff,4,5,2);glow.position.set(0,-1.25,1);scene.add(glow);
 function render(time){
  frame=0;if(dead||document.hidden)return;
  if(last&&time-last<33){frame=requestAnimationFrame(render);return;}last=time;
  if(!start)start=time;const elapsed=time-start,t=options.returning?1:Math.min(1,elapsed/850),ease=1-Math.pow(1-t,3);
  const seconds=elapsed/1000,pulse=1+Math.sin(seconds*.85)*.09;
  model.scale.setScalar(.94+ease*.06);model.position.y=1.05-(1-ease)*.28+Math.sin(seconds*.95)*.11*ease;model.rotation.y=-.12+Math.sin(seconds*.5)*.24*ease-(1-ease)*.12;model.rotation.x=-.07+Math.sin(seconds*.7)*.035*ease;
  const logoOpacity=hideLogo?0:options.returning?Math.max(0,1-elapsed/280):1;model.visible=logoOpacity>0;outlines.forEach(m=>m.opacity=.67*logoOpacity);
  holo.opacity=(.04+.87*Math.min(1,Math.max(0,(t-.15)/.85)))*logoOpacity;beam.material.uniforms.power.value=.16*ease*pulse;glow.intensity=4*ease*pulse;pool.material.opacity=.28*pulse;rings.forEach(r=>r.visible=t>.05);if(shader)shader.uniforms.holoTime.value=seconds;
  renderer.render(scene,camera);const intro=t>=1?'complete':'running';if(target.dataset.intro!==intro)target.dataset.intro=intro;
  complete=t>=1;frame=requestAnimationFrame(render);
 }
 function resize(){if(dead)return;const rect=target.getBoundingClientRect();renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/Math.max(1,rect.height);camera.position.z=camera.aspect<1?10:8.6;camera.updateProjectionMatrix();if(complete)renderer.render(scene,camera);}
 function lost(event){event.preventDefault();target.dataset.renderer='static';dispose();}
 const observer=new ResizeObserver(resize);
 function dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener('webglcontextlost',lost);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove();}
 try{host.append(canvas);canvas.setAttribute('aria-hidden','true');canvas.addEventListener('webglcontextlost',lost);resize();observer.observe(target);render(performance.now());}catch{dispose();return null;}
 return{dispose,hideLogo(){hideLogo=true;}};
}
