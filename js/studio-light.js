/* Studio lighting for the mic model viewers (Tom, 2026-11-16: white mics washed out, black mics invisible).
   A generated light-box environment gives every surface something to reflect (dark metal and grilles read by their
   reflections), so the direct lights can stay soft and white bodies keep their shading. A rim light from behind and
   to the side outlines dark mics against the dark background.
     studioLight(renderer, scene)   -- call once per renderer/scene; removes nothing, adds lights + environment. */
function studioLight(R, S) {
  R.outputEncoding = THREE.sRGBEncoding;
  R.physicallyCorrectLights = true;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 0.7;
  // light box: a dim room with three bright softboxes (top, left, right-front), turned into a reflection map
  const room = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const walls = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x3a3a38, side: THREE.BackSide }));
  walls.scale.set(10, 6, 10); room.add(walls);
  const panel = (w, h, d, x, y, z, k) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) }));
    m.scale.set(w, h, d); m.position.set(x, y, z); room.add(m); };
  panel(4, 0.1, 3, 0, 2.9, 0, 3);        // overhead softbox
  panel(0.1, 3, 3, -4.9, 0.5, 1, 4);     // left strip
  panel(3, 3, 0.1, 2.5, 0.5, 4.9, 3);    // front-right softbox
  panel(0.1, 2, 4, 4.9, 0.3, -2, 1.5);   // weak back-right strip (edge highlight on dark bodies)
  const pm = new THREE.PMREMGenerator(R);
  S.environment = pm.fromScene(room, 0.04).texture;
  pm.dispose(); box.dispose();
  // soft direct light for shape; a cool rim from behind-left
  S.add(new THREE.HemisphereLight(0xffffff, 0x202020, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(2, 3, 4); S.add(key);
  const rim = new THREE.DirectionalLight(0xdfe8ff, 2.2); rim.position.set(-3, 2, -4); S.add(rim);
  return S;
}
/* After loading a model: keep the environment to reflections (full strength it lit white mics flat) and let
   glossier parts catch the softboxes. */
function studioTune(obj, env = 0.8) {
  obj.traverse((x) => { if (!x.isMesh) return; [].concat(x.material).forEach((m) => { if (!("envMapIntensity" in m)) return;
    m.envMapIntensity = env;
    // Meshy N1 textures come fully matte (roughness 1, metalness 0, no maps), which can reflect nothing: give them a satin finish
    if (m.map && !m.roughnessMap && m.roughness >= 0.99) { m.roughness = 0.55; m.metalness = 0.15; }
    m.needsUpdate = true; }); });
  return obj;
}
if (typeof module !== "undefined") module.exports = { studioLight, studioTune };
