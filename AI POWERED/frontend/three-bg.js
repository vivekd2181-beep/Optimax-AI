// Optimax AI — Three.js Particle Network Background
(function() {
    const canvas = document.getElementById('three-canvas');
    if (!canvas) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.position.z = 30;

    // Particles
    const COUNT = 600;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 60;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 60;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
        const c = new THREE.Color().setHSL(0.52 + Math.random() * 0.15, 0.8, 0.5 + Math.random() * 0.3);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.7, sizeAttenuation: true });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    // Connection lines
    const lineGeo = new THREE.BufferGeometry();
    const linePositions = new Float32Array(COUNT * COUNT * 0.01 * 6);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.06 });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    // Orbiting rings
    for (let r = 0; r < 3; r++) {
        const ringGeo = new THREE.RingGeometry(8 + r * 5, 8.05 + r * 5, 64);
        const ringMat = new THREE.MeshBasicMaterial({ color: r === 0 ? 0x00f0ff : r === 1 ? 0xa855f7 : 0x3b82f6, transparent: true, opacity: 0.06, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI * 0.3 * r;
        ring.rotation.y = Math.PI * 0.2 * r;
        scene.add(ring);
    }

    let mouse = { x: 0, y: 0 };
    document.addEventListener('mousemove', (e) => {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function updateLines() {
        const p = geo.attributes.position.array;
        let idx = 0;
        const maxDist = 8;
        for (let i = 0; i < COUNT && idx < linePositions.length - 6; i++) {
            for (let j = i + 1; j < COUNT && idx < linePositions.length - 6; j++) {
                const dx = p[i*3] - p[j*3], dy = p[i*3+1] - p[j*3+1], dz = p[i*3+2] - p[j*3+2];
                const d = dx*dx + dy*dy + dz*dz;
                if (d < maxDist * maxDist) {
                    linePositions[idx++] = p[i*3]; linePositions[idx++] = p[i*3+1]; linePositions[idx++] = p[i*3+2];
                    linePositions[idx++] = p[j*3]; linePositions[idx++] = p[j*3+1]; linePositions[idx++] = p[j*3+2];
                }
            }
        }
        for (let i = idx; i < linePositions.length; i++) linePositions[i] = 0;
        lineGeo.attributes.position.needsUpdate = true;
        lineGeo.setDrawRange(0, idx / 3);
    }

    let time = 0;
    function animate() {
        requestAnimationFrame(animate);
        time += 0.002;
        particles.rotation.y = time * 0.3;
        particles.rotation.x = Math.sin(time) * 0.1;
        camera.position.x += (mouse.x * 3 - camera.position.x) * 0.02;
        camera.position.y += (-mouse.y * 3 - camera.position.y) * 0.02;
        camera.lookAt(scene.position);
        if (Math.floor(time * 100) % 10 === 0) updateLines();
        renderer.render(scene, camera);
    }
    updateLines();
    animate();
})();
