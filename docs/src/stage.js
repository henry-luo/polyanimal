import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

// Sample posed vertices, including deformed meshes, once per motion. Several
// clips unfold wings, spring forward or build an entire web beyond the rest pose.
function surface(model) {
  const {object,clips,clipIndex}=model;
  const clip=clips[clipIndex];
  const samples=clip ? 7 : 1;
  const box=new T.Box3(),p=new T.Vector3(),points=[];
  for(let i=0;i<samples;i++) {
    model.pose(i===1 ? .46 : (clip?.duration||0)*i/samples);
    object.updateMatrixWorld(true);
    object.traverse(mesh=>{
      if(!mesh.isMesh) return;
      const count=mesh.geometry.attributes.position.count;
      const step=Math.max(1,Math.floor(count/3000));
      for(let j=0;j<count;j+=step) {
        mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld);
        box.expandByPoint(p);
        points.push(p.clone());
      }
    });
  }
  const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
  for(const v of points) v.sub(center);
  return {center,size,points};
}

export function stage(canvas,ratio=Math.min(2,devicePixelRatio)) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(ratio);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.001,100);
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;
  controls.enableDamping=true;
  controls.dampingFactor=.12;
  const key=new T.DirectionalLight(0xfff6e3,2.3),rim=new T.DirectionalLight(0xd9edff,1.45);
  key.position.set(.7,1,1);
  rim.position.set(-1,.6,-1);
  scene.add(new T.HemisphereLight(0xfff9f2,0xd2e1dd,1.85),key,rim);
  let current,shape,distance=1,view='default',width=1,height=1,top=0,bottom=0;
  const eye=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),lastEye=new T.Vector3();

  function frame(force=false) {
    eye.subVectors(camera.position,controls.target).normalize();
    if(!force && eye.distanceToSquared(lastEye)<1e-9) return;
    lastEye.copy(eye);
    right.crossVectors(camera.up,eye).normalize();
    up.crossVectors(eye,right);
    // Project at a fixed reference distance, preserving the user's zoom.
    const fov=Math.tan(camera.fov*Math.PI/360);
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for(const p of shape.points) {
      const depth=(distance-p.dot(eye))*fov;
      const x=p.dot(right)/depth, y=p.dot(up)/depth;
      x0=Math.min(x0,x);x1=Math.max(x1,x);
      y0=Math.min(y0,y);y1=Math.max(y1,y);
    }
    const room=Math.max(.15,1-(top+bottom)/height);
    camera.zoom=1.72*Math.min(camera.aspect/(x1-x0),room/(y1-y0));
    const dx=camera.zoom*(x1+x0)/(2*camera.aspect);
    const dy=camera.zoom*(y1+y0)/2+(top-bottom)/height;
    camera.setViewOffset(width,height,width*dx/2,-height*dy/2,width,height);
  }
  function fit(angle='default',keep=false) {
    if(!current) return;
    view=angle;
    const {center,size}=shape,{form,kind}=current.info;
    const above=['beetle','ladybird','bug','orb','snake','butterfly','moth'].includes(form);
    const weave=current.clips[current.clipIndex]?.name==='weave';
    const direction=keep?camera.position.clone().sub(controls.target).normalize():
      new T.Vector3(...(angle==='front'?[1,0,0]:angle==='side'?[0,0,1]:
        angle==='quarter'?[1,.65,1]:weave?[0,.12,1]:above?[.35,1.55,.94]:
        kind==='mollusc'?[.64,.56,1.51]:[.68,.86,1.34])).normalize();
    const relativeDistance=keep?controls.getDistance()/distance:1;
    distance=size.length()*.5/Math.sin(camera.fov*Math.PI/360);
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(direction,distance*relativeDistance);
    camera.near=distance*.0005;camera.far=distance*16;
    controls.minDistance=distance*.22;controls.maxDistance=distance*4;
    controls.update();
    frame(true);
  }
  function resize(w,h,above=0,below=0) {
    if(w===width && h===height && top===above && bottom===below) return;
    if(w!==width||h!==height) renderer.setSize(w,h,false);
    width=w;height=h;top=above;bottom=below;
    camera.aspect=w/h;
    fit(view,true);
  }
  function show(model) {
    const keep=current?.info.id===model.info.id && current.info.variant===model.info.variant;
    if(current) {scene.remove(current.object);current.dispose();}
    current=model;
    scene.add(model.object);
    if(!keep){shape=surface(model);fit();}
  }
  function clip(index) {
    const changePlane=[current.clips[index],current.clips[current.clipIndex]].some(c=>c.name==='weave');
    current.selectClip(index);
    shape=surface(current);
    fit(view,!changePlane);
  }
  function render(seconds) {
    current?.pose(seconds);
    controls.update();
    if(current) frame();
    renderer.render(scene,camera);
  }
  return {renderer,camera,controls,render,show,clip,fit,resize,get model(){return current;}};
}
