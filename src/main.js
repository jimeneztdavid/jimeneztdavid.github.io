import Alpine from 'alpinejs';
import './styles.css';

window.Alpine = Alpine;

Alpine.data('portfolioNav', () => ({
  open: false,
  close() {
    this.open = false;
  },
}));

Alpine.data('parallax', () => ({
  y: 0,
  init() {
    const update = () => {
      this.y = window.scrollY * 0.08;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  },
}));

Alpine.start();

async function initTimelineNetwork() {
  const canvas = document.getElementById('timeline-network');

  if (!canvas || window.innerWidth < 1024 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const THREE = await import('three');

  const section = canvas.closest('section');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const group = new THREE.Group();
  const signalGroup = new THREE.Group();
  const nodes = [
    [-3.2, 1.8, 0], [-1.8, 0.9, -0.4], [-0.2, 1.5, 0.2], [1.6, 0.5, -0.2], [3.1, 1.4, 0.1],
    [-2.7, -0.6, 0.3], [-1.1, -1.4, -0.2], [0.6, -0.4, 0.4], [2.2, -1.2, -0.3], [3.4, -0.3, 0.2],
    [-3.5, -2.2, -0.1], [-1.7, -2.8, 0.3], [0.1, -2.1, -0.4], [1.8, -2.7, 0.2], [3.2, -2, -0.2],
  ];
  const connections = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [7, 8], [8, 9], [5, 10], [10, 11], [11, 12], [12, 13], [13, 14], [2, 7], [7, 12], [4, 9]];

  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nodes.flat(), 3));
  const pointPositions = pointGeometry.attributes.position;

  const points = new THREE.Points(
    pointGeometry,
    new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.08, transparent: true, opacity: 0.85 })
  );

  const linePositions = [];
  connections.forEach(([from, to]) => {
    linePositions.push(...nodes[from], ...nodes[to]);
  });

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

  const lines = new THREE.LineSegments(
    lineGeometry,
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18 })
  );

  const signals = connections.slice(0, 8).map(([from, to], index) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.75 })
    );

    mesh.userData = { from, to, offset: index / 8 };
    signalGroup.add(mesh);

    return mesh;
  });

  group.add(lines, points, signalGroup);
  scene.add(group);
  camera.position.z = 7;

  function resize() {
    const rect = section.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }

  function animate() {
    const rect = section.getBoundingClientRect();
    const progress = Math.min(Math.max((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0), 1);

    const now = performance.now();

    group.rotation.y = -0.28 + progress * 0.56 + Math.sin(now * 0.00035) * 0.05;
    group.rotation.x = 0.12 * Math.sin(now * 0.00055);
    group.position.y = Math.sin(now * 0.0007) * 0.08;
    points.material.size = 0.085 + Math.sin(now * 0.003) * 0.018;
    lines.material.opacity = 0.16 + Math.sin(now * 0.0014) * 0.04;

    nodes.forEach(([x, y, z], index) => {
      const float = Math.sin(now * 0.0012 + index * 0.9) * 0.045;
      pointPositions.setXYZ(index, x, y + float, z);
    });

    pointPositions.needsUpdate = true;

    signals.forEach((signal) => {
      const { from, to, offset } = signal.userData;
      const start = new THREE.Vector3(...nodes[from]);
      const end = new THREE.Vector3(...nodes[to]);
      const t = (now * 0.00022 + offset) % 1;

      signal.position.lerpVectors(start, end, t);
      signal.position.y += Math.sin(now * 0.0012 + offset * 10) * 0.045;
      signal.material.opacity = 0.25 + Math.sin(t * Math.PI) * 0.55;
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  resize();
  animate();
  window.addEventListener('resize', resize, { passive: true });
}

initTimelineNetwork();
