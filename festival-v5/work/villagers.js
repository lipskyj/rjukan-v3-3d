import { AnimationMixer, Box3, Group } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const files = [require('./models/villager-woman.glb'), require('./models/villager-man.glb')];
const skinTones = [0xc98f75, 0x9b644a, 0xe2b498, 0x88563c, 0xbf8264, 0xd3a487];

// The GLBs are embedded by build.cjs so the standalone game works offline.
export function villagers(manager) {
  const loader = new GLTFLoader();
  const models = files.map((bytes, i) => {
    const id = 'square-resident-' + i;
    manager.itemStart(id);
    return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
      .catch(error => { console.error('Could not load square resident', error); return null; })
      .finally(() => manager.itemEnd(id));
  });

  return function resident(index, coat) {
    const group = new Group();
    group.name = 'Square resident ' + (index + 1);
    let mixer, head;
    models[index % models.length].then(asset => {
      if (!asset) return;
      const model = clone(asset.scene);
      model.traverse(part => {
        if (!part.isMesh) return;
        const color = { Shirt: coat, Skin: skinTones[index % skinTones.length] }[part.material.name];
        if (color != null) {
          part.material = part.material.clone();
          part.material.color.setHex(color);
        }
      });
      mixer = new AnimationMixer(model);
      const idle = mixer.clipAction(asset.animations[0]).play();
      idle.time = index * 0.41 % idle.getClip().duration;
      mixer.update(0);
      model.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(model, true);
      const scale = (1.66 + index % 3 * 0.055) / (bounds.max.y - bounds.min.y);
      model.scale.setScalar(scale);
      model.position.y = -bounds.min.y * scale;
      group.add(model);
      head = model.getObjectByName('Head');
    });
    return {
      group,
      update(dt, reaction) {
        mixer?.update(dt);
        if (head) head.rotateX(-0.12 * reaction);
      }
    };
  };
}
