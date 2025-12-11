// Register GSAP Plugin
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
    initHeroAnimations();
    initThreeJSBackground();
    initScrollAnimations();
    initCarousel();
    initMobileMenu();
    initServiceTabs();
    initWhyUsCanvases();
    init3DCarousel();
});

// --- 1. HERO ANIMATIONS (GSAP) ---
function initHeroAnimations() {
    const tl = gsap.timeline();

    // Zoom out effect on background
    tl.to('#hero-canvas', {
        scale: 1,
        duration: 2.5,
        ease: 'power2.out'
    }, 0);

    // Fade in Pill
    tl.to('.hero-content .pill', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
    }, 0.5);

    // Split text logic for H1 (Word by Word) - Preserve line structure
    const title = document.querySelector('.hero-title');
    if (title) {
        // Get each line (d-block span)
        const lines = title.querySelectorAll('.d-block');

        if (lines.length > 0) {
            // Process each line separately
            lines.forEach(line => {
                const words = line.innerText.split(' ');
                line.innerHTML = words.map(word => `<span class="word-wrapper"><span class="word">${word}</span></span>`).join(' ');
            });
        } else {
            // Fallback for simple text
            const words = title.innerText.split(' ');
            title.innerHTML = words.map(word => `<span class="word-wrapper"><span class="word">${word}</span></span>`).join(' ');
        }

        // Animate words
        tl.to('.word', {
            y: 0,
            duration: 1,
            stagger: 0.1,
            ease: 'power4.out'
        }, 0.5);
    }

    // Subtext & Buttons & Stats
    tl.to(['.hero-sub', '.hero-btns', '.hero-stats'], {
        opacity: 1,
        y: 0,
        stagger: 0.2,
        duration: 0.8,
        ease: 'power2.out'
    }, 1.2);
}

