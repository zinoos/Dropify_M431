// Navigation Class
class CardNav {
    constructor(config) {
        this.config = {
            logo: config.logo || '',
            logoAlt: config.logoAlt || 'Logo',
            items: config.items || [],
            className: config.className || '',
            ease: config.ease || 'power3.out',
            baseColor: config.baseColor || '#fff',
            menuColor: config.menuColor,
            buttonBgColor: config.buttonBgColor,
            buttonTextColor: config.buttonTextColor
        };
        
        this.isHamburgerOpen = false;
        this.isExpanded = false;
        this.timeline = null;
        this.navElement = null;
        this.cardElements = [];
        
        this.init();
    }
    
    init() {
        this.render();
        this.setupElements();
        this.createTimeline();
        this.attachEventListeners();
    }
    
    render() {
        const container = document.getElementById('app');
        container.innerHTML = `
            <div class="card-nav-container ${this.config.className}">
                <nav class="card-nav" style="background-color: ${this.config.baseColor}">
                    <div class="card-nav-top">
                        <div class="hamburger-menu" role="button" aria-label="Open menu" tabindex="0" 
                             style="color: ${this.config.menuColor || '#000'}">
                            <div class="hamburger-line"></div>
                            <div class="hamburger-line"></div>
                        </div>
                        
                        <div class="logo-container">
                            <img src="${this.config.logo}" alt="${this.config.logoAlt}" class="logo">
                        </div>
                        
                        <button type="button" class="card-nav-cta-button" 
                                style="background-color: ${this.config.buttonBgColor}; color: ${this.config.buttonTextColor || '#5b42f3'}">
                            See More
                        </button>
                    </div>
                    
                    <div class="card-nav-content" aria-hidden="true">
                        ${this.config.items.slice(0, 3).map((item, idx) => `
                            <div class="nav-card" data-card-index="${idx}" 
                                 style="background-color: ${item.bgColor}; color: ${item.textColor}">
                                <div class="nav-card-label">${item.label}</div>
                                <div class="nav-card-links">
                                    ${item.links ? item.links.map(link => `
                                        <a class="nav-card-link" href="${link.href || '#'}" 
                                           aria-label="${link.ariaLabel || link.label}">
                                            <span class="nav-card-link-icon"></span>
                                            ${link.label}
                                        </a>
                                    `).join('') : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </nav>
            </div>
        `;
    }
    
    setupElements() {
        this.navElement = document.querySelector('.card-nav');
        this.hamburgerMenu = document.querySelector('.hamburger-menu');
        this.cardElements = document.querySelectorAll('.nav-card');
        this.contentElement = document.querySelector('.card-nav-content');
    }
    
    calculateHeight() {
        if (!this.navElement) return 260;
        
        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        
        if (isMobile && this.contentElement) {
            // Temporär sichtbar machen für Messung
            const originalStyles = {
                visibility: this.contentElement.style.visibility,
                pointerEvents: this.contentElement.style.pointerEvents,
                position: this.contentElement.style.position,
                height: this.contentElement.style.height
            };
            
            this.contentElement.style.visibility = 'visible';
            this.contentElement.style.pointerEvents = 'auto';
            this.contentElement.style.position = 'static';
            this.contentElement.style.height = 'auto';
            
            // Force reflow
            this.contentElement.offsetHeight;
            
            const topBar = 60;
            const padding = 16;
            const contentHeight = this.contentElement.scrollHeight;
            
            // Styles zurücksetzen
            Object.assign(this.contentElement.style, originalStyles);
            
            return topBar + contentHeight + padding;
        }
        
        // Desktop: Feste Höhe
        return 260;
    }
    
    createTimeline() {
        if (!this.navElement) return;
        
        // Initial states
        gsap.set(this.navElement, { height: 60, overflow: 'hidden' });
        gsap.set(this.cardElements, { y: 50, opacity: 0 });
        
        this.timeline = gsap.timeline({ paused: true });
        
        this.timeline.to(this.navElement, {
            height: this.calculateHeight(),
            duration: 0.4,
            ease: this.config.ease
        });
        
        this.timeline.to(this.cardElements, {
            y: 0,
            opacity: 1,
            duration: 0.4,
            ease: this.config.ease,
            stagger: 0.08
        }, '-=0.1');
    }
    
    toggleMenu() {
        if (!this.timeline) return;
        
        if (!this.isExpanded) {
            this.isHamburgerOpen = true;
            this.isExpanded = true;
            this.hamburgerMenu.classList.add('open');
            this.navElement.classList.add('open');
            this.contentElement.setAttribute('aria-hidden', 'false');
            this.hamburgerMenu.setAttribute('aria-label', 'Close menu');
            this.timeline.play(0);
        } else {
            this.isHamburgerOpen = false;
            this.hamburgerMenu.classList.remove('open');
            this.navElement.classList.remove('open');
            this.contentElement.setAttribute('aria-hidden', 'true');
            this.hamburgerMenu.setAttribute('aria-label', 'Open menu');
            
            this.timeline.eventCallback('onReverseComplete', () => {
                this.isExpanded = false;
            });
            this.timeline.reverse();
        }
    }
    
    handleResize() {
        if (!this.timeline) return;
        
        if (this.isExpanded) {
            const newHeight = this.calculateHeight();
            gsap.set(this.navElement, { height: newHeight });
            
            this.timeline.kill();
            this.createTimeline();
            this.timeline.progress(1);
        } else {
            this.timeline.kill();
            this.createTimeline();
        }
    }
    
    attachEventListeners() {
        // Hamburger menu click
        this.hamburgerMenu.addEventListener('click', () => this.toggleMenu());
        
        // Keyboard support
        this.hamburgerMenu.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.toggleMenu();
            }
        });
        
        // See More button functionality
        const seeMoreBtn = document.querySelector('.card-nav-cta-button');
        if (seeMoreBtn) {
            seeMoreBtn.addEventListener('click', () => {
                // Scroll to albums section
                const albumsSection = document.querySelector('#albums-section');
                if (albumsSection) {
                    albumsSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
                
                // Close navigation menu if it's open
                if (this.isExpanded) {
                    this.toggleMenu();
                }
                
                // Add click animation
                seeMoreBtn.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    seeMoreBtn.style.transform = 'scale(1)';
                }, 150);
            });
        }
        
        // Resize handler
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => this.handleResize(), 100);
        });
    }
}

// Initialize particles
document.addEventListener('DOMContentLoaded', () => {
    const particlesContainer = document.getElementById('particles-container');
    if (particlesContainer) {
        new Particles(particlesContainer, {
            particleCount: 120,
            color: '#af40ff',
            maxSize: 2,
            speed: 0.5,
            connectionRadius: 150,
            connectionOpacity: 0.5
        });
    }
});

// Initialize the navigation
document.addEventListener('DOMContentLoaded', () => {
    const items = [
        {
            label: "Explore",
            bgColor: "#0D0716",
            textColor: "#fff",
            links: [
                { label: "Albums", href: "#recent-albums", ariaLabel: "Browse Albums" },
                { label: "Artists", href: "#artists", ariaLabel: "Browse Artists" },
                { label: "Genres", href: "#genres-section", ariaLabel: "Browse Genres" },
                { label: "Charts", href: "#charts", ariaLabel: "View Charts" }
            ]
        },
        {
            label: "Company",
            bgColor: "#170D27",
            textColor: "#fff",
            links: [
                { label: "About Us", href: "#", ariaLabel: "About Dropify" },
                { label: "Contact", href: "mailto:contact@dropify.com", ariaLabel: "Contact Us" },
                { label: "News", href: "#news", ariaLabel: "Music News" }
            ]
        },
        {
            label: "Connect",
            bgColor: "#271E37",
            textColor: "#fff",
            links: [
                { label: "Facebook", href: "https://www.facebook.com/dropify", ariaLabel: "Facebook Page" },
                { label: "Instagram", href: "https://www.instagram.com/dropify", ariaLabel: "Instagram Profile" },
                { label: "LinkedIn", href: "https://www.linkedin.com/company/dropify", ariaLabel: "LinkedIn Company" }
            ]
        }
    ];
    
    new CardNav({
        logo: 'logo.png', 
        logoAlt: 'Dropift',
        items: items,
        baseColor: '#fff',
        menuColor: '#000',
        buttonBgColor: '#111',
        buttonTextColor: '#ffffff',
        className: 'custom-card-nav',
        ease: 'power3.out'
    });
});




// Particle Background

// Konfiguration
const config = {
    particleColors: ['#af40ff', '#af40ff'],
    particleCount: 200,
    particleSpread: 10,
    speed: 0.1,
    particleBaseSize: 100,
    moveParticlesOnHover: true,
    alphaParticles: false,
    disableRotation: false,
    particleHoverFactor: 1,
    sizeRandomness: 1,
    cameraDistance: 20
};

const defaultColors = ['#af40ff', '#af40ff', '#af40ff'];

// Hilfsfunktion: Hex zu RGB
function hexToRgb(hex) {
    hex = hex.replace(/^#/, '');
    if (hex.length === 3) {
        hex = hex.split('').map(c => c + c).join('');
    }
    const int = parseInt(hex, 16);
    const r = ((int >> 16) & 255) / 255;
    const g = ((int >> 8) & 255) / 255;
    const b = (int & 255) / 255;
    return [r, g, b];
}

// Shader
const vertex = `
attribute vec3 position;
attribute vec4 random;
attribute vec3 color;

uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uSpread;
uniform float uBaseSize;
uniform float uSizeRandomness;

varying vec4 vRandom;
varying vec3 vColor;

void main() {
    vRandom = random;
    vColor = color;
    
    vec3 pos = position * uSpread;
    pos.z *= 10.0;
    
    vec4 mPos = modelMatrix * vec4(pos, 1.0);
    float t = uTime;
    mPos.x += sin(t * random.z + 6.28 * random.w) * mix(0.1, 1.5, random.x);
    mPos.y += sin(t * random.y + 6.28 * random.x) * mix(0.1, 1.5, random.w);
    mPos.z += sin(t * random.w + 6.28 * random.y) * mix(0.1, 1.5, random.z);
    
    vec4 mvPos = viewMatrix * mPos;
    
    if (uSizeRandomness == 0.0) {
        gl_PointSize = uBaseSize;
    } else {
        gl_PointSize = (uBaseSize * (1.0 + uSizeRandomness * (random.x - 0.5))) / length(mvPos.xyz);
    }
    
    gl_Position = projectionMatrix * mvPos;
}
`;

const fragment = `
precision highp float;

uniform float uTime;
uniform float uAlphaParticles;
varying vec4 vRandom;
varying vec3 vColor;

void main() {
    vec2 uv = gl_PointCoord.xy;
    float d = length(uv - vec2(0.5));
    
    if(uAlphaParticles < 0.5) {
        if(d > 0.5) {
            discard;
        }
        gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), 1.0);
    } else {
        float circle = smoothstep(0.5, 0.4, d) * 0.8;
        gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), circle);
    }
}
`;

// Hauptfunktion
function initParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    
    const mouse = { x: 0, y: 0 };
    
    // OGL Initialisierung
    const { Renderer, Camera, Geometry, Program, Mesh } = OGL;
    
    const renderer = new Renderer({ depth: false, alpha: true });
    const gl = renderer.gl;
    container.appendChild(gl.canvas);
    gl.clearColor(0, 0, 0, 0);
    
    const camera = new Camera(gl, { fov: 15 });
    camera.position.set(0, 0, config.cameraDistance);
    
    // Resize Handler
    function resize() {
        const width = container.clientWidth;
        const height = container.clientHeight;
        renderer.setSize(width, height);
        camera.perspective({ aspect: gl.canvas.width / gl.canvas.height });
    }
    window.addEventListener('resize', resize, false);
    resize();
    
    // Mouse Move Handler
    function handleMouseMove(e) {
        const rect = container.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        mouse.x = x;
        mouse.y = y;
    }
    
    if (config.moveParticlesOnHover) {
        container.addEventListener('mousemove', handleMouseMove);
    }
    
    // Partikel Setup
    const count = config.particleCount;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    const palette = config.particleColors && config.particleColors.length > 0 
        ? config.particleColors 
        : defaultColors;
    
    for (let i = 0; i < count; i++) {
        let x, y, z, len;
        do {
            x = Math.random() * 2 - 1;
            y = Math.random() * 2 - 1;
            z = Math.random() * 2 - 1;
            len = x * x + y * y + z * z;
        } while (len > 1 || len === 0);
        
        const r = Math.cbrt(Math.random());
        positions.set([x * r, y * r, z * r], i * 3);
        randoms.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
        const col = hexToRgb(palette[Math.floor(Math.random() * palette.length)]);
        colors.set(col, i * 3);
    }
    
    const geometry = new Geometry(gl, {
        position: { size: 3, data: positions },
        random: { size: 4, data: randoms },
        color: { size: 3, data: colors }
    });
    
    const program = new Program(gl, {
        vertex,
        fragment,
        uniforms: {
            uTime: { value: 0 },
            uSpread: { value: config.particleSpread },
            uBaseSize: { value: config.particleBaseSize },
            uSizeRandomness: { value: config.sizeRandomness },
            uAlphaParticles: { value: config.alphaParticles ? 1 : 0 }
        },
        transparent: true,
        depthTest: false
    });
    
    const particles = new Mesh(gl, { mode: gl.POINTS, geometry, program });
    
    // Animation Loop
    let lastTime = performance.now();
    let elapsed = 0;
    
    function update(t) {
        requestAnimationFrame(update);
        const delta = t - lastTime;
        lastTime = t;
        elapsed += delta * config.speed;
        
        program.uniforms.uTime.value = elapsed * 0.001;
        
        if (config.moveParticlesOnHover) {
            particles.position.x = -mouse.x * config.particleHoverFactor;
            particles.position.y = -mouse.y * config.particleHoverFactor;
        } else {
            particles.position.x = 0;
            particles.position.y = 0;
        }
        
        if (!config.disableRotation) {
            particles.rotation.x = Math.sin(elapsed * 0.0002) * 0.1;
            particles.rotation.y = Math.cos(elapsed * 0.0005) * 0.15;
            particles.rotation.z += 0.01 * config.speed;
        }
        
        renderer.render({ scene: particles, camera });
    }
    
    requestAnimationFrame(update);
}

// Starte die Animation wenn DOM geladen ist
document.addEventListener('DOMContentLoaded', initParticles);

// Statistics Counter Animation
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const speed = 200; // Animation speed
    
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const increment = target / speed;
        let current = 0;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                if (current > target) current = target;
                
                // Format numbers with commas for better readability
                if (target >= 1000000) {
                    counter.textContent = (current / 1000000).toFixed(1) + 'M';
                } else if (target >= 1000) {
                    counter.textContent = (current / 1000).toFixed(0) + 'K';
                } else {
                    counter.textContent = Math.floor(current).toLocaleString();
                }
                
                requestAnimationFrame(updateCounter);
            } else {
                // Final formatting
                if (target >= 1000000) {
                    counter.textContent = (target / 1000000).toFixed(1) + 'M';
                } else if (target >= 1000) {
                    counter.textContent = (target / 1000).toFixed(0) + 'K';
                } else {
                    counter.textContent = target.toLocaleString();
                }
            }
        };
        
        updateCounter();
    });
}

// Intersection Observer for animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                
                // Animate statistics counters
                if (target.classList.contains('stats-section')) {
                    animateCounters();
                    observer.unobserve(target);
                }
                
                // Add fade-in animation to sections
                target.style.opacity = '1';
                target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all major sections
    const sections = document.querySelectorAll('.featured-artists, .genres, .recent-albums, .top-charts, .music-news, .music-player-preview, .stats-section');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
}

// Simple Music Player - Single Song Preview
function setupMusicPlayer() {
    const playBtn = document.querySelector('.player-controls .play-btn');
    const progressBar = document.querySelector('.progress');
    const volumeLevel = document.querySelector('.volume-level');
    const volumeBar = document.querySelector('.volume-bar');
    
    
    const audio = new Audio();
    audio.src = 'night.mp3'; 
    audio.preload = 'metadata';
    
    let isPlaying = false;
    
    // Update progress bar while playing
    audio.addEventListener('timeupdate', () => {
        if (audio.duration) {
            const progress = (audio.currentTime / audio.duration) * 100;
            progressBar.style.width = `${progress}%`;
        }
    });
    
    // When song ends
    audio.addEventListener('ended', () => {
        isPlaying = false;
        playBtn.textContent = '▶';
        playBtn.classList.remove('playing');
        progressBar.style.width = '0%';
    });
    
    
    if (playBtn) {
        playBtn.addEventListener('click', () => {
            if (isPlaying) {
                audio.pause();
                playBtn.textContent = '▶';
                playBtn.classList.remove('playing');
                isPlaying = false;
            } else {
                audio.play().then(() => {
                    playBtn.textContent = '⏸';
                    playBtn.classList.add('playing');
                    isPlaying = true;
                    
                    // Auto-stop after 30 seconds (preview)
                    setTimeout(() => {
                        if (isPlaying) {
                            audio.pause();
                            audio.currentTime = 0;
                            playBtn.textContent = '▶';
                            playBtn.classList.remove('playing');
                            progressBar.style.width = '0%';
                            isPlaying = false;
                        }
                    }, 30000); // 30 second preview
                }).catch(error => {
                    console.log('Playback failed:', error);
                    alert('Could not play audio. Please check if the audio file exists.');
                });
            }
        });
    }
    
    // Volume control
    if (volumeBar && volumeLevel) {
        volumeBar.addEventListener('click', (e) => {
            const rect = volumeBar.getBoundingClientRect();
            const percent = ((e.clientX - rect.left) / rect.width) * 100;
            const volume = Math.max(0, Math.min(100, percent)) / 100;
            
            audio.volume = volume;
            volumeLevel.style.width = `${percent}%`;
        });
    }
    
    // Control buttons functionality
    const controlBtns = document.querySelectorAll('.control-btn');
    controlBtns.forEach(btn => {
        if (btn.classList.contains('play-btn')) return; 
        
        btn.addEventListener('click', () => {
            const btnText = btn.textContent;
            
            
            btn.style.transform = 'scale(0.9)';
            setTimeout(() => {
                btn.style.transform = 'scale(1)';
            }, 150);
            
            switch(btnText) {
                case '⏮':
                    // Previous track - go back 10 seconds
                    audio.currentTime = Math.max(0, audio.currentTime - 10);
                    console.log('Skipped back 10 seconds');
                    break;
                    
                case '⏭':
                    // Next track - go forward 10 seconds
                    audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
                    console.log('Skipped forward 10 seconds');
                    break;
                    
                case '🔄':
                    // Repeat - restart song from beginning
                    audio.currentTime = 0;
                    btn.classList.toggle('active');
                    if (btn.classList.contains('active')) {
                        btn.style.color = 'var(--color-accent)';
                        console.log('Song restarted');
                    } else {
                        btn.style.color = 'var(--color-text)';
                    }
                    break;
                    
                case '❤️':
                    
                    btn.classList.toggle('liked');
                    if (btn.classList.contains('liked')) {
                        btn.textContent = '💙';
                        btn.style.color = 'var(--color-accent)';
                        console.log('Song liked');
                    } else {
                        btn.textContent = '❤️';
                        btn.style.color = 'var(--color-text)';
                        console.log('Song unliked');
                    }
                    break;
            }
        });
    });
    
    // Set initial volume
    audio.volume = 0.7; 
}

// Enhanced Hover Effects for Cards
function setupCardEffects() {
    // Artist cards hover effect
    const artistCards = document.querySelectorAll('.artist-card');
    artistCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {
                scale: 1.05,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                scale: 1,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        
        // Add click functionality for cards with onclick attribute
        if (card.hasAttribute('onclick')) {
            card.addEventListener('click', () => {
                // Add click animation
                gsap.to(card, {
                    scale: 0.95,
                    duration: 0.1,
                    ease: "power2.out",
                    onComplete: () => {
                        gsap.to(card, {
                            scale: 1.05,
                            duration: 0.2,
                            ease: "power2.out"
                        });
                    }
                });
            });
        }
    });
    
    // Genre cards hover effect
    const genreCards = document.querySelectorAll('.genre-card');
    genreCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {
                scale: 1.05,
                rotationY: 5,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                scale: 1,
                rotationY: 0,
                duration: 0.3,
                ease: "power2.out"
            });
        });
    });
    
    // News cards parallax effect
    const newsCards = document.querySelectorAll('.news-card');
    newsCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            gsap.to(card, {
                rotationX: rotateX,
                rotationY: rotateY,
                duration: 0.3,
                ease: "power2.out",
                transformPerspective: 1000
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationX: 0,
                rotationY: 0,
                duration: 0.3,
                ease: "power2.out"
            });
        });
    });
}

// Enhanced CTA Button Functionality
function setupCTAButtons() {
    const primaryBtn = document.querySelector('.primary-btn');
    const secondaryBtn = document.querySelector('.secondary-btn');
    
    // Add enhanced click effects and functionality
    [primaryBtn, secondaryBtn].forEach(btn => {
        if (btn) {
            // Add hover effects
            btn.addEventListener('mouseenter', () => {
                gsap.to(btn, {
                    scale: 1.05,
                    duration: 0.3,
                    ease: "power2.out"
                });
            });
            
            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, {
                    scale: 1,
                    duration: 0.3,
                    ease: "power2.out"
                });
            });
            
            // Add click effects
            btn.addEventListener('click', (e) => {
                // Create ripple effect
                const ripple = document.createElement('span');
                ripple.classList.add('ripple');
                btn.appendChild(ripple);
                
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                
                // Animate button click
                gsap.to(btn, {
                    scale: 0.95,
                    duration: 0.1,
                    ease: "power2.out",
                    onComplete: () => {
                        gsap.to(btn, {
                            scale: 1,
                            duration: 0.2,
                            ease: "power2.out"
                        });
                    }
                });
                
                // Remove ripple after animation
                setTimeout(() => {
                    if (ripple.parentNode) {
                        ripple.remove();
                    }
                }, 600);
                
                // Add specific functionality
                if (btn.classList.contains('primary-btn')) {
                    console.log('Navigating to Recently Added Albums...');
                    // Add analytics or special functionality here
                } else if (btn.classList.contains('secondary-btn')) {
                    console.log('Navigating to Our Personal Preference...');
                    // Add analytics or special functionality here
                }
            });
        }
    });
}

// Smooth Scrolling for Internal Links
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Lazy Loading for Images
function setupLazyLoading() {
    const images = document.querySelectorAll('img[src]');
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.opacity = '0';
                img.style.transition = 'opacity 0.3s ease';
                
                const newImg = new Image();
                newImg.onload = () => {
                    img.style.opacity = '1';
                };
                newImg.src = img.src;
                
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize all features when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    setupScrollAnimations();
    setupMusicPlayer();
    setupCardEffects();
    setupCTAButtons();
    setupSmoothScrolling();
    setupLazyLoading();
    
    // Add loading animation
    gsap.from(".hero-content > *", {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        delay: 0.5
    });
});

// Keyboard Navigation Support
document.addEventListener('keydown', (e) => {
    // ESC key to close any open modals or menus
    if (e.key === 'Escape') {
        // Close navigation if open
        const nav = document.querySelector('.card-nav');
        if (nav && nav.classList.contains('open')) {
            const hamburger = document.querySelector('.hamburger-menu');
            if (hamburger) {
                hamburger.click();
            }
        }
    }
    
    // Space key for play/pause
    if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const playBtn = document.querySelector('.player-controls .play-btn');
        if (playBtn) {
            playBtn.click();
        }
    }
});