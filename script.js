// Start Screen Click Handler - Unlock Cinematic Experience
const startScreen = document.getElementById('startScreen');
const mainContent = document.getElementById('mainContent');

if (startScreen) {
    startScreen.addEventListener('click', () => {
        // Start music immediately while user-gesture is still active (required for autoplay)
        initMusic();

        startScreen.style.opacity = '0';
        startScreen.style.transform = 'scale(0.9)';
        startScreen.style.transition = 'all 1s';

        setTimeout(() => {
            startScreen.style.display = 'none';
            mainContent.classList.remove('hidden');
            mainContent.style.opacity = '1';

            createFloatingHearts();
            initScrollAnimations();
            if (typeof initThreeJS === 'function') initThreeJS();
            if (typeof initHero3D === 'function') initHero3D();

            // Start counter and keep it visible
            updateCounter();
            if (!window.counterInterval) {
                window.counterInterval = setInterval(updateCounter, 1000);
            }

            setTimeout(() => {
                if (typeof triggerConfetti === 'function') triggerConfetti();
            }, 400);
        }, 1000);
    });
} else {
    console.error('Start screen not found!');
}

// Custom Cursor with Glow Interpolation
const cursor = document.querySelector('.cursor-trail');
if (cursor) {
    let cursorX = 0, cursorY = 0;
    let targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
    });

    function animateCursor() {
        // Linear interpolation (lerp) for buttery inertia
        cursorX += (targetX - cursorX) * 0.15;
        cursorY += (targetY - cursorY) * 0.15;
        
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Responsive hover scaling for all interactive zones
    document.querySelectorAll('button, .photo-card-3d, .note-card-3d, .time-unit, .ragebait-box, #musicToggleBtn').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.width = '42px';
            cursor.style.height = '42px';
            cursor.style.borderColor = 'var(--primary)';
            cursor.style.opacity = '0.7';
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.width = '20px';
            cursor.style.height = '20px';
            cursor.style.borderColor = 'var(--text-main)';
            cursor.style.opacity = '1';
        });
    });
}

// Background Music — YouTube IFrame API (reliable play/pause after user click)
const YOUTUBE_VIDEO_ID = 'yKNxeF4KMsY';
let ytPlayer = null;
let isMusicPlaying = false;
let musicWidgetReady = false;

function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (window._ytApiLoading) return window._ytApiLoading;

    window._ytApiLoading = new Promise((resolve) => {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            if (typeof prev === 'function') prev();
            resolve();
        };

        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
    });

    return window._ytApiLoading;
}

function createYouTubePlayer() {
    const container = document.getElementById('audioPlayerContainer');
    if (!container || ytPlayer) return;

    container.innerHTML = '<div id="yt-player"></div>';

    ytPlayer = new YT.Player('yt-player', {
        height: '1',
        width: '1',
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
            autoplay: 1,
            loop: 1,
            playlist: YOUTUBE_VIDEO_ID,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1
        },
        events: {
            onReady: (event) => {
                event.target.setVolume(80);
                event.target.playVideo();
                isMusicPlaying = true;
            },
            onStateChange: (event) => {
                if (event.data === YT.PlayerState.PLAYING) {
                    isMusicPlaying = true;
                    syncMusicWidgetUI();
                } else if (event.data === YT.PlayerState.PAUSED) {
                    isMusicPlaying = false;
                    syncMusicWidgetUI();
                }
            }
        }
    });
}

function initMusic() {
    setupMusicWidget();

    loadYouTubeAPI().then(() => {
        createYouTubePlayer();
    });
}

function playMusic() {
    if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
        ytPlayer.playVideo();
        isMusicPlaying = true;
        syncMusicWidgetUI();
    } else {
        loadYouTubeAPI().then(createYouTubePlayer);
    }
}

function pauseMusic() {
    if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
        ytPlayer.pauseVideo();
        isMusicPlaying = false;
        syncMusicWidgetUI();
    }
}

let eqInterval = null;

function startEQ() {
    const bars = document.querySelectorAll('.music-widget .bar');
    clearInterval(eqInterval);
    eqInterval = setInterval(() => {
        bars.forEach(bar => {
            bar.style.height = (isMusicPlaying ? Math.random() * 15 + 3 : 3) + 'px';
        });
    }, 100);
}

function stopEQ() {
    clearInterval(eqInterval);
    document.querySelectorAll('.music-widget .bar').forEach(bar => {
        bar.style.height = '3px';
    });
}