// --- 2. THREE.JS BACKGROUND ---
function initThreeJSBackground() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    // Basic Three.js Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Particles / Network Effect
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 700;

    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        // Spread particles
        posArray[i] = (Math.random() - 0.5) * 15;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    // Material
    const material = new THREE.PointsMaterial({
        size: 0.02,
        color: 0x0047AB, // Primary Blue
        transparent: true,
        opacity: 0.8,
    });

    // Mesh
    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);

    // Connecting Lines (Optional simple version)
    // For performance, we might just stick to particles or add a simple mesh.
    // Let's add a wireframe globe or sphere to represent "Global"
    const sphereGeo = new THREE.SphereGeometry(3, 32, 32);
    const sphereMat = new THREE.MeshBasicMaterial({
        color: 0x2E86DE,
        wireframe: true,
        transparent: true,
        opacity: 0.1
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(sphere);

    camera.position.z = 5;

    // Mouse interaction
    let mouseX = 0;
    let mouseY = 0;

    window.addEventListener('mousemove', (event) => {
        mouseX = event.clientX / window.innerWidth - 0.5;
        mouseY = event.clientY / window.innerHeight - 0.5;
    });

    // Animation Loop
    const animate = () => {
        requestAnimationFrame(animate);

        particlesMesh.rotation.y += 0.001;
        sphere.rotation.y -= 0.002;

        // Gentle parallax follow
        particlesMesh.rotation.x += mouseY * 0.05;
        particlesMesh.rotation.y += mouseX * 0.05;

        renderer.render(scene, camera);
    };

    animate();

    // Resize handling
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// --- 3. SCROLL ANIMATIONS (GSAP ScrollTrigger) ---
function initScrollAnimations() {
    // Select all elements with class 'reveal'
    gsap.utils.toArray('.reveal').forEach((elem) => {
        gsap.fromTo(elem,
            {
                y: 50,
                opacity: 0
            },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Word-by-word animation for About section
    const aboutText = document.getElementById('about-text');
    if (aboutText) {
        const words = aboutText.innerText.split(' ');
        aboutText.innerHTML = words.map(word => `<span class="word-wrapper"><span class="word">${word}</span></span>`).join(' ');

        gsap.to('#about-text .word', {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.05,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '#about-text',
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        });
    }
}

// --- 4. CAROUSEL ---
function initCarousel() {
    const track = document.getElementById('track');
    if (!track) return;

    const slides = Array.from(track.children);
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');

    let currentIndex = 0;

    function updateCarousel() {
        const slideWidth = slides[0].getBoundingClientRect().width;
        // Check if stack vertically or horizontally? 
        // CSS says flex-direction: column for slide content, but track is flex (horizontal).
        track.style.transform = 'translateX(-' + (slideWidth * currentIndex) + 'px)';
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentIndex < slides.length - 1) {
                currentIndex++;
                updateCarousel();
            } else {
                currentIndex = 0;
                updateCarousel();
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateCarousel();
            } else {
                currentIndex = slides.length - 1;
                updateCarousel();
            }
        });
    }

    window.addEventListener('resize', updateCarousel);
}

// --- 5. MOBILE MENU ---
function initMobileMenu() {
    const btn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (btn) {
        btn.addEventListener('click', () => {
            if (navLinks.style.display === 'flex') {
                navLinks.style.display = 'none';
            } else {
                navLinks.style.display = 'flex';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '100%';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.flexDirection = 'column';
                navLinks.style.background = 'white';
                navLinks.style.padding = '20px';
                navLinks.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
            }
        });
    }
}

// --- 6. SERVICE TABS ---
function initServiceTabs() {
    const tabs = document.querySelectorAll('.service-tab');
    const panels = document.querySelectorAll('.service-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            // Add active to clicked tab
            tab.classList.add('active');

            // Hide all panels
            panels.forEach(p => p.classList.remove('active'));
            // Show target panel
            const targetId = tab.getAttribute('data-tab');
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });
}

// --- 7. WHY US CANVAS ANIMATIONS ---
function initWhyUsCanvases() {
    // Canvas configurations for each card
    const canvasConfigs = [
        { id: 'canvas-expertise', color: '#0047AB', type: 'particles' },
        { id: 'canvas-contracts', color: '#00a854', type: 'waves' },
        { id: 'canvas-experience', color: '#c41d7f', type: 'dots' },
        { id: 'canvas-team', color: '#d46b08', type: 'network' },
        { id: 'canvas-clients', color: '#f5a623', type: 'pulse' }
    ];

    canvasConfigs.forEach(config => {
        const canvas = document.getElementById(config.id);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationId;
        let particles = [];

        function resize() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        // Initialize particles based on type
        function initParticles() {
            particles = [];

            if (config.type === 'pulse') {
                // Initialize pulse waves
                for (let i = 0; i < 5; i++) {
                    particles.push({
                        r: i * 40,
                        alpha: 1 - (i * 0.2),
                        speed: 0.5
                    });
                }
                return;
            }

            const count = config.type === 'dots' ? 30 : config.type === 'network' ? 25 : 40;
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    radius: Math.random() * 3 + 1,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    alpha: Math.random() * 0.5 + 0.2
                });
            }
        }
        initParticles();

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (config.type === 'particles' || config.type === 'dots') {
                // Floating particles
                particles.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;

                    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.fillStyle = config.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0');
                    ctx.fill();
                });
            } else if (config.type === 'waves') {
                // Wave effect
                const time = Date.now() * 0.002;
                ctx.beginPath();
                for (let x = 0; x <= canvas.width; x += 5) {
                    const y = canvas.height * 0.6 + Math.sin(x * 0.02 + time) * 20 + Math.sin(x * 0.01 + time * 0.5) * 15;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.lineTo(canvas.width, canvas.height);
                ctx.lineTo(0, canvas.height);
                ctx.closePath();
                ctx.fillStyle = config.color + '20';
                ctx.fill();
            } else if (config.type === 'network') {
                // Network connections
                particles.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;
                    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
                    ctx.fillStyle = config.color + '60';
                    ctx.fill();
                });
                // Draw lines between nearby particles
                for (let i = 0; i < particles.length; i++) {
                    for (let j = i + 1; j < particles.length; j++) {
                        const dx = particles[i].x - particles[j].x;
                        const dy = particles[i].y - particles[j].y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < 80) {
                            ctx.beginPath();
                            ctx.moveTo(particles[i].x, particles[i].y);
                            ctx.lineTo(particles[j].x, particles[j].y);
                            ctx.strokeStyle = config.color + Math.floor((1 - dist / 80) * 40).toString(16).padStart(2, '0');
                            ctx.stroke();
                        }
                    }
                }
            } else if (config.type === 'bubbles') {
                // Rising bubbles
                particles.forEach(p => {
                    p.y -= 0.3;
                    if (p.y < -10) p.y = canvas.height + 10;

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius * 2, 0, Math.PI * 2);
                    ctx.fillStyle = config.color + '30';
                    ctx.fill();
                });
            } else if (config.type === 'pulse') {
                // Pulse waves from center
                const cx = canvas.width / 2;
                const cy = canvas.height / 2;

                particles.forEach(p => {
                    p.r += p.speed;
                    p.alpha -= 0.005;

                    if (p.alpha <= 0) {
                        p.r = 0;
                        p.alpha = 1;
                    }

                    ctx.beginPath();
                    ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = config.color + Math.floor(p.alpha * 100).toString(16).padStart(2, '0'); // Hex opacity
                    ctx.fill();

                    // Stroke
                    ctx.lineWidth = 2;
                    ctx.strokeStyle = config.color + Math.floor(p.alpha * 150).toString(16).padStart(2, '0');
                    ctx.stroke();
                });
            }

            animationId = requestAnimationFrame(animate);
        }
        animate();
    });
}

// --- 8. 3D CAROUSEL ---
function init3DCarousel() {
    const cards = document.querySelectorAll('.card-3d');
    const dots = document.querySelectorAll('.carousel-3d-dots .dot');
    const prevBtn = document.getElementById('prev3d');
    const nextBtn = document.getElementById('next3d');

    if (!cards.length) return;

    let currentIndex = 0;
    const totalCards = cards.length;

    function updateCarousel() {
        cards.forEach((card, i) => {
            card.classList.remove('active', 'prev', 'next');

            if (i === currentIndex) {
                card.classList.add('active');
            } else if (i === (currentIndex - 1 + totalCards) % totalCards) {
                card.classList.add('prev');
            } else if (i === (currentIndex + 1) % totalCards) {
                card.classList.add('next');
            }
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentIndex = (currentIndex + 1) % totalCards;
            updateCarousel();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentIndex = (currentIndex - 1 + totalCards) % totalCards;
            updateCarousel();
        });
    }

    // Dot navigation
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            currentIndex = i;
            updateCarousel();
        });
    });

    // Auto-play (optional)
    setInterval(() => {
        currentIndex = (currentIndex + 1) % totalCards;
        updateCarousel();
    }, 6000);

    // Initialize
    updateCarousel();
}
