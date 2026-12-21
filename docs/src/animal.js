import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {modelFile} from './assets.js';
export {catalog,specimen,address} from './assets.js';

const loader=new GLTFLoader();

export async function loadModel(info,level=0,signal) {
  const file=await modelFile(info,level,signal);
  signal?.throwIfAborted();
  return parseModel(info,level,file);
}

export async function parseModel(info,level,file) {
  const {scene:object,animations:clips}=await loader.parseAsync(file,'');
  object.scale.setScalar(info.scale??1);
  const mixer=new T.AnimationMixer(object);
  const materials=new Set(),textures=new Set();
  object.traverse(mesh=>{
    if(!mesh.isMesh) return;
    // Skinned bounds change, particularly on unfolding wings and webs.
    mesh.frustumCulled=false;
    for(const material of [mesh.material].flat()) {
      materials.add(material);
      for(const value of Object.values(material)) if(value?.isTexture) textures.add(value);
    }
  });
  let index=-1;
  function selectClip(i) {
    if(!clips[i]) return;
    mixer.stopAllAction();
    index=i;
    object.rotation.x=clips[i].name==='weave'?info.web.rotation:0;
    mixer.clipAction(clips[i]).reset().play();
    pose(0);
  }
  function pose(seconds) {
    if(index>=0) mixer.setTime(seconds%clips[index].duration);
  }
  selectClip(0);
  return {
    object,info,level,file,clips,selectClip,pose,get clipIndex(){return index;},
    mode(name){for(const material of materials) material.wireframe=name==='wire';},
    dispose(){
      mixer.stopAllAction();
      mixer.uncacheRoot(object);
      object.traverse(mesh=>{mesh.geometry?.dispose();mesh.skeleton?.dispose();});
      for(const texture of textures){texture.image?.close?.();texture.dispose();}
      for(const material of materials) material.dispose();
    }
  };
}
