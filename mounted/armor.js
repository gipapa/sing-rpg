import * as T from '../vendor/three/three.module.min.js'

export const V = (...a) => new T.Vector3(...a),
  up = V(0, 1, 0),
  pi = Math.PI,
  sides = [-1, 1]
export const ink = 0x151528,
  voids = 0x070819,
  alloy = 0x77688b,
  white = 0xe6f4ff,
  silver = 0xb4c8dc,
  navy = 0x392755,
  blue = 0x714c90,
  red = 0xab508e,
  wine = 0x572451,
  brass = 0xde7120,
  gold = 0xf5bb58,
  dusk = 0x574369,
  eye = 0xffdf52,
  plasma = 0xe693ff

export const light = {
  key: { value: V(-0.48, 0.74, 0.58).normalize() },
  heat: { value: 0 },
  charge: { value: 0 },
  exposure: { value: 1 },
}
const paint = new T.ShaderMaterial({
  uniforms: light,
  vertexShader: `
 attribute vec4 pigment;
 varying vec4 dye; varying vec3 N; varying vec3 E;
 void main(){
   dye=pigment;
   vec4 v=modelViewMatrix*vec4(position,1.);
   E=-v.xyz; N=normalMatrix*normal;
   gl_Position=projectionMatrix*v;
 }`,
  fragmentShader: `
 uniform vec3 key; uniform float heat,charge,exposure;
 varying vec4 dye; varying vec3 N; varying vec3 E;
 void main(){
  vec3 n=normalize(N),e=normalize(E);
  float d=dot(n,key), v=abs(dot(n,e)), h=dot(n,normalize(e+key));
  float l=.304+.225*smoothstep(-.31,-.26,d)+.32*smoothstep(.17,.21,d)+.21*smoothstep(.67,.70,d);
  vec3 c=dye.rgb;
  vec3 shadow=vec3(.012,.008,.053)*(1.-l);
  vec3 col=c*l*mix(vec3(.75,.79,1.13),vec3(1.039,.986,.934),smoothstep(-.4,.6,d))+shadow;
  vec3 sun=mix(vec3(.62,.82,1.),vec3(1.,.51,.19),heat);
  float lit=step(.19,d);
  float metal=step(.32,c.b)+.36;
  col+=sun*(.13*smoothstep(.855,.87,h)+.42*smoothstep(.963,.967,h)+.22*pow(max(h,0.),42.))*metal;
  col+=sun*(.22+.58*lit)*(1.-smoothstep(.115,.33,v))*(.48+heat*.45);
  col+=vec3(.64,.31,1.)*charge*(.07+.56*max(-n.y,0.)*max(.1,n.z));
  col+=vec3(1.,.34,.05)*heat*(.05+.45*pow(1.-v,2.));
  col=mix(col,c*(1.27+.3*charge),dye.w);
  gl_FragColor=vec4(col*exposure+(.017*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))),1.);
 }`,
})
const edge = new T.ShaderMaterial({
  side: T.BackSide,
  vertexShader: `void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 p.xyz+=normalize(normalMatrix*normal)*clamp(-p.z*.0012,.004,.024);
 gl_Position=projectionMatrix*p;}`,
  fragmentShader: 'void main(){gl_FragColor=vec4(.019,.016,.065,1.);}',
})
export function joint(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
// Bake all rigid plates on one moving bone into two draws (ink and paint).
export function bake(o) {
  const pos = [],
    norm = [],
    colors = []
  for (const m of [...o.children]) {
    if (m.isMesh && m.material !== paint) continue
    if (!m.isMesh) {
      bake(m)
      continue
    }
    m.updateMatrix()
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
    g.applyMatrix4(m.matrix)
    const a = g.attributes,
      color = m.userData.tint
    pos.push(...a.position.array)
    norm.push(...a.normal.array)
    const rgba = [
      ((color >> 16) & 255) / 255,
      ((color >> 8) & 255) / 255,
      (color & 255) / 255,
      color === plasma || color === eye ? 1 : 0,
    ]
    for (let i = 0; i < a.position.count; i++) colors.push(...rgba)
    o.remove(m)
    g.dispose()
    m.geometry.dispose()
  }
  if (!pos.length) return
  const geo = new T.BufferGeometry()
  for (const [k, data, size] of [
    ['position', pos, 3],
    ['normal', norm, 3],
    ['pigment', colors, 4],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(data, size))
  o.add(new T.Mesh(geo, paint), new T.Mesh(geo, edge))
}
function mesh(p, geo, c, x, y, z) {
  const m = new T.Mesh(geo, paint)
  m.position.set(x, y, z)
  m.userData.tint = c
  p.add(m)
  return m
}
export const box = (p, c, x, y, z, w, h, d) => mesh(p, new T.BoxGeometry(w, h, d), c, x, y, z)
export function oval(p, c, x, y, z, w, h, d, n = 16) {
  const m = mesh(p, new T.SphereGeometry(1, n, Math.max(6, n / 2)), c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function tube(p, c, x, y, z, low, high, h, n = 16, depth = 1) {
  const m = mesh(p, new T.CylinderGeometry(high, low, h, n), c, x, y, z)
  m.scale.z = depth
  return m
}
export function rod(p, c, a, b, r, R = r, n = 10) {
  const A = V(...a),
    B = V(...b),
    m = tube(p, c, ...A.clone().lerp(B, 0.5).toArray(), r, R, A.distanceTo(B), n)
  m.quaternion.setFromUnitVectors(up, B.sub(A).normalize())
  return m
}
// Convex or concave cut plates in local XY, with a raised beveled face.
export function plate(p, c, x, y, z, pts, depth = 0.1, bevel = 0.018) {
  const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)))
  const m = mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: !!bevel,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 1,
    }),
    c,
    x,
    y,
    z,
  )
  m.geometry.translate(0, 0, -depth / 2)
  return m
}
export function pin(p, x, y, z, s, r, c = gold) {
  for (const [a, b, t] of [
    [1, ink, 0],
    [0.84, alloy, 0.1],
    [0.62, voids, 0.16],
    [0.43, c, 0.22],
    [0.21, brass, 0.25],
  ])
    tube(p, b, x + s * t * r, y, z, r * a, r * a, 0.14 * r, 10).rotation.z = pi / 2
}
export function link(o, a, b, len) {
  o.position.copy(a)
  const axis = b.clone().sub(a)
  o.scale.y = axis.length() / len
  o.quaternion.setFromUnitVectors(up, axis.normalize())
}
export function bend(a, b, pole, l, r) {
  const v = b.clone().sub(a),
    d = Math.max(0.001, v.length())
  v.normalize()
  const q = Math.min(l, Math.max(-l, (d * d + l * l - r * r) / (2 * d)))
  const normal = pole.clone().addScaledVector(v, -pole.dot(v)).normalize()
  return a
    .clone()
    .addScaledVector(v, q)
    .addScaledVector(normal, Math.sqrt(Math.max(0, l * l - q * q)))
}
