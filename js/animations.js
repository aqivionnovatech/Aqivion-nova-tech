(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---- Lenis smooth scroll (open source, MIT) ---- */
    if (window.Lenis && !reduceMotion) {
        var lenis = new Lenis({
            duration: 1.1,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5
        });
        window.__lenis = lenis;

        (function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        })(0);
    }

    if (reduceMotion || !('IntersectionObserver' in window)) return;

    /* ---- Pecah judul per kata (tanpa library, animasi CSS) ---- */
    function splitWords(el) {
        var words = [];

        function walk(node) {
            if (node.nodeType === 3) {
                var parts = node.nodeValue.split(/(\s+)/);
                var frag = document.createDocumentFragment();

                parts.forEach(function (part) {
                    if (!part) return;
                    if (/^\s+$/.test(part)) {
                        frag.appendChild(document.createTextNode(' '));
                    } else {
                        var word = document.createElement('span');
                        word.className = 'title-word';
                        word.textContent = part;
                        frag.appendChild(word);
                        words.push(word);
                    }
                });

                node.parentNode.replaceChild(frag, node);
            } else if (node.nodeType === 1) {
                Array.prototype.slice.call(node.childNodes).forEach(walk);
            }
        }

        Array.prototype.slice.call(el.childNodes).forEach(walk);
        return words;
    }

    var titleObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                titleObserver.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -12% 0px' });

    document.querySelectorAll('.section__title').forEach(function (title) {
        var words = splitWords(title);
        if (!words.length) return;

        words.forEach(function (word, i) {
            word.style.setProperty('--word-delay', (i * 55) + 'ms');
        });

        title.classList.add('split-ready');
        titleObserver.observe(title);
    });

})();
