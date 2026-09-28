import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector('#hero-canvas');
const stage = document.querySelector('.hero-stage');

if (canvas && !reducedMotion) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.1, 7.3);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene.add(new THREE.AmbientLight(0x7ebf9b, 2.2));
  const key = new THREE.DirectionalLight(0xbfffd8, 4.5); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight(0x44ff95, 22, 18); rim.position.set(-3, 1, 3); scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);

  const phone = new THREE.Group();
  root.add(phone);

  const bodyGeo = new THREE.BoxGeometry(2.26, 4.62, 0.34, 6, 6, 3);
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x102a1e, metalness: .65, roughness: .28, clearcoat: .8, clearcoatRoughness: .2 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  phone.add(body);

  const screenGeo = new THREE.PlaneGeometry(1.95, 4.08);
  const screenMat = new THREE.MeshPhysicalMaterial({ color: 0x07120e, metalness: .2, roughness: .2, emissive: 0x0a2a1a, emissiveIntensity: .75 });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.z = .19;
  phone.add(screen);

  const cameraPill = new THREE.Mesh(new THREE.BoxGeometry(.22, .07, .03, 4,4,2), new THREE.MeshStandardMaterial({color:0x0b1712, roughness:.25, metalness:.7}));
  cameraPill.position.set(0, 1.88, .22); phone.add(cameraPill);

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshBasicMaterial({ color:0x59f29c, transparent:true, opacity:.13 }));
  glow.position.set(0, .5, .205); phone.add(glow);

  const grid = new THREE.GridHelper(6, 30, 0x234a37, 0x10261c);
  grid.rotation.x = Math.PI/2;
  grid.position.z = -2.2;
  grid.material.transparent = true;
  grid.material.opacity = .18;
  scene.add(grid);

  const ringMat = new THREE.MeshBasicMaterial({ color:0x55ee97, transparent:true, opacity:.28, side:THREE.DoubleSide });
  for (const [r, z, rot] of [[2.4,-.2,.12],[2.9,-.8,-.18]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .008, 10, 160), ringMat.clone());
    ring.rotation.x = Math.PI/2 + rot;
    ring.position.z = z;
    scene.add(ring);
  }

  const particleGeo = new THREE.BufferGeometry();
  const particleCount = 1200;
  const positions = new Float32Array(particleCount * 3);
  for (let i=0;i<particleCount;i++) {
    const i3=i*3;
    positions[i3]=(Math.random()-.5)*10;
    positions[i3+1]=(Math.random()-.5)*7;
    positions[i3+2]=(Math.random()-.5)*5;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({ color:0x8bf3b5, size:.018, transparent:true, opacity:.45 }));
  scene.add(particles);

  const state = { x:0, y:0, scroll:0 };
  window.addEventListener('pointermove', (e) => {
    state.x = (e.clientX / window.innerWidth - .5);
    state.y = (e.clientY / window.innerHeight - .5);
  }, { passive:true });
  window.addEventListener('scroll', () => { state.scroll = window.scrollY; }, { passive:true });

  function resize(){
    const rect = stage.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function animate(){
    const t=clock.getElapsedTime();
    phone.rotation.y += ((state.x * .28) - phone.rotation.y) * .04;
    phone.rotation.x += ((-state.y * .18) - phone.rotation.x) * .04;
    phone.position.y = Math.sin(t*.8)*.08;
    root.rotation.z = Math.sin(t*.35)*.025;
    grid.position.y = Math.sin(t*.25)*.05;
    particles.rotation.y = t*.018;
    particles.rotation.x = t*.006;
    renderer.render(scene,camera);
    requestAnimationFrame(animate);
  }
  animate();
}

if (!reducedMotion && window.gsap) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.to('.card-api', { y:-16, duration:2.4, repeat:-1, yoyo:true, ease:'sine.inOut' });
  gsap.to('.card-fix', { y:12, duration:2.8, repeat:-1, yoyo:true, ease:'sine.inOut', delay:.4 });
  gsap.to('.card-build', { y:-12, duration:2.6, repeat:-1, yoyo:true, ease:'sine.inOut', delay:.2 });
  gsap.to('.dot-1', { rotate:360, transformOrigin:'120px 120px', duration:12, repeat:-1, ease:'none' });

  gsap.utils.toArray('.reveal').forEach((el, i) => {
    gsap.to(el, { opacity:1, y:0, duration:.8, ease:'power3.out', delay:(i%4)*.05, scrollTrigger:{trigger:el, start:'top 88%', once:true} });
  });

  gsap.to('.hero-copy', { y:-70, ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true} });
  gsap.to('.hero-stage', { y:90, ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true} });
}

const glow = document.querySelector('.cursor-glow');
if (glow && !reducedMotion) {
  window.addEventListener('pointermove', (e)=>{
    glow.style.left = e.clientX+'px';
    glow.style.top = e.clientY+'px';
  }, { passive:true });
}

document.querySelector('#year').textContent = new Date().getFullYear();
