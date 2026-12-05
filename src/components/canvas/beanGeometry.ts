import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Grano de café procedural: elipsoide con una cara aplanada y la hendidura
 * central en "S" característica del endospermo, esculpida desplazando vértices.
 */
export function createBeanGeometry(segments = 160): THREE.BufferGeometry {
  const sphere = new THREE.SphereGeometry(1, segments, segments);
  const pos = sphere.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const front = THREE.MathUtils.smoothstep(v.z, 0.15, 0.75);

    let x = v.x * 0.74;
    const y = v.y * 1.02;
    // Cara frontal plana, dorso abombado
    let z = v.z > 0 ? v.z * 0.4 : v.z * 0.66;

    // Hendidura sinuosa que se desvanece hacia las puntas
    const center = 0.11 * Math.sin(y * 2.8);
    const d = x - center;
    const along = 1 - Math.pow(Math.abs(y), 4);
    const groove = Math.exp(-(d * d) / 0.0055) * 0.21 * along * front;
    z -= groove;
    // Labios ligeramente elevados a cada lado de la hendidura
    z += Math.exp(-(d * d) / 0.03) * 0.035 * along * front;
    // Asimetría orgánica
    x += Math.sin(y * 3.1 + 0.6) * 0.018;

    pos.setXYZ(i, x, y, z);
  }

  sphere.deleteAttribute("normal");
  sphere.deleteAttribute("uv");
  const merged = mergeVertices(sphere, 1e-4);
  merged.computeVertexNormals();
  sphere.dispose();
  return merged;
}
