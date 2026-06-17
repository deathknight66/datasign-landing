/* ============================================
   DATASIGN — JavaScript Interactions & Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // === NAVBAR SCROLL EFFECT ===
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        if (currentScroll > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        lastScroll = currentScroll;
    }, { passive: true });

    // === MOBILE NAV TOGGLE ===
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    function closeMenu() {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
    }

    function openMenu() {
        navToggle.classList.add('active');
        navLinks.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (navLinks.classList.contains('active')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Close nav on link click
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                closeMenu();
            });
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMenu();
            }
        });
    }

    // === SCROLL ANIMATIONS (IntersectionObserver) ===
    const animElements = document.querySelectorAll('[data-animate]');
    const animObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, parseInt(delay));
                animObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'
    });

    animElements.forEach(el => animObserver.observe(el));

    // === COUNTER ANIMATION ===
    const counters = document.querySelectorAll('.stat-number[data-count]');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => counterObserver.observe(counter));

    function animateCounter(el) {
        const target = parseInt(el.dataset.count);
        const duration = 2000;
        const start = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            const current = Math.round(eased * target);
            el.textContent = current;
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    }

    // === BAR CHART ANIMATION ===
    const bars = document.querySelectorAll('[data-bar]');
    const barObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animated');
                }, 300);
                barObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    bars.forEach(bar => barObserver.observe(bar));

    // === HERO ANIMATED CHART (Canvas) ===
    const canvas = document.getElementById('heroChart');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;

        // Generate data points
        const dataPoints = generateSmoothData(24, 20, 140);
        const dataPoints2 = generateSmoothData(24, 40, 120);

        let animProgress = 0;
        let chartAnimated = false;

        const chartObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !chartAnimated) {
                    chartAnimated = true;
                    animateChart();
                }
            });
        }, { threshold: 0.3 });

        chartObserver.observe(canvas);

        function animateChart() {
            animProgress += 0.02;
            if (animProgress > 1) animProgress = 1;

            const eased = 1 - Math.pow(1 - animProgress, 3);
            drawChart(eased);

            if (animProgress < 1) {
                requestAnimationFrame(animateChart);
            } else {
                // Start subtle idle animation
                requestAnimationFrame(idleAnimation);
            }
        }

        let idleOffset = 0;
        function idleAnimation() {
            idleOffset += 0.005;
            drawChart(1, idleOffset);
            requestAnimationFrame(idleAnimation);
        }

        function drawChart(progress, offset = 0) {
            ctx.clearRect(0, 0, width, height);

            // Draw grid lines
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 5; i++) {
                const y = (height / 5) * i + 10;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }

            // Draw secondary line
            drawLine(ctx, dataPoints2, width, height, progress, offset,
                'rgba(6, 182, 212, 0.3)', 'rgba(6, 182, 212, 0.05)');

            // Draw primary line
            drawLine(ctx, dataPoints, width, height, progress, offset,
                'rgba(99, 102, 241, 0.8)', 'rgba(99, 102, 241, 0.1)');
        }

        function drawLine(ctx, points, w, h, progress, offset, strokeColor, fillColor) {
            const padding = 10;
            const drawW = w;
            const drawH = h - padding * 2;
            const stepX = drawW / (points.length - 1);
            const numPoints = Math.ceil(points.length * progress);

            if (numPoints < 2) return;

            // Build path with slight idle movement
            const path = [];
            for (let i = 0; i < numPoints; i++) {
                const x = i * stepX;
                const idleWobble = offset > 0 ? Math.sin(offset * 2 + i * 0.5) * 2 : 0;
                const y = padding + drawH - (points[i] / 160 * drawH) + idleWobble;
                path.push({ x, y });
            }

            // Draw gradient fill
            ctx.beginPath();
            ctx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) {
                const cp1x = (path[i - 1].x + path[i].x) / 2;
                const cp1y = path[i - 1].y;
                const cp2x = cp1x;
                const cp2y = path[i].y;
                ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, path[i].x, path[i].y);
            }
            ctx.lineTo(path[path.length - 1].x, h);
            ctx.lineTo(path[0].x, h);
            ctx.closePath();

            const gradient = ctx.createLinearGradient(0, 0, 0, h);
            gradient.addColorStop(0, fillColor);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = gradient;
            ctx.fill();

            // Draw line
            ctx.beginPath();
            ctx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) {
                const cp1x = (path[i - 1].x + path[i].x) / 2;
                const cp1y = path[i - 1].y;
                const cp2x = cp1x;
                const cp2y = path[i].y;
                ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, path[i].x, path[i].y);
            }
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Draw end dot
            if (path.length > 0) {
                const lastPt = path[path.length - 1];
                ctx.beginPath();
                ctx.arc(lastPt.x, lastPt.y, 4, 0, Math.PI * 2);
                ctx.fillStyle = strokeColor;
                ctx.fill();
                ctx.beginPath();
                ctx.arc(lastPt.x, lastPt.y, 8, 0, Math.PI * 2);
                ctx.fillStyle = strokeColor.replace(/[\d.]+\)$/, '0.2)');
                ctx.fill();
            }
        }

        function generateSmoothData(count, min, max) {
            const points = [];
            let value = min + Math.random() * (max - min) * 0.5;
            for (let i = 0; i < count; i++) {
                value += (Math.random() - 0.4) * 15;
                value = Math.max(min, Math.min(max, value));
                points.push(value);
            }
            return points;
        }
    }

    // === HERO PARTICLES ===
    const particlesContainer = document.getElementById('hero-particles');
    if (particlesContainer) {
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 3 + 1}px;
                height: ${Math.random() * 3 + 1}px;
                background: rgba(99, 102, 241, ${Math.random() * 0.3 + 0.1});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: particle-float ${Math.random() * 10 + 10}s linear infinite;
                animation-delay: ${Math.random() * -20}s;
            `;
            particlesContainer.appendChild(particle);
        }

        // Add particle animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes particle-float {
                0% { transform: translate(0, 0) scale(1); opacity: 0; }
                10% { opacity: 1; }
                90% { opacity: 1; }
                100% { transform: translate(${Math.random() > 0.5 ? '' : '-'}${Math.random() * 200 + 50}px, -${Math.random() * 300 + 100}px) scale(0.5); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    // === SMOOTH SCROLL for anchor links ===
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            // Only handle actual section anchors, not just "#"
            if (href && href.length > 1) {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    closeMenu();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    // === CONTACT FORM ===
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('#form-submit');
            const originalContent = submitBtn.innerHTML;

            submitBtn.innerHTML = '<i class="ph ph-check-circle"></i> Pesan Terkirim!';
            submitBtn.style.background = 'linear-gradient(135deg, #34d399 0%, #06b6d4 100%)';
            submitBtn.disabled = true;

            setTimeout(() => {
                submitBtn.innerHTML = originalContent;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
                contactForm.reset();
            }, 3000);
        });
    }

    // === ACTIVE NAV LINK ON SCROLL ===
    const sections = document.querySelectorAll('.section[id]');
    const navLinksAll = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 200;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinksAll.forEach(link => {
            link.classList.remove('active-link');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active-link');
            }
        });
    }, { passive: true });

    // Add active link style
    const activeStyle = document.createElement('style');
    activeStyle.textContent = `
        .nav-link.active-link {
            color: var(--accent-primary-light) !important;
            background: rgba(99, 102, 241, 0.08);
        }
    `;
    document.head.appendChild(activeStyle);

    // === SERVICE CARD MOUSE GLOW EFFECT ===
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const glow = card.querySelector('.service-card-glow');
            if (glow) {
                glow.style.left = `${x - 125}px`;
                glow.style.top = `${y - 125}px`;
            }
        });
    });

    // === TYPING EFFECT FOR CODE SNIPPET (subtle) ===
    const dashTitle = document.querySelector('.dash-title');
    if (dashTitle) {
        const text = dashTitle.textContent;
        dashTitle.textContent = '';
        let idx = 0;

        function typeChar() {
            if (idx < text.length) {
                dashTitle.textContent += text[idx];
                idx++;
                setTimeout(typeChar, 80);
            }
        }

        const typeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(typeChar, 800);
                    typeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        typeObserver.observe(dashTitle);
    }

});
