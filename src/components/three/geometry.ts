import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** A coffee bean: a flattened ellipsoid with the S-shaped crease cut into its face. */
export function beanGeometry(detail = 10) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 0.72;
    const y = p.getY(i);
    let z = p.getZ(i) * 0.6;
    if (z > 0) {
      z *= 0.55;
      const s = x - Math.sin(y * 2.7) * 0.085;
      z -= Math.exp(-(s * s) / 0.0055) * 0.17 * (1 - y * y * 0.45);
    }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

const v2 = (x: number, y: number) => new THREE.Vector2(x, y);

export const CUP_HEIGHT = 1.12;
export const coffeeRadius = (fill: number) => 0.45 + 0.325 * fill;
export const coffeeY = (fill: number) => 0.1 + 0.86 * fill;

export function cupGeometry() {
  const pts = [
    v2(0, 0), v2(0.4, 0), v2(0.46, 0.015), v2(0.47, 0.05), v2(0.53, 0.14), v2(0.65, 0.36),
    v2(0.76, 0.66), v2(0.825, 0.94), v2(0.85, 1.08), v2(0.852, 1.106), v2(0.84, 1.12), v2(0.822, 1.112),
    v2(0.806, 1.08), v2(0.775, 0.94), v2(0.715, 0.67), v2(0.625, 0.38), v2(0.5, 0.17), v2(0.42, 0.1), v2(0, 0.08),
  ];
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(90), 96);
  g.computeVertexNormals();
  return g;
}

export function handleGeometry() {
  const c = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.76, 0.86, 0), new THREE.Vector3(1.08, 0.94, 0), new THREE.Vector3(1.3, 0.72, 0),
    new THREE.Vector3(1.2, 0.42, 0), new THREE.Vector3(0.92, 0.3, 0), new THREE.Vector3(0.64, 0.34, 0),
  ]);
  const g = new THREE.TubeGeometry(c, 56, 0.068, 16, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 1.45);
  g.computeVertexNormals();
  return g;
}

export function saucerGeometry() {
  const pts = [
    v2(0, -0.06), v2(0.55, -0.06), v2(0.66, -0.045), v2(0.92, 0.03), v2(1.16, 0.12), v2(1.2, 0.145),
    v2(1.18, 0.165), v2(0.92, 0.075), v2(0.66, 0.015), v2(0.54, 0.02), v2(0, 0.02),
  ];
  return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(60), 96);
}

export const GLASS_HEIGHT = 2.7;
export const glassRadiusAt = (y: number) => 0.52 + (0.72 - 0.52) * THREE.MathUtils.clamp(y / GLASS_HEIGHT, 0, 1);

export function glassGeometry() {
  const pts = [
    v2(0, 0), v2(0.48, 0), v2(0.52, 0.03), v2(0.56, 0.2), v2(0.74, 2.68), v2(0.735, 2.71), v2(0.72, 2.7),
    v2(0.535, 0.26), v2(0.46, 0.17), v2(0, 0.16),
  ];
  return new THREE.LatheGeometry(pts, 72);
}

/** Interior volume of the glass, used for the liquid. Local y runs 0 to 1. */
export function glassLiquidGeometry() {
  const pts: THREE.Vector2[] = [v2(0, 0)];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(v2(THREE.MathUtils.lerp(0.5, 0.705, t), t));
  }
  pts.push(v2(0, 1));
  const g = new THREE.LatheGeometry(pts, 56);
  g.computeVertexNormals();
  return g;
}

/** A ribbon of caramel winding around the composition. */
export function ribbonGeometry(radius = 2.1, height = 3.4, turns = 1.6) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const a = t * Math.PI * 2 * turns;
    const r = radius * (0.82 + 0.22 * Math.sin(t * 7));
    pts.push(new THREE.Vector3(Math.cos(a) * r, (t - 0.5) * height + Math.sin(t * 9) * 0.16, Math.sin(a) * r));
  }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.07, 12, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  // Taper both ends so the ribbon looks poured, not cut.
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();
  const ring = 13;
  for (let i = 0; i < p.count; i += ring) {
    center.set(0, 0, 0);
    for (let j = 0; j < ring; j++) center.add(v.fromBufferAttribute(p, i + j));
    center.divideScalar(ring);
    const t = uv.getX(i);
    const w = Math.sin(Math.PI * t) ** 0.55 * (0.72 + 0.4 * Math.sin(t * 31));
    for (let j = 0; j < ring; j++) {
      v.fromBufferAttribute(p, i + j).sub(center).multiplyScalar(w).add(center);
      p.setXYZ(i + j, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}