function syncMusicWidgetUI() {
    const widget = document.getElementById('musicWidget');
    if (!widget) return;

    const toggleBtn = document.getElementById('musicToggleBtn');
    const playIcon = toggleBtn.querySelector('.play-icon');
    const pauseIcon = toggleBtn.querySelector('.pause-icon');
    const statusText = widget.querySelector('.music-status');

    if (isMusicPlaying) {
        playIcon.classList.add('hidden');
        pauseIcon.classList.remove('hidden');
        statusText.textContent = 'Playing...';
        startEQ();
    } else {
        playIcon.classList.remove('hidden');
        pauseIcon.classList.add('hidden');
        statusText.textContent = 'Paused';
        stopEQ();
    }
}

function setupMusicWidget() {
    if (musicWidgetReady) return;
    musicWidgetReady = true;

    const widget = document.getElementById('musicWidget');
    if (!widget) return;

    const toggleBtn = document.getElementById('musicToggleBtn');

    gsap.fromTo(widget, { y: 100, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, delay: 0.5, ease: 'power3.out' });
    startEQ();

    toggleBtn.addEventListener('click', () => {
        if (isMusicPlaying) pauseMusic();
        else playMusic();
    });
}

// Floating hearts screen background animation
function createFloatingHearts() {
    const container = document.querySelector('.floating-hearts');
    if (!container) return;
    const hearts = ['❤️', '💕', '💖', '💗', '💓', '💝'];
    
    setInterval(() => {
        if (document.hidden) return; // Save resources when tab is minimized
        const heart = document.createElement('div');
        heart.innerHTML = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.position = 'absolute';
        heart.style.left = Math.random() * 100 + '%';
        heart.style.bottom = '-40px';
        heart.style.fontSize = (Math.random() * 22 + 16) + 'px';
        heart.style.opacity = Math.random() * 0.35 + 0.2;
        heart.style.filter = `hue-rotate(${Math.random() * 30}deg)`;
        container.appendChild(heart);

        gsap.to(heart, {
            y: -window.innerHeight - 80,
            rotation: Math.random() * 360,
            duration: Math.random() * 5 + 6,
            ease: "none",
            onComplete: () => heart.remove()
        });
    }, 280);
}

// Relationship counter — from 9 March 2026, 7:30 PM (IST)
const relationshipStart = new Date('2026-03-09T19:30:00+05:30');

function updateCounter() {
    const now = new Date();
    const diff = now - relationshipStart;

    if (diff < 0) return;

    const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours   = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    setTimerValue('days', days);
    setTimerValue('hours', hours);
    setTimerValue('minutes', minutes);
    setTimerValue('seconds', seconds);

    // Ensure counter digits stay visible (GSAP scroll anim can leave opacity at 0)
    document.querySelectorAll('.time-unit').forEach(unit => {
        unit.style.opacity = '1';
        unit.style.transform = 'none';
    });
}

function setTimerValue(id, value) {
    const element = document.getElementById(id);
    if (!element) return;
    element.textContent = String(value);
}

// Ragebait 1 Surprising clicks
let clickCount1 = 0;
const ragebait1 = document.getElementById('ragebait1');
if (ragebait1) {
    ragebait1.addEventListener('click', () => {
        clickCount1++;
        const messages = [
            "Wait for it... 🎁",
            "Almost there! One more! 🎉",
            "Okay okay, one MORE time! 😄",
            "Just kidding! But your persistence is adorable 😊",
            "You really kept clicking! That's dedication 💕",
            "Alright fine, the REAL surprise is... YOU'RE AMAZING! ❤️",
            "Still here? You're the best! 💖"
        ];
        
        if (clickCount1 <= messages.length) {
            ragebait1.querySelector('h3').textContent = messages[clickCount1 - 1];
            
            // GSAP pulse shake
            gsap.fromTo(ragebait1, 
                { scale: 1.0, rotation: 0 }, 
                { 
                    scale: 1.05 + clickCount1 * 0.015, 
                    rotation: (clickCount1 % 2 === 0 ? 3 : -3), 
                    duration: 0.4, 
                    ease: "rough({template: none, strength: 2, points: 5, taper: none, randomize: true})"
                }
            );
        }
        
        if (clickCount1 === 6) {
            triggerConfetti();
        }
    });
}

// Ragebait 2 Escape Button
const fakeBtn = document.getElementById('fakeBtn');
let moveCount = 0;

