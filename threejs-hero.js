// Premium 3D Hero with Floating Frosted Glass Hearts (Light Theme)
let heroScene, heroCamera, heroRenderer;
let hero3DHearts = [];
let heroAnimationId;
let heroPointLight1, heroPointLight2, heroPointLight3;

function initHero3D() {
    const container = document.getElementById('hero-3d-container');
    if (!container) return;
    
    // Scene setup
    heroScene = new THREE.Scene();
    
    // Camera
    heroCamera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    heroCamera.position.set(0, 0, 32);
    
    // Renderer
    heroRenderer = new THREE.WebGLRenderer({ 
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
    });
    heroRenderer.setSize(window.innerWidth, window.innerHeight);
    heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Physically correct lighting settings
    heroRenderer.physicallyCorrectLights = true;
    heroRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    heroRenderer.toneMappingExposure = 1.0;
    
    container.appendChild(heroRenderer.domElement);
    
    // High ambient light for bright minimal studio environment
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    heroScene.add(ambientLight);
    
    // Warm key lighting and soft champagne fills
    heroPointLight1 = new THREE.PointLight(0xfff5ea, 10, 60); // Warm studio white
    heroPointLight1.position.set(15, 15, 12);
    heroScene.add(heroPointLight1);
    
    heroPointLight2 = new THREE.PointLight(0xffccd5, 8, 60); // Soft rose gold
    heroPointLight2.position.set(-15, -15, 12);
    heroScene.add(heroPointLight2);

    heroPointLight3 = new THREE.PointLight(0xd4af37, 6, 50); // Muted gold
    heroPointLight3.position.set(0, 15, -5);
    heroScene.add(heroPointLight3);
    
    // Create 3D hearts
    createHero3DHearts();
    
    // Animation
    animateHero3D();
    
    // Resize handler
    window.addEventListener('resize', onHeroResize);
}

function createHero3DHearts() {
    const heartShape = new THREE.Shape();
    const x = 0, y = 0;
    heartShape.moveTo(x + 0.5, y + 0.5);
    heartShape.bezierCurveTo(x + 0.5, y + 0.5, x + 0.4, y, x, y);
    heartShape.bezierCurveTo(x - 0.6, y, x - 0.6, y + 0.7, x - 0.6, y + 0.7);
    heartShape.bezierCurveTo(x - 0.6, y + 1.1, x - 0.3, y + 1.54, x + 0.5, y + 1.9);
    heartShape.bezierCurveTo(x + 1.2, y + 1.54, x + 1.6, y + 1.1, x + 1.6, y + 0.7);
    heartShape.bezierCurveTo(x + 1.6, y + 0.7, x + 1.6, y, x + 1, y);
    heartShape.bezierCurveTo(x + 0.7, y, x + 0.5, y + 0.5, x + 0.5, y + 0.5);
    
    const extrudeSettings = {
        depth: 0.8,
        bevelEnabled: true,
        bevelThickness: 0.25,
        bevelSize: 0.15,
        bevelSegments: 6
    };
    
    const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    geometry.center(); // Center geometry for proper pivot point rotations
    
    // Pastel color palettes: rose-gold, champagne, and pale sky blue
    const positions = [
        { x: -14, y: 8, z: -5, scale: 2.2, color: 0xffa3b1 }, // Pastel Rose
        { x: 14, y: -7, z: -10, scale: 1.8, color: 0xeed2a7 }, // Champagne
        { x: -9, y: -10, z: -3, scale: 2.0, color: 0xbfe3f0 }, // Pale sky blue
        { x: 10, y: 12, z: -8, scale: 1.6, color: 0xffa3b1 },
        { x: 0, y: -12, z: -15, scale: 2.5, color: 0xffccd5 },
        { x: -16, y: -4, z: -6, scale: 1.5, color: 0xeed2a7 },
        { x: 16, y: 7, z: -12, scale: 2.0, color: 0xbfe3f0 }
    ];
    
    positions.forEach((pos) => {
        // High-end frosted glass material
        const material = new THREE.MeshPhysicalMaterial({
            color: pos.color,
            roughness: 0.22,
            metalness: 0.05,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            transmission: 0.9, // Very clear frosted glass
            ior: 1.52, // Refractive index of lead glass
            thickness: 2.0,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
        });
        
        const heart = new THREE.Mesh(geometry, material);
        heart.position.set(pos.x, pos.y, pos.z);
        heart.scale.set(pos.scale, pos.scale, pos.scale);
        heart.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        
        heart.userData = {
            originalY: pos.y,
            floatSpeed: 0.7 + Math.random() * 0.5,
            floatOffset: Math.random() * Math.PI * 2,
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.007,
                y: (Math.random() - 0.5) * 0.007,
                z: (Math.random() - 0.5) * 0.003
            }
        };
        
        heroScene.add(heart);
        hero3DHearts.push(heart);
    });
}

function animateHero3D() {
    heroAnimationId = requestAnimationFrame(animateHero3D);
    
    const time = Date.now() * 0.001;
    const scrollPercent = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight || 1);
    
    // Slow drift lighting positions
    if (heroPointLight1) {
        heroPointLight1.position.x = 16 * Math.sin(time * 0.5);
        heroPointLight1.position.y = 12 * Math.cos(time * 0.3);
    }
    if (heroPointLight2) {
        heroPointLight2.position.x = -16 * Math.cos(time * 0.4);
        heroPointLight2.position.y = -12 * Math.sin(time * 0.6);
    }
    
    // Animate each heart
    hero3DHearts.forEach((heart, index) => {
        // Float animation
        heart.position.y = heart.userData.originalY + 
            Math.sin(time * heart.userData.floatSpeed + heart.userData.floatOffset) * 2;
        
        // Rotation
        heart.rotation.x += heart.userData.rotationSpeed.x;
        heart.rotation.y += heart.userData.rotationSpeed.y;
        heart.rotation.z += heart.userData.rotationSpeed.z;
        
        // Pulse effect
        const pulse = 1 + Math.sin(time * 2.2 + index) * 0.04;
        heart.scale.set(heart.scale.x * 0.98 + heart.scale.x * 0.02 * pulse, 
                        heart.scale.y * 0.98 + heart.scale.y * 0.02 * pulse, 
                        heart.scale.z * 0.98 + heart.scale.z * 0.02 * pulse);
    });
    
    // Camera scroll tracking
    heroCamera.position.z = 32 - (scrollPercent * 18);
    heroCamera.position.y = -(scrollPercent * 12);
    heroCamera.lookAt(0, -(scrollPercent * 10), 0);
    
    heroRenderer.render(heroScene, heroCamera);
}

function onHeroResize() {
    if (!heroCamera || !heroRenderer) return;
    heroCamera.aspect = window.innerWidth / window.innerHeight;
    heroCamera.updateProjectionMatrix();
    heroRenderer.setSize(window.innerWidth, window.innerHeight);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initHero3D, 500);
    });
} else {
    setTimeout(initHero3D, 500);
}
