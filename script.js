document.addEventListener('DOMContentLoaded', () => {

    // =========================================================================
    // Current Year in Footer
    // =========================================================================
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();

    // =========================================================================
    // Dark Mode Toggle
    // =========================================================================
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    const savedTheme = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    if (themeToggle) updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme');
            const next = current === 'light' ? 'dark' : 'light';
            html.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            updateThemeIcon(next);
        });
    }

    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }

    // =========================================================================
    // Language Toggle (TR/EN)
    // =========================================================================
    const langToggle = document.getElementById('langToggle');
    let currentLang = localStorage.getItem('lang') || 'tr';

    if (langToggle) {
        updateLangLabel(currentLang);
        if (currentLang === 'en') applyLanguage('en');

        langToggle.addEventListener('click', () => {
            currentLang = currentLang === 'tr' ? 'en' : 'tr';
            localStorage.setItem('lang', currentLang);
            updateLangLabel(currentLang);
            applyLanguage(currentLang);
        });
    }

    function updateLangLabel(lang) {
        if (!langToggle) return;
        const label = langToggle.querySelector('.lang-label');
        label.textContent = lang === 'tr' ? 'EN' : 'TR';
    }

    function applyLanguage(lang) {
        document.querySelectorAll('[data-tr][data-en]').forEach(el => {
            const text = el.getAttribute(`data-${lang}`);
            if (text) {
                if (text.includes('<')) {
                    el.innerHTML = text;
                } else {
                    el.textContent = text;
                }
            }
        });

        document.querySelectorAll(`[data-${lang}-placeholder]`).forEach(el => {
            el.placeholder = el.getAttribute(`data-${lang}-placeholder`);
        });

        document.documentElement.lang = lang;
    }

    // =========================================================================
    // Header Scroll Effect
    // =========================================================================
    const header = document.getElementById('header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }, { passive: true });
    }

    // =========================================================================
    // Mobile Menu Toggle
    // =========================================================================
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navbar = document.querySelector('.navbar');
    const mobileIcon = document.querySelector('.mobile-menu-btn i');

    if (mobileBtn && navbar) {
        mobileBtn.addEventListener('click', () => {
            navbar.classList.toggle('active');
            if (navbar.classList.contains('active')) {
                mobileIcon.classList.remove('fa-bars');
                mobileIcon.classList.add('fa-times');
            } else {
                mobileIcon.classList.remove('fa-times');
                mobileIcon.classList.add('fa-bars');
            }
        });
    }

    // Close mobile menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (navbar && navbar.classList.contains('active')) {
                navbar.classList.remove('active');
                if (mobileIcon) {
                    mobileIcon.classList.remove('fa-times');
                    mobileIcon.classList.add('fa-bars');
                }
            }
        });
    });

    // =========================================================================
    // Active Link Highlighting on Scroll
    // =========================================================================
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function highlightNav() {
        let current = '';
        sections.forEach(section => {
            if (window.scrollY >= section.offsetTop - 160) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', highlightNav, { passive: true });

    // =========================================================================
    // Smooth Scrolling
    // =========================================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const headerH = document.querySelector('.header')?.offsetHeight || 80;
                const top = target.getBoundingClientRect().top + window.scrollY - headerH;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // =========================================================================
    // Scroll Reveal (IntersectionObserver)
    // =========================================================================
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        revealEls.forEach(el => observer.observe(el));
    } else {
        // Fallback: show all immediately
        revealEls.forEach(el => el.classList.add('visible'));
    }

    // =========================================================================
    // Typewriter Effect for Hero Title
    // =========================================================================
    const titleEl = document.getElementById('typedTitle');
    if (titleEl) {
        const titlesTR = ['Dr.', 'Akademisyen', 'Araştırmacı'];
        const titlesEN = ['Dr.', 'Scholar', 'Researcher'];
        let idx = 0;
        let charIdx = 0;
        let deleting = false;
        let isPaused = false;

        function getTitle() {
            return currentLang === 'en' ? titlesEN[idx] : titlesTR[idx];
        }

        function type() {
            if (isPaused) return;
            const current = getTitle();

            if (!deleting) {
                charIdx++;
                titleEl.textContent = current.slice(0, charIdx);
                if (charIdx === current.length) {
                    isPaused = true;
                    setTimeout(() => { isPaused = false; deleting = true; type(); }, 2200);
                    return;
                }
                setTimeout(type, 90);
            } else {
                charIdx--;
                titleEl.textContent = current.slice(0, charIdx);
                if (charIdx === 0) {
                    deleting = false;
                    idx = (idx + 1) % titlesTR.length;
                    setTimeout(type, 400);
                    return;
                }
                setTimeout(type, 50);
            }
        }

        setTimeout(type, 600);
    }

    // =========================================================================
    // Math CAPTCHA for Contact Form
    // =========================================================================
    const captchaQuestion = document.getElementById('captchaQuestion');
    const contactForm = document.getElementById('contactForm');

    if (captchaQuestion && contactForm) {
        const n1 = Math.floor(Math.random() * 10) + 1;
        const n2 = Math.floor(Math.random() * 10) + 1;
        const answer = n1 + n2;
        captchaQuestion.textContent = `${n1} + ${n2} = ?`;

        contactForm.addEventListener('submit', function (e) {
            const userAns = parseInt(document.getElementById('captchaInput').value, 10);
            if (userAns !== answer) {
                e.preventDefault();
                const input = document.getElementById('captchaInput');
                input.style.borderColor = '#ef4444';
                input.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.15)';
                let err = document.getElementById('captchaError');
                if (!err) {
                    err = document.createElement('p');
                    err.id = 'captchaError';
                    err.style.cssText = 'color:#ef4444;font-size:0.85rem;margin-top:0.25rem;';
                    input.parentNode.appendChild(err);
                }
                err.textContent = '❌ Yanlış cevap, lütfen tekrar deneyin.';
                input.focus();
            }
        });
    }

});