if (fakeBtn) {
    fakeBtn.addEventListener('mouseenter', () => {
        if (moveCount < 6) {
            const maxX = Math.min(window.innerWidth - fakeBtn.offsetWidth - 50, 400);
            const maxY = 120;
            // Alternate signs to bounce left and right
            const directionX = moveCount % 2 === 0 ? 1 : -1;
            const directionY = Math.random() > 0.5 ? 1 : -1;
            
            const randomX = directionX * (100 + Math.random() * (maxX - 100));
            const randomY = directionY * (20 + Math.random() * maxY);
            
            gsap.to(fakeBtn, {
                x: randomX,
                y: randomY,
                duration: 0.4,
                ease: "back.out(1.2)"
            });
            
            moveCount++;
            
            const teases = [
                "Oops! Try again! 😜",
                "Too slow! 😏",
                "Almost got me! 😄",
                "Nice try! 💕",
                "Catch me if you can! 🦄",
                "Last one... promise! 😊"
            ];
            fakeBtn.textContent = teases[moveCount - 1];
        } else {
            fakeBtn.textContent = "Fine! You're too good at this! 😄💖";
            gsap.to(fakeBtn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
            fakeBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            triggerConfetti();
        }
    });

    fakeBtn.addEventListener('click', () => {
        if (moveCount >= 6) {
            triggerConfettiWarp();
            // Light-themed custom alert overlay (frosted glass, charcoal text)
            const customAlert = document.createElement('div');
            customAlert.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0.88);
                background: rgba(255, 255, 255, 0.92);
                border: 1px solid rgba(35, 34, 42, 0.08);
                box-shadow: 0 20px 60px rgba(35, 34, 42, 0.12);
                padding: 48px 40px;
                border-radius: 28px;
                z-index: 100000;
                text-align: center;
                max-width: 460px;
                width: 90%;
                backdrop-filter: blur(24px);
                opacity: 0;
            `;
            // Backdrop overlay
            const alertBackdrop = document.createElement('div');
            alertBackdrop.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(250, 249, 245, 0.6);
                backdrop-filter: blur(6px);
                z-index: 99999;
            `;
            document.body.appendChild(alertBackdrop);
            customAlert.innerHTML = `
                <div style="font-size: 2.8rem; margin-bottom: 16px;">💖</div>
                <h3 style="font-family: var(--font-heading); color: var(--text-main); font-size: 1.6rem; margin-bottom: 16px; letter-spacing: -0.5px;">For My Netruuu</h3>
                <p style="font-size: 1.05rem; line-height: 1.75; margin-bottom: 32px; color: var(--text-muted); font-weight: 400;">Every single second with you is precious. You make me smile, you make me laugh, and you make my life infinitely more beautiful. Happy 3 Months! ✨</p>
                <button id="closeAlertBtn" class="fake-button" style="padding: 12px 32px; font-size: 0.95rem;">Close ❤️</button>
            `;
            document.body.appendChild(customAlert);
            
            gsap.to(customAlert, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)" });
            
            const closeCustomAlert = () => {
                gsap.to(customAlert, { opacity: 0, scale: 0.88, duration: 0.35, ease: "power2.in", onComplete: () => { customAlert.remove(); alertBackdrop.remove(); } });
                gsap.to(alertBackdrop, { opacity: 0, duration: 0.35 });
            };
            document.getElementById('closeAlertBtn').addEventListener('click', closeCustomAlert);
            alertBackdrop.addEventListener('click', closeCustomAlert);
        }
    });
}

// Photo Gallery Zoom Modal with GSAP
const modal = document.getElementById('photoModal');
const modalImg = document.getElementById('modalImg');
const closeBtn = document.querySelector('.close');

if (modal && modalImg) {
    document.querySelectorAll('.photo-card-3d').forEach(card => {
        card.addEventListener('click', function() {
            const imgSrc = this.querySelector('img').src;
            modalImg.src = imgSrc;
            modal.style.display = 'block';
            
            // GSAP Entrance
            gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
            gsap.fromTo(modalImg, { scale: 0.85, y: 30 }, { scale: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" });
        });
    });

    const closeModal = () => {
        gsap.to(modal, { 
            opacity: 0, 
            duration: 0.3, 
            ease: "power2.in", 
            onComplete: () => {
                modal.style.display = 'none';
            } 
        });
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

// 3D Card mouse tilting effects
document.querySelectorAll('.note-card-3d, .photo-card-3d, .time-unit, .ragebait-box').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * 12; // Max angle tilt 12 degrees
        const rotateY = ((x - centerX) / centerX) * -12;
        
        gsap.to(card, {
            rotateX: rotateX,
            rotateY: rotateY,
            scale: 1.04,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto"
        });
    });
    
    card.addEventListener('mouseleave', () => {
        gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            duration: 0.5,
            ease: "power2.out",
            overwrite: "auto"
        });
    });
});

