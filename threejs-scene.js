// Three.js 3D Background Scene (Bokeh & Minimalist Light Theme)
let scene, camera, renderer, hearts3D = [], particles3D = [];
let mouseX = 0, mouseY = 0;
let targetMouseX = 0, targetMouseY = 0;
let lastScrollY = window.scrollY;
let scrollSpeed = 0;

function initThreeJS() {
    const canvas = document.getElementById('webgl-canvas');
    if (!canvas) return;
    
    scene = new THREE.Scene();
    
    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 45;
    
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas, 
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Add background elements
    createHearts3D();
    createParticleSystem3D();
    
    // Studio lighting (bright ambient, soft gold/pink accents)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0xffccd5, 4, 120); // Soft rose
    pointLight1.position.set(25, 25, 20);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xeed2a7, 3, 120); // Champagne
    pointLight2.position.set(-25, -25, 20);
    scene.add(pointLight2);
    
    // Mouse movements for parallax
    document.addEventListener('mousemove', (e) => {
        targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    
    window.addEventListener('resize', onWindowResize);
    
    animate3D();
}

function createHearts3D() {
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0);
    heartShape.bezierCurveTo(0, -0.3, -0.6, -0.3, -0.6, 0);
    heartShape.bezierCurveTo(-0.6, 0.3, 0, 0.6, 0, 1);
    heartShape.bezierCurveTo(0, 0.6, 0.6, 0.3, 0.6, 0);
    heartShape.bezierCurveTo(0.6, -0.3, 0, -0.3, 0, 0);
    
    const extrudeSettings = {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 4
    };
    
    const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    geometry.center();
    
    // Background hearts (very subtle pastel pink and gold)
    for (let i = 0; i < 15; i++) {
        const material = new THREE.MeshStandardMaterial({ 
            color: Math.random() > 0.5 ? 0xffa3b1 : 0xeed2a7,
            roughness: 0.4,
            metalness: 0.05,
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide
        });
        
        const heart = new THREE.Mesh(geometry, material);
        heart.position.set(
            Math.random() * 80 - 45,
            Math.random() * 80 - 45,
            Math.random() * 40 - 25
        );
        heart.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        
        const scale = 0.3 + Math.random() * 0.4;
        heart.scale.set(scale, scale, scale);
        
        heart.userData = {
            velocity: {
                x: (Math.random() - 0.5) * 0.015,
                y: (Math.random() - 0.5) * 0.015,
                z: (Math.random() - 0.5) * 0.015
            },
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.005,
                y: (Math.random() - 0.5) * 0.005,
                z: (Math.random() - 0.5) * 0.005
            }
        };
        
        scene.add(heart);
        hearts3D.push(heart);
    }
}

// Generate circular bokeh light texture programmatically
function createBokehTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.15)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    
    return new THREE.CanvasTexture(canvas);
}

function createParticleSystem3D() {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 200; // Muted count for clean minimalist look
    const posArray = new Float32Array(particlesCount * 3);
    const colorArray = new Float32Array(particlesCount * 3);
    
    // Pastel color components
    const colorPink = new THREE.Color(0xffccd5);
    const colorChampagne = new THREE.Color(0xfcf0d8);
    const colorSky = new THREE.Color(0xdbeafe);
    
    for (let i = 0; i < particlesCount; i++) {
        posArray[i * 3] = (Math.random() - 0.5) * 140;
        posArray[i * 3 + 1] = (Math.random() - 0.5) * 140;
        posArray[i * 3 + 2] = (Math.random() - 0.5) * 60;
        
        const rand = Math.random();
        let mixedColor;
        if (rand < 0.33) {
            mixedColor = colorPink.clone().lerp(colorChampagne, Math.random());
        } else if (rand < 0.66) {
            mixedColor = colorChampagne.clone().lerp(colorSky, Math.random());
        } else {
            mixedColor = colorSky.clone().lerp(colorPink, Math.random());
        }
        
        colorArray[i * 3] = mixedColor.r;
        colorArray[i * 3 + 1] = mixedColor.g;
        colorArray[i * 3 + 2] = mixedColor.b;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
    
    const texture = createBokehTexture();
    
    const particlesMaterial = new THREE.PointsMaterial({
        size: 3.5, // Larger size for bokeh look
        map: texture,
        vertexColors: true,
        transparent: true,
        opacity: 0.45,
        blending: THREE.NormalBlending,
        depthWrite: false
    });
    
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);
    particles3D.push(particlesMesh);
}

function animate3D() {
    requestAnimationFrame(animate3D);
    
    const time = Date.now() * 0.001;
    
    // Slow drift scroll updates
    const currentScrollY = window.scrollY;
    scrollSpeed = Math.abs(currentScrollY - lastScrollY) * 0.02;
    lastScrollY = currentScrollY;
    scrollSpeed *= 0.95;
    
    // Animate background hearts
    hearts3D.forEach((heart, index) => {
        heart.position.x += heart.userData.velocity.x;
        heart.position.y += heart.userData.velocity.y;
        heart.position.z += heart.userData.velocity.z;
        
        heart.rotation.x += heart.userData.rotationSpeed.x;
        heart.rotation.y += heart.userData.rotationSpeed.y;
        heart.rotation.z += heart.userData.rotationSpeed.z;
        
        if (Math.abs(heart.position.x) > 50) heart.userData.velocity.x *= -1;
        if (Math.abs(heart.position.y) > 50) heart.userData.velocity.y *= -1;
        if (Math.abs(heart.position.z) > 25) heart.userData.velocity.z *= -1;
        
        const pulse = 1 + Math.sin(time * 1.0 + index) * 0.05;
        heart.scale.set(pulse * 0.5, pulse * 0.5, pulse * 0.5);
    });
    
    // Drift bokeh light bubbles
    particles3D.forEach(particles => {
        particles.rotation.y += 0.0003 + scrollSpeed * 0.001;
        particles.rotation.x += 0.0001 + scrollSpeed * 0.0005;
    });
    
    // Interpolate mouse parallax coordinates
    mouseX += (targetMouseX - mouseX) * 0.06;
    mouseY += (targetMouseY - mouseY) * 0.06;
    
    camera.position.x += (mouseX * 6 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 6 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);
    
    renderer.render(scene, camera);
}

function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
