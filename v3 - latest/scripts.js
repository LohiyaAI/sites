/**
 * LIT - Lohiya Intelligent Technologies
 * Ultra-Premium Redesign Script - Optimized & Fixed
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Smooth Scroll (Lenis)
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = initSmoothScroll();
    } else {
        console.warn('Lenis is not defined. Smooth scroll will be disabled.');
    }

    // 2. Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 3. 3D Neural Web Background
    if (typeof THREE !== 'undefined') {
        initNeuralWebBackground();
    }

    // 4. GSAP & SplitType Animations
    initGSAPAnimations(lenis);

    // 5. Custom Cursor Interaction
    initCustomCursor();

    // 6. Magnetic Buttons
    initMagneticButtons();

    // 7. Mobile Menu Toggle
    initMobileMenu();
});

/**
 * Mobile Menu Toggle
 */
function initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav-links');

    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        nav.classList.toggle('active');
        document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu when clicking a link
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            nav.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

/**
 * Lenis Smooth Scroll
 */
function initSmoothScroll() {
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Connect Lenis to ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return lenis;
}

/**
 * Three.js Neural Web Background
 */
function initNeuralWebBackground() {
    const canvas = document.querySelector('#bg-canvas');
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 4;

    const particlesCount = 80; // Optimized count
    const particlesGeometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(particlesCount * 3);
    const velocities = [];

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 12;
        if (i % 3 === 0) velocities.push({
            x: (Math.random() - 0.5) * 0.005,
            y: (Math.random() - 0.5) * 0.005,
            z: (Math.random() - 0.5) * 0.005
        });
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({ size: 0.03, color: '#2182BF', transparent: true, opacity: 0.8 });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    const linesMaterial = new THREE.LineBasicMaterial({ color: '#2182BF', transparent: true, opacity: 0.1 });
    let linesMesh;

    function updateLines() {
        if (linesMesh) {
            scene.remove(linesMesh);
            linesMesh.geometry.dispose(); // CRITICAL: Prevent memory leak
        }

        const linePositions = [];
        const positions = particlesGeometry.attributes.position.array;

        for (let i = 0; i < particlesCount; i++) {
            for (let j = i + 1; j < particlesCount; j++) {
                const dx = positions[i * 3] - positions[j * 3];
                const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
                const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

                if (dist < 3) {
                    linePositions.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
                    linePositions.push(positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]);
                }
            }
        }

        const lineGeometry = new THREE.BufferGeometry();
        lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
        linesMesh = new THREE.LineSegments(lineGeometry, linesMaterial);
        scene.add(linesMesh);
    }

    let mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const animate = () => {
        const positions = particlesGeometry.attributes.position.array;
        for (let i = 0; i < particlesCount; i++) {
            positions[i * 3] += velocities[i].x;
            positions[i * 3 + 1] += velocities[i].y;
            positions[i * 3 + 2] += velocities[i].z;

            if (Math.abs(positions[i * 3]) > 6) velocities[i].x *= -1;
            if (Math.abs(positions[i * 3 + 1]) > 6) velocities[i].y *= -1;
            if (Math.abs(positions[i * 3 + 2]) > 6) velocities[i].z *= -1;
        }
        particlesGeometry.attributes.position.needsUpdate = true;
        updateLines();

        scene.rotation.y += (mouseX * 0.1 - scene.rotation.y) * 0.05;
        scene.rotation.x += (mouseY * 0.1 - scene.rotation.x) * 0.05;

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };
    animate();
}

/**
 * GSAP & SplitType Animations
 */
