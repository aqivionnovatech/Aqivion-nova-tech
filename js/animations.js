(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hasGsap = !!(window.gsap && window.ScrollTrigger);

    /* ---- Lenis smooth scroll ---- */
    if (window.Lenis && !reduceMotion) {
        var lenis = new Lenis({
            duration: 1.1,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5
        });
        window.__lenis = lenis;

        if (hasGsap) {
            gsap.registerPlugin(ScrollTrigger);
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add(function (time) {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        } else {
            (function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            })(0);
        }
    }

    if (!hasGsap || reduceMotion) return;

    /* ---- Pecah judul per kata ---- */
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
                        word.className = 'gsap-word';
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

    document.querySelectorAll('.section__title').forEach(function (title) {
        var words = splitWords(title);
        if (!words.length) return;

        gsap.from(words, {
            opacity: 0,
            y: 16,
            duration: 0.55,
            ease: 'power2.out',
            stagger: 0.05,
            scrollTrigger: {
                trigger: title,
                start: 'top 88%',
                once: true
            }
        });
    });

    window.addEventListener('load', function () {
        ScrollTrigger.refresh();
    });

})();