// GSAP ScrollTrigger Entrance Timelines
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero title staggering
    gsap.from('.word', {
        y: 60,
        opacity: 0,
        duration: 1.2,
        stagger: 0.25,
        ease: "power4.out"
    });

    gsap.from('.sub-title', {
        y: 40,
        opacity: 0,
        duration: 1.0,
        delay: 0.6,
        ease: "power3.out"
    });

    gsap.from('.from-text', {
        opacity: 0,
        duration: 1.0,
        delay: 1.0
    });

    gsap.from('.hero-stats', {
        y: 40,
        opacity: 0,
        duration: 1.2,
        delay: 1.2,
        ease: "power3.out"
    });

    // Stagger reveal of countdown units (keep digits visible after animation)
    gsap.from('.time-unit', {
        scale: 0.8,
        y: 50,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: 'back.out(1.5)',
        immediateRender: false,
        scrollTrigger: {
            trigger: '.counter-box',
            start: 'top 85%'
        },
        onComplete: () => {
            document.querySelectorAll('.time-unit').forEach(unit => {
                gsap.set(unit, { opacity: 1, scale: 1, y: 0, clearProps: 'transform' });
            });
        }
    });

    // Stagger photo cards
    gsap.from('.photo-card-3d', {
        rotationY: -30,
        y: 60,
        opacity: 0,
        duration: 1.2,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.photo-gallery',
            start: "top 80%"
        }
    });

    // Stagger note cards
    gsap.from('.note-card-3d', {
        rotationX: 30,
        y: 50,
        opacity: 0,
        duration: 1.0,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.notes-container',
            start: "top 85%"
        }
    });

    // Fade-in final section
    gsap.from('.final-message', {
        scale: 0.92,
        y: 60,
        opacity: 0,
        duration: 1.4,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.final-section',
            start: "top 80%"
        }
    });
}

// Confetti Particle Explosions — pastel palette for light theme
function triggerConfetti() {
    window.confetti({
        particleCount: 100,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#ff5e82', '#d4af37', '#9b5de5', '#00bbf9', '#ffa1b5']
    });
}

function triggerConfettiWarp() {
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    (function frame() {
        window.confetti({
            particleCount: 4,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#ff5e82', '#d4af37', '#9b5de5', '#ffa1b5']
        });
        window.confetti({
            particleCount: 4,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#ff5e82', '#00bbf9', '#d4af37', '#ffa1b5']
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

// Sparkle Burst click responses
document.addEventListener('click', (e) => {
    // Avoid creating sparkles on start screen clicks or buttons to prevent clutter
    if (e.target.closest('#startScreen') || e.target.closest('button')) return;
    
    for (let i = 0; i < 8; i++) {
        const sparkle = document.createElement('div');
        const emojis = ['✨', '⭐', '💫', '💖'];
        sparkle.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
        sparkle.style.position = 'fixed';
        sparkle.style.left = e.clientX + (Math.random() * 50 - 25) + 'px';
        sparkle.style.top = e.clientY + (Math.random() * 50 - 25) + 'px';
        sparkle.style.fontSize = (Math.random() * 12 + 14) + 'px';
        sparkle.style.pointerEvents = 'none';
        sparkle.style.zIndex = '99999';
        document.body.appendChild(sparkle);
        
        gsap.to(sparkle, {
            y: -50 - Math.random() * 40,
            x: (Math.random() - 0.5) * 40,
            scale: 0.2,
            opacity: 0,
            rotation: Math.random() * 360,
            duration: 0.8 + Math.random() * 0.5,
            ease: "power2.out",
            onComplete: () => sparkle.remove()
        });
    }
});

// Easter egg: Konami code sequence
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        triggerConfettiWarp();
        
        // Rainbow background loop animation via GSAP
        gsap.to('body', {
            filter: "hue-rotate(360deg)",
            duration: 4,
            repeat: -1,
            ease: "none"
        });
        
        setTimeout(() => {
            alert("You found the secret! You're such a curious cutie! 🌈✨");
        }, 150);
    }
});

// Typewriter effect observer on final message reveal
const finalMessageText = document.querySelector('.final-message');
if (finalMessageText) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                entry.target.dataset.animated = 'true';
                const paragraphs = entry.target.querySelectorAll('p:not(.signature)');
                
                paragraphs.forEach((p, pIndex) => {
                    const text = p.textContent;
                    p.textContent = '';
                    let charIndex = 0;
                    
                    // Simple delayed typing
                    setTimeout(() => {
                        function type() {
                            if (charIndex < text.length) {
                                p.textContent += text.charAt(charIndex);
                                charIndex++;
                                setTimeout(type, 20);
                            }
                        }
                        type();
                    }, pIndex * 1600);
                });
            }
        });
    }, { threshold: 0.5 });
    
    observer.observe(finalMessageText);
}
