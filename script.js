document.addEventListener('DOMContentLoaded', () => {
    // 1. One-Time Cinema Intro Logic
    const introVideo = document.querySelector('.intro-video');
    const heroContent = document.querySelector('.hero-content');

    if (introVideo) {
        // Autoplay logic handles the start
        // Ensure content fades in early regardless of video state
        setTimeout(() => {
            if (heroContent) heroContent.classList.add('active');
        }, 500);

        // Handle video end
        introVideo.addEventListener('ended', () => {
            // Smoothly fade out the video (1.5s transition defined in CSS)
            introVideo.style.opacity = '0';
            
            // Optional: Remove element after transition to free resources
            setTimeout(() => {
                introVideo.style.display = 'none';
            }, 1600);
        });

        // Safety reveal in case video doesn't play
        setTimeout(() => {
            if (heroContent && !heroContent.classList.contains('active')) {
                heroContent.classList.add('active');
            }
        }, 5000);
    }

    // 2. Shrink Header on Scroll
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('shrink');
        } else {
            header.classList.remove('shrink');
        }
    });

    // 3. Intersection Observer for Scroll Reveal
    const revealOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    // Observe reveal elements except hero-content (handled by immediate delay)
    document.querySelectorAll('.reveal:not(.hero-content)').forEach(el => revealObserver.observe(el));

    // 4. Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
