(function () {
    'use strict';

    var navbar = document.getElementById('navbar');
    var navMenu = document.getElementById('navMenu');
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.querySelectorAll('.nav-link');
    var tabItems = document.querySelectorAll('.tabbar__item');
    var activeNavId = null;
    var preloader = document.getElementById('preloader');
    var scrollTopBtn = document.getElementById('scrollTop');

    /* ---- Preloader ---- */
    function hidePreloader() {
        if (preloader) {
            preloader.classList.add('hidden');
            setTimeout(function () {
                preloader.style.display = 'none';
            }, 500);
        }
    }

    window.addEventListener('load', function () {
        setTimeout(hidePreloader, 600);
    });

    setTimeout(hidePreloader, 3000);

    /* ---- Navbar Scroll ---- */
    function handleNavScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();

    /* ---- Mobile Nav ---- */
    var navOverlay = document.createElement('div');
    navOverlay.className = 'nav-overlay';
    document.body.appendChild(navOverlay);

    function openMobileNav() {
        navMenu.classList.add('open');
        navToggle.classList.add('active');
        navToggle.setAttribute('aria-expanded', 'true');
        navOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (window.__lenis) window.__lenis.stop();
    }

    function closeMobileNav() {
        navMenu.classList.remove('open');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        navOverlay.classList.remove('active');
        document.body.style.overflow = '';
        if (window.__lenis) window.__lenis.start();
    }

    navToggle.addEventListener('click', function () {
        if (navMenu.classList.contains('open')) {
            closeMobileNav();
        } else {
            openMobileNav();
        }
    });

    navOverlay.addEventListener('click', closeMobileNav);

    /* ---- Smooth Scroll ---- */
    function smoothScrollTo(targetId) {
        var targetEl = document.querySelector(targetId);
        if (targetEl) {
            closeMobileNav();
            var navbarHeight = navbar.offsetHeight;
            var targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
            if (window.__lenis) {
                window.__lenis.scrollTo(targetPosition, { duration: 1.1 });
            } else {
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        }
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (href && href !== '#') {
                e.preventDefault();
                smoothScrollTo(href);
            }
        });
    });

    /* ---- Active Nav Link (mengikuti posisi scroll) ---- */
    function updateActiveNavLink() {
        var probe = window.scrollY + navbar.offsetHeight + 24;
        var currentId = null;

        navLinks.forEach(function (link) {
            var href = link.getAttribute('href') || '';
            /* Lewati link ke halaman lain (contoh: portofolio.html) */
            if (href.charAt(0) !== '#') return;
            var id = href.replace('#', '');
            var section = id ? document.getElementById(id) : null;
            if (section && section.offsetTop <= probe) {
                currentId = id;
            }
        });

        if (!currentId) {
            currentId = 'beranda';
        }

        /* Di dasar halaman, pastikan link terakhir ikut aktif */
        var doc = document.documentElement;
        if (window.scrollY + window.innerHeight >= doc.scrollHeight - 2) {
            var lastHref = navLinks[navLinks.length - 1].getAttribute('href');
            if (lastHref) currentId = lastHref.replace('#', '');
        }

        navLinks.forEach(function (link) {
            var href = link.getAttribute('href') || '';
            if (href.charAt(0) !== '#') return;
            if (href === '#' + currentId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        /* Sinkronkan bottom tab bar dengan section yang sedang dilihat */
        tabItems.forEach(function (item) {
            var href = item.getAttribute('href') || '';
            if (href.charAt(0) !== '#') return;
            var isActive = href === '#' + currentId;
            item.classList.toggle('is-active', isActive);
            if (isActive) {
                item.setAttribute('aria-current', 'page');
            } else {
                item.removeAttribute('aria-current');
            }
        });

        activeNavId = currentId;
    }

    window.addEventListener('scroll', updateActiveNavLink, { passive: true });
    window.addEventListener('resize', updateActiveNavLink);
    updateActiveNavLink();

    /* ---- Scroll to Top ---- */
    function handleScrollTop() {
        if (window.scrollY > 400) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    }

    window.addEventListener('scroll', handleScrollTop, { passive: true });

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', function () {
            if (window.__lenis) {
                window.__lenis.scrollTo(0, { duration: 1.1 });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    /* ---- Hero Typing Animation ---- */
    function initTypingAnimation() {
        var gradientEl = document.querySelector('.hero__title--gradient');
        if (!gradientEl) return;

        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        var phrases = [
            'Untuk Bisnis Anda',
            'Yang Lebih Cepat',
            'Efisien & Terukur',
            'Untuk Masa Depan'
        ];
        var phraseIndex = 0;
        var charIndex = 0;
        var isDeleting = false;
        var typeSpeed = 80;
        var deleteSpeed = 40;
        var pauseEnd = 2000;
        var pauseStart = 500;

        var cursor = document.createElement('span');
        cursor.className = 'typewriter-cursor';
        gradientEl.appendChild(cursor);

        function type() {
            var currentPhrase = phrases[phraseIndex];
            var fullText = currentPhrase;

            if (isDeleting) {
                charIndex--;
                gradientEl.textContent = fullText.substring(0, charIndex);
                gradientEl.appendChild(cursor);

                if (charIndex === 0) {
                    isDeleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    setTimeout(type, pauseStart);
                    return;
                }
                setTimeout(type, deleteSpeed);
            } else {
                charIndex++;
                gradientEl.textContent = fullText.substring(0, charIndex);
                gradientEl.appendChild(cursor);

                if (charIndex === fullText.length) {
                    isDeleting = true;
                    setTimeout(type, pauseEnd);
                    return;
                }
                setTimeout(type, typeSpeed);
            }
        }

        setTimeout(type, 1500);
    }

    initTypingAnimation();

    /* ---- Animated Counter ---- */
    function animateCounters() {
        var counters = document.querySelectorAll('.stat__number[data-count]');

        counters.forEach(function (counter) {
            if (counter.dataset.animated === 'true') return;

            var rect = counter.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                counter.dataset.animated = 'true';
                var target = parseInt(counter.getAttribute('data-count'), 10);
                var duration = 2000;
                var startTime = null;

                function step(timestamp) {
                    if (!startTime) startTime = timestamp;
                    var progress = Math.min((timestamp - startTime) / duration, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    counter.textContent = Math.floor(eased * target);
                    if (progress < 1) {
                        requestAnimationFrame(step);
                    } else {
                        counter.textContent = target;
                    }
                }

                requestAnimationFrame(step);
            }
        });
    }

    window.addEventListener('scroll', animateCounters, { passive: true });
    animateCounters();

    /* ---- Fade-Up on Scroll ---- */
    function initFadeUpElements() {
        var animElements = document.querySelectorAll(
            '.service-card, .advantage-card, .project-card, .highlight-item, .visual-card, .team-card, .section__header'
        );

        var delay = 0;
        animElements.forEach(function (el) {
            el.classList.add('fade-up');
            el.style.transitionDelay = delay + 'ms';
            delay += 80;
            if (delay > 400) delay = 0;
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        animElements.forEach(function (el) {
            observer.observe(el);
        });
    }

    initFadeUpElements();

    /* ---- Smooth Hover Effects on Cards ---- */
    document.querySelectorAll('.service-card, .advantage-card, .project-card, .highlight-item, .visual-card, .team-card').forEach(function (card) {
        card.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-2px)';
            this.style.transition = 'transform 0.2s ease, border-color 0.15s ease';
        });
        card.addEventListener('mouseleave', function () {
            this.style.transform = '';
        });
    });

    /* ---- Keyboard ---- */
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navMenu.classList.contains('open')) {
            closeMobileNav();
        }
    });

    /* ---- Contact Form (kirim via WhatsApp) ---- */
    var contactForm = document.getElementById('contactForm');
    var formSuccess = document.getElementById('formSuccess');
    var submitBtn = document.getElementById('submitBtn');

    function setFieldError(field, message) {
        if (!field) return;
        var group = field.closest('.form-group');
        field.classList.toggle('error', !!message);
        var err = group ? group.querySelector('.form-error') : null;
        if (err) err.textContent = message || '';
    }

    if (contactForm) {
        ['nama', 'kontak', 'layanan', 'pesan'].forEach(function (name) {
            var el = contactForm.querySelector('[name="' + name + '"]');
            if (!el) return;
            el.addEventListener('input', function () { setFieldError(el, ''); });
            el.addEventListener('change', function () { setFieldError(el, ''); });
        });

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var nama = contactForm.querySelector('[name="nama"]');
            var kontak = contactForm.querySelector('[name="kontak"]');
            var layanan = contactForm.querySelector('[name="layanan"]');
            var pesan = contactForm.querySelector('[name="pesan"]');
            var valid = true;

            if (!nama.value.trim()) { setFieldError(nama, 'Mohon isi nama Anda.'); valid = false; } else { setFieldError(nama, ''); }
            if (!kontak.value.trim()) { setFieldError(kontak, 'Mohon isi email atau nomor WhatsApp.'); valid = false; } else { setFieldError(kontak, ''); }
            if (!layanan.value) { setFieldError(layanan, 'Mohon pilih layanan.'); valid = false; } else { setFieldError(layanan, ''); }
            if (!pesan.value.trim()) { setFieldError(pesan, 'Mohon tulis pesan Anda.'); valid = false; } else { setFieldError(pesan, ''); }

            if (!valid) {
                var firstError = contactForm.querySelector('.error');
                if (firstError) firstError.focus();
                return;
            }

            var text = 'Halo Aqivion Nova Tech,%0A%0A' +
                'Nama: ' + encodeURIComponent(nama.value.trim()) + '%0A' +
                'Kontak: ' + encodeURIComponent(kontak.value.trim()) + '%0A' +
                'Layanan: ' + encodeURIComponent(layanan.value) + '%0A%0A' +
                'Pesan:%0A' + encodeURIComponent(pesan.value.trim());

            window.open('https://wa.me/6285857643401?text=' + text, '_blank', 'noopener,noreferrer');

            if (formSuccess) formSuccess.hidden = false;
            contactForm.reset();

            if (submitBtn) {
                var original = submitBtn.innerHTML;
                submitBtn.disabled = true;
                setTimeout(function () {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = original;
                }, 2500);
            }
        });
    }

    /* ---- Year Auto Update ---- */
    var yearEl = document.querySelector('.footer__bottom p');
    if (yearEl) {
        var currentYear = new Date().getFullYear();
        yearEl.textContent = yearEl.textContent.replace(/\d{4}/, currentYear);
    }

})();
