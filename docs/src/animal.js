import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const loader=new GLTFLoader();
const root=new URL('../',import.meta.url);
const assets=root.hostname==='henry-luo.github.io'
  ? 'https://raw.githubusercontent.com/henry-luo/polyanimal/main/' : root;
export function address(asset) {
  const url=new URL(asset.path,assets);
  // Keep browser caches separate when a model is republished under its stable ID.
  if(url.origin!==root.origin) url.searchParams.set('v',asset.sha256.slice(0,16));
  return url.href;
}

export async function catalog() {
  const response=await fetch(new URL('data/models.json',root));
  if(!response.ok) throw Error('Catalog unavailable');
  return response.json();
}

// Keep the shared asset and its species-specific scale separate.
export function specimen(row,variant='adult') {
  if(!Object.hasOwn(row.variants,variant)) variant='adult';
  return {...row,...row.variants[variant],variant};
}

export async function loadModel(info,level=0,signal) {
  const asset=info.levels[level];
  const response=await fetch(address(asset),{signal});
  if(!response.ok) throw Error('Model returned HTTP '+response.status);
  const file=await response.arrayBuffer();
  if(file.byteLength!==asset.bytes) throw Error('Incomplete model');
  if(globalThis.crypto?.subtle) {
    const hash=await crypto.subtle.digest('SHA-256',file);
    const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
    if(hex!==asset.sha256) throw Error('Model version mismatch');
  }
  signal?.throwIfAborted();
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
