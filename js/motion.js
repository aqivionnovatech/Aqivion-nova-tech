(function () {
    'use strict';

    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---- Redline scroll progress ---- */
    var progressBar = document.getElementById('redlineProgress');

    function updateRedlineProgress() {
        if (!progressBar) return;
        var doc = document.documentElement;
        var maxScroll = doc.scrollHeight - window.innerHeight;
        var percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
        progressBar.style.width = percent + '%';
    }

    window.addEventListener('scroll', updateRedlineProgress, { passive: true });
    window.addEventListener('resize', updateRedlineProgress);
    updateRedlineProgress();

    /* ---- Interactive glass navigation ---- */
    var navMenu = document.getElementById('navMenu');
    var indicator = navMenu ? navMenu.querySelector('.nav-glass__indicator') : null;

    if (navMenu && indicator && !prefersReduced) {
        var navLinks = navMenu.querySelectorAll('.nav-link');
        var isHovering = false;

        function getActiveLink() {
            return navMenu.querySelector('.nav-link.active') || navLinks[0];
        }

        function moveIndicator(link) {
            if (!link) return;
            var navRect = navMenu.getBoundingClientRect();
            var linkRect = link.getBoundingClientRect();
            indicator.style.left = (linkRect.left - navRect.left) + 'px';
            indicator.style.width = linkRect.width + 'px';
            indicator.classList.add('is-active');
        }

        navLinks.forEach(function (link) {
            link.addEventListener('mouseenter', function () {
                isHovering = true;
                moveIndicator(link);
            });
            link.addEventListener('focus', function () {
                moveIndicator(link);
            });
        });

        navMenu.addEventListener('mouseleave', function () {
            isHovering = false;
            moveIndicator(getActiveLink());
        });

        window.addEventListener('scroll', function () {
            if (!isHovering) moveIndicator(getActiveLink());
        }, { passive: true });

        window.addEventListener('resize', function () {
            isHovering = false;
            moveIndicator(getActiveLink());
        });

        /* Keep the indicator in sync when the active link changes on scroll */
        if (window.MutationObserver) {
            var observer = new MutationObserver(function () {
                if (!isHovering) moveIndicator(getActiveLink());
            });
            navLinks.forEach(function (link) {
                observer.observe(link, { attributes: true, attributeFilter: ['class'] });
            });
        }

        function initialIndicatorSync() {
            if (!isHovering) moveIndicator(getActiveLink());
        }

        initialIndicatorSync();
        setTimeout(initialIndicatorSync, 800);
        window.addEventListener('load', initialIndicatorSync);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(initialIndicatorSync);
        }
    }

    /* ---- Parallax depth on scroll ---- */
    if (!prefersReduced) {
        var depthItems = [];
        var viewportHeight = window.innerHeight;

        function registerDepth(selector, speed, max) {
            document.querySelectorAll(selector).forEach(function (el) {
                el.classList.add('depth-layer');
                depthItems.push({ el: el, speed: speed, max: max, last: 0 });
            });
        }

        registerDepth('.hero__badge', 0.14, 18);
        registerDepth('.hero__title', 0.09, 24);
        registerDepth('.hero__desc', 0.05, 16);
        registerDepth('.hero__actions', 0.04, 14);
        registerDepth('.hero__stats', 0.02, 10);
        registerDepth('.section__title', 0.035, 12);
        registerDepth('.section__subtitle', 0.02, 8);
        registerDepth('.team-card__photo img', 0.04, 14);

        var depthCards = document.querySelectorAll('.service-card, .advantage-card, .project-card, .team-card, .visual-card, .highlight-item, .partner-card');
        depthCards.forEach(function (el, i) {
            el.classList.add('depth-layer');
            depthItems.push({ el: el, speed: 0.012 + (i % 4) * 0.007, max: 10, last: 0 });
        });

        function renderDepth() {
            depthItems.forEach(function (item) {
                var rect = item.el.getBoundingClientRect();
                var baseCenter = rect.top + rect.height / 2 - item.last;
                var offset = (baseCenter - viewportHeight / 2) / viewportHeight;
                var y = offset * item.speed * 600;
                if (y > item.max) y = item.max;
                if (y < -item.max) y = -item.max;
                item.el.style.translate = '0 ' + y.toFixed(2) + 'px';
                item.last = y;
            });
        }

        var depthTicking = false;
        function requestDepth() {
            if (!depthTicking) {
                depthTicking = true;
                requestAnimationFrame(function () {
                    depthTicking = false;
                    renderDepth();
                });
            }
        }

        window.addEventListener('scroll', requestDepth, { passive: true });
        window.addEventListener('resize', function () {
            viewportHeight = window.innerHeight;
            requestDepth();
        });
        renderDepth();
    }

})();
