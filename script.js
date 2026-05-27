document.addEventListener('DOMContentLoaded', () => {

    // ── 1. Hero Canvas – Floating Tech Particles ──────────────────────────────
    const canvas = document.getElementById('heroCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let W, H, particles, animId;

        const CHARS = ['0', '1', '{', '}', '<', '>', '/', '=', '#', '&', ';'];
        const ACCENT = '#3b82f6';

        function resize() {
            W = canvas.width  = window.innerWidth;
            H = canvas.height = window.innerHeight;
        }

        function spawnParticles() {
            particles = Array.from({ length: 90 }, () => ({
                x:    Math.random() * W,
                y:    Math.random() * H,
                vy:   0.15 + Math.random() * 0.4,
                vx:   (Math.random() - 0.5) * 0.2,
                size: 10 + Math.random() * 6,
                alpha: 0.05 + Math.random() * 0.25,
                char: CHARS[Math.floor(Math.random() * CHARS.length)],
                twinkle: Math.random() * Math.PI * 2,
            }));
        }

        function draw() {
            ctx.clearRect(0, 0, W, H);
            const now = performance.now() * 0.001;
            particles.forEach(p => {
                p.twinkle += 0.02;
                const a = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));
                ctx.globalAlpha = a;
                ctx.fillStyle = ACCENT;
                ctx.font = `${p.size}px 'JetBrains Mono', monospace`;
                ctx.fillText(p.char, p.x, p.y);
                p.x += p.vx;
                p.y += p.vy;
                if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
                if (p.x < -20)    { p.x = W + 20; }
                if (p.x > W + 20) { p.x = -20; }
            });
            ctx.globalAlpha = 1;

            // Subtle grid lines
            ctx.strokeStyle = 'rgba(59,130,246,0.04)';
            ctx.lineWidth = 1;
            const GRID = 80;
            for (let x = 0; x < W; x += GRID) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
            }
            for (let y = 0; y < H; y += GRID) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }

            animId = requestAnimationFrame(draw);
        }

        resize();
        spawnParticles();
        draw();
        window.addEventListener('resize', () => { resize(); spawnParticles(); });
    }

    // ── 2. Hero Content Reveal ────────────────────────────────────────────────
    const heroItems = document.querySelectorAll('.hero-content .reveal-fade, .hero-content .reveal-up');
    heroItems.forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), 300 + i * 150);
    });

    // ── 3. Header Scroll Behaviour ───────────────────────────────────────────
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });

    // ── 4. Mobile Menu ────────────────────────────────────────────────────────
    const toggle   = document.querySelector('.menu-toggle');
    const mobileNav = document.getElementById('mobileNav');
    if (toggle && mobileNav) {
        toggle.addEventListener('click', () => {
            const open = mobileNav.classList.toggle('open');
            toggle.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', open);
        });
        mobileNav.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                mobileNav.classList.remove('open');
                toggle.classList.remove('open');
                toggle.setAttribute('aria-expanded', false);
            });
        });
    }

    // ── 5. Intersection Observer – Scroll Reveal ─────────────────────────────
    const revealEls = document.querySelectorAll(
        '.reveal-up:not(.hero-content *), .reveal-fade:not(.hero-content *), .reveal-left, .reveal-right'
    );

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));

    // ── 6. Skill Bar Animation ────────────────────────────────────────────────
    const skillBars = document.querySelectorAll('.skill-fill');
    const barObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.style.width = el.dataset.width + '%';
                barObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    skillBars.forEach(bar => barObserver.observe(bar));

    // ── 7. Counting Numbers ───────────────────────────────────────────────────
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el    = entry.target;
            const end   = parseInt(el.dataset.target, 10);
            const dur   = 1600;
            const start = performance.now();
            const step  = (now) => {
                const progress = Math.min((now - start) / dur, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(ease * end);
                if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            countObserver.unobserve(el);
        });
    }, { threshold: 0.6 });
    statNumbers.forEach(n => countObserver.observe(n));

    // ── 8. Smooth Anchor Scroll ───────────────────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const id = a.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const offset = header ? header.offsetHeight : 0;
            window.scrollTo({ top: target.offsetTop - offset - 16, behavior: 'smooth' });
        });
    });

    // ── 9. Contact Form ───────────────────────────────────────────────────────
    const form        = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            btn.textContent = 'Wysyłanie…';
            btn.disabled = true;
            setTimeout(() => {
                form.reset();
                btn.textContent = 'Wyślij wiadomość';
                btn.disabled = false;
                formSuccess.classList.add('show');
                setTimeout(() => formSuccess.classList.remove('show'), 5000);
            }, 1200);
        });
    }

});