function initGSAPAnimations(lenis) {
    if (typeof gsap === 'undefined') {
        console.error('GSAP is not defined. Animations cannot start.');
        return;
    }
    gsap.registerPlugin(ScrollTrigger);

    // Split Type Text Reveal
    const splitElements = document.querySelectorAll('.split-text');
    splitElements.forEach(el => {
        if (typeof SplitType === 'undefined') {
            gsap.set(el, { autoAlpha: 1 });
            return;
        }

        // For headers with nested spans (like gradients), we use words/lines to prevent breaking the span
        const hasNested = el.querySelector('span');
        const split = new SplitType(el, {
            types: hasNested ? 'words,lines' : 'chars,words,lines',
            tagName: 'span'
        });

        gsap.set(el, { autoAlpha: 1 });

        const targets = hasNested ? split.words : split.chars;

        gsap.from(targets, {
            opacity: 0,
            y: '100%',
            rotateX: -45,
            stagger: 0.02,
            duration: 1,
            ease: 'power4.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                toggleActions: 'play none none none'
            }
        });
    });

    // Fade up for normal elements
    gsap.utils.toArray('.fade-up').forEach(el => {
        gsap.from(el, {
            opacity: 0, y: 40, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%' }
        });
    });

    // MatchMedia for Responsive Animations
    let mm = gsap.matchMedia();

    mm.add("(min-width: 1025px)", () => {
        // Horizontal Scroll Process
        const track = document.querySelector('.horizontal-scroll-track');
        if (track) {
            gsap.to(track, {
                x: () => -(track.scrollWidth - window.innerWidth),
                ease: 'none',
                scrollTrigger: {
                    trigger: '.horizontal-scroll-section',
                    start: 'top top',
                    end: () => `+=${track.scrollWidth - window.innerWidth}`,
                    scrub: 1,
                    pin: true,
                    invalidateOnRefresh: true,
                }
            });
        }
    });

    // Stats Counter
    const stats = document.querySelectorAll('.stat-num');
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-val'));
        gsap.to(stat, {
            innerText: target, duration: 2, snap: { innerText: 1 },
            scrollTrigger: { trigger: stat, start: 'top 90%' }
        });
    });

    // Parallax Cards
    document.querySelectorAll('[data-parallax]').forEach(card => {
        const speed = parseFloat(card.getAttribute('data-parallax'));
        gsap.to(card, {
            y: -150 * speed, ease: 'none',
            scrollTrigger: { trigger: card, scrub: true }
        });
    });
}

/**
 * Custom Cursor Logic
 */
function initCustomCursor() {
    const cursor = document.querySelector('.custom-cursor');
    const follower = document.querySelector('.cursor-follower');
    if (!cursor || !follower) return;

    // Clear CSS transitions for GSAP control
    cursor.style.transition = 'none';
    follower.style.transition = 'none';

    window.addEventListener('mousemove', (e) => {
        gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1 });
        gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.3, ease: 'power2.out' });
    });

    document.querySelectorAll('a, button, .solution-card').forEach(el => {
        el.addEventListener('mouseenter', () => {
            gsap.to(follower, { scale: 1.5, border: '1px solid #2182BF', backgroundColor: 'rgba(33, 130, 191, 0.1)', duration: 0.3 });
            gsap.to(cursor, { scale: 0, duration: 0.2 });
        });
        el.addEventListener('mouseleave', () => {
            gsap.to(follower, { scale: 1, border: '1px solid rgba(255, 255, 255, 0.3)', backgroundColor: 'transparent', duration: 0.3 });
            gsap.to(cursor, { scale: 1, duration: 0.2 });
        });
    });
}

/**
 * Magnetic Buttons
 */
function initMagneticButtons() {
    const magnets = document.querySelectorAll('.magnetic');

    magnets.forEach(magnet => {
        magnet.addEventListener('mousemove', (e) => {
            const bound = magnet.getBoundingClientRect();
            const strength = magnet.getAttribute('data-strength') || 40;
            const x = e.clientX - bound.left - bound.width / 2;
            const y = e.clientY - bound.top - bound.height / 2;

            gsap.to(magnet, {
                x: x * (strength / 100),
                y: y * (strength / 100),
                duration: 0.6,
                ease: 'power2.out'
            });
        });

        magnet.addEventListener('mouseleave', () => {
            gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
        });
    });
}
