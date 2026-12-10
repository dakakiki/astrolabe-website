// AstroLabe presentation site — motion (GSAP 3, front page only).
//
// Everything here is decoration on top of a page that is complete without it:
// with reduced motion, without JavaScript or if GSAP fails to load, the page
// shows its finished state. The head script adds .js-motion to hide the hero
// until its entrance starts, and removes it again after 4 s if this file never runs.
(function () {
    'use strict';

    const { gsap, ScrollTrigger, DrawSVGPlugin, SplitText } = window;
    const root = document.documentElement;
    if (!gsap || !ScrollTrigger || !DrawSVGPlugin || !SplitText) {
        root.classList.remove('js-motion');
        return;
    }
    gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
    window.astrolabeMotion = true;

    const charts = window.astrolabeCharts || {};
    const $ = (sel, scope = document) => scope.querySelector(sel);
    const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
    const norm = (deg) => ((deg % 360) + 360) % 360;
    const once = (trigger, start = 'top 85%') => ({ trigger, start, once: true });
    const LAHIRI_1991 = 23.73; // ayanamsa on the sample birth date (23°44′)

    /** Runs one scene; a scene that fails never leaves the page hidden. */
    function safely(name, fn) {
        try {
            return fn();
        } catch (error) {
            console.error(`[motion] ${name}`, error); // eslint-disable-line no-console
            return null;
        }
    }

    /** addEventListener that the context's cleanup can undo. */
    function listener(bag) {
        return (target, type, fn, options) => {
            if (!target) return;
            target.addEventListener(type, fn, options);
            bag.push(() => target.removeEventListener(type, fn, options));
        };
    }

    /** Keeps an endless animation running only while its section is on screen. */
    function whileVisible(animation, trigger) {
        animation.pause();
        ScrollTrigger.create({ trigger, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? animation.resume() : animation.pause()) });
        return animation;
    }

    /* ---------------- Text ---------------- */

    /** Words rise out of their lines; re-split (and re-synced) when fonts load or the width changes. */
    function splitReveal(target, { trigger, timeline, at = 0.15, stagger = 0.045, duration = 0.9, delay = 0 } = {}) {
        if (!target) return null;
        return SplitText.create(target, {
            type: 'lines,words',
            mask: 'lines',
            autoSplit: true,
            onSplit(self) {
                const vars = { yPercent: 110, duration, ease: 'expo.out', stagger };
                if (timeline) {
                    const tween = gsap.from(self.words, vars);
                    timeline.add(tween, at);
                    return tween;
                }
                return gsap.from(self.words, { ...vars, delay, scrollTrigger: once(trigger || target) });
            },
        });
    }

    /** Eyebrow, heading and text of a section head, in that order. */
    function sectionHead(head) {
        if (!head) return;
        const eyebrow = $(':scope > .eyebrow', head);
        const title = $(':scope > h2', head);
        const texts = $$(':scope > p', head);
        if (eyebrow) gsap.from(eyebrow, { autoAlpha: 0, x: -18, duration: 0.7, ease: 'power3.out', scrollTrigger: once(head) });
        if (title) splitReveal(title, { trigger: head, delay: 0.08 });
        if (texts.length) gsap.from(texts, { autoAlpha: 0, y: 18, duration: 0.9, delay: 0.25, stagger: 0.12, ease: 'power3.out', scrollTrigger: once(head) });
    }

    /* ---------------- Chart wheel ---------------- */

    /** Opacity an element of the wheel has when nothing is animating it. */
    function baseOpacity(node) {
        if (node.classList.contains('on-angle')) return 0;
        if (node.classList.contains('asp')) return 0.8;
        const attr = node.getAttribute('opacity');
        return attr === null ? 1 : parseFloat(attr);
    }

    /**
     * The chart builds itself: rings, zodiac and signs, house cusps and axes; then
     * the planets travel along the zodiac to their degrees, the aspects are drawn
     * and the transits come in on the outer ring.
     */
    function buildWheel(m, { speed = 1 } = {}) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const svgOrigin = `${m.C} ${m.C}`;

        tl.from(m.base, { autoAlpha: 0, scale: 0.9, svgOrigin, duration: 0.9 }, 0);
        if (m.outerBand) tl.from(m.outerBand, { autoAlpha: 0, scale: 1.08, svgOrigin, duration: 0.9 }, 0.1);
        tl.from(m.zodiac, { rotation: -60, svgOrigin, duration: 1.4, ease: 'expo.out' }, 0);
        tl.from(m.ticks.children, { autoAlpha: 0, duration: 0.25, stagger: 0.008 }, 0.15);
        tl.from(m.edges, { drawSVG: '0%', duration: 0.5, stagger: 0.03 }, 0.25);
        tl.from(
            m.signs.map((s) => s.el),
            { autoAlpha: 0, scale: 0.2, transformOrigin: '50% 50%', duration: 0.55, ease: 'back.out(2.4)', stagger: 0.045 },
            0.35,
        );

        // Cusps from house 1 round the wheel, then the numbers and the axes.
        tl.from(
            m.cusps.filter((c) => c.i % 3).map((c) => c.el),
            { drawSVG: '0%', duration: 0.45, stagger: 0.04 },
            0.8,
        );
        tl.from(m.houseNums, { autoAlpha: 0, duration: 0.4, stagger: 0.03 }, 1.0);
        tl.from(m.angles, { drawSVG: '0%', duration: 0.7, stagger: 0.08, ease: 'power2.inOut' }, 0.95);
        if (m.angleLabels.length) tl.from(m.angleLabels, { autoAlpha: 0, y: 4, duration: 0.4 }, 1.4);

        // Planets travel 80° through the zodiac (in the zodiac's own direction) to their places.
        m.planets.forEach((p, i) => {
            const travel = { lon: p.shown - 80 };
            const at = 1.2 + i * 0.07;
            tl.from(p.glyph, { autoAlpha: 0, duration: 0.3 }, at);
            tl.to(travel, { lon: p.shown, duration: 0.9, ease: 'power3.out', onUpdate: () => m.placePlanet(p, travel.lon) }, at);
            tl.from(p.marker, { drawSVG: '0%', duration: 0.35 }, at + 0.55);
            if (p.deg) tl.from(p.deg, { autoAlpha: 0, duration: 0.4 }, at + 0.7);
        });

        // Aspect lines grow out from their middle.
        tl.from(
            m.aspects.map((a) => a.el),
            { drawSVG: '50% 50%', autoAlpha: 0, duration: 0.6, stagger: 0.05, ease: 'power2.out' },
            2.1,
        );

        // Transits arrive on the outer ring.
        m.transits.forEach((t, i) => {
            const travel = { lon: t.shown - 70 };
            const at = 2.35 + i * 0.08;
            tl.from(t.glyph, { autoAlpha: 0, duration: 0.3 }, at);
            tl.to(travel, { lon: t.shown, duration: 1, ease: 'power2.out', onUpdate: () => m.placeTransit(t, travel.lon) }, at);
            tl.from(t.marker, { drawSVG: '0%', duration: 0.3 }, at + 0.8);
        });

        tl.timeScale(speed);
        return tl;
    }

    /** Hover a planet: its aspects and partners stay, the rest steps back, and a label names it. */
    function wheelHover(m, host, on) {
        if (!m || !host) return;
        const NS = 'http://www.w3.org/2000/svg';
        const tip = document.createElement('div');
        tip.className = 'chart-tip';
        tip.setAttribute('aria-hidden', 'true');
        host.appendChild(tip);
        const dimmable = [...m.aspects.map((a) => a.el), ...m.planets.map((p) => p.g), ...m.transits.map((t) => t.g)];
        const hitRadius = m.compact ? 15 : 12;

        const hit = (g, glyph) => {
            const c = document.createElementNS(NS, 'circle');
            c.setAttribute('class', 'hit');
            c.setAttribute('cx', glyph.getAttribute('x'));
            c.setAttribute('cy', glyph.getAttribute('y'));
            c.setAttribute('r', hitRadius);
            g.appendChild(c);
        };
        const show = (text, glyph, keep) => {
            const box = glyph.getBoundingClientRect();
            const hostBox = host.getBoundingClientRect();
            tip.textContent = text;
            gsap.set(tip, { x: box.left - hostBox.left + box.width / 2, y: box.top - hostBox.top - 6, xPercent: -50, yPercent: -100 });
            gsap.to(tip, { autoAlpha: 1, duration: 0.2, overwrite: true });
            gsap.to(dimmable, { opacity: (i, n) => (keep.includes(n) ? baseOpacity(n) : 0.12), duration: 0.25, overwrite: true });
            gsap.to(glyph, { scale: 1.3, transformOrigin: '50% 50%', duration: 0.3, ease: 'back.out(3)', overwrite: true });
        };
        const hide = (glyph) => {
            gsap.to(tip, { autoAlpha: 0, duration: 0.2, overwrite: true });
            gsap.to(dimmable, { opacity: (i, n) => baseOpacity(n), duration: 0.3, overwrite: true });
            gsap.to(glyph, { scale: 1, duration: 0.3, overwrite: true });
        };

        m.planets.forEach((p, i) => {
            const own = m.aspects.filter((a) => a.a === i || a.b === i);
            const keep = [p.g, ...own.map((a) => a.el), ...own.map((a) => m.planets[a.a === i ? a.b : a.a].g)];
            hit(p.g, p.glyph);
            on(p.g, 'pointerenter', () => show(m.describePlanet(p), p.glyph, keep));
            on(p.g, 'pointerleave', () => hide(p.glyph));
        });
        m.transits.forEach((t) => {
            hit(t.g, t.glyph);
            on(t.g, 'pointerenter', () => show(m.describeTransit(t), t.glyph, [t.g]));
            on(t.g, 'pointerleave', () => hide(t.glyph));
        });
    }

    /* ---------------- Hero ---------------- */

    function heroScene() {
        const hero = $('.hero');
        if (!hero) return;
        const copy = $('.copy', hero);
        const mock = $('.mock', hero);
        const art = $('.wheel-art', hero);
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from($$('.site-header .lockup, .site-header .site-nav a, .site-header .header-actions > *'), { autoAlpha: 0, y: -12, duration: 0.6, stagger: 0.04 }, 0);
        tl.from($('.eyebrow', copy), { autoAlpha: 0, x: -20, duration: 0.7 }, 0.1);
        splitReveal($('h1', copy), { timeline: tl, at: 0.15, stagger: 0.06, duration: 1.1 });
        tl.from($('.lede', copy), { autoAlpha: 0, y: 22, filter: 'blur(6px)', duration: 1, clearProps: 'filter' }, 0.55);
        tl.from($$('.hero-cta .btn', copy), { autoAlpha: 0, y: 16, duration: 0.7, stagger: 0.08 }, 0.75);
        tl.from($$('.hero-notes li', copy), { autoAlpha: 0, x: -10, duration: 0.6, stagger: 0.08 }, 0.95);

        if (art) {
            gsap.set(art, { xPercent: -50, yPercent: -50 });
            tl.from(art, { autoAlpha: 0, scale: 0.85, rotation: -25, duration: 2.2, ease: 'expo.out' }, 0);
            tl.from($$('.art-web line', art), { drawSVG: '50% 50%', duration: 1.6, stagger: 0.02, ease: 'power2.inOut' }, 0.4);
            tl.add(() => whileVisible(gsap.to(art, { rotation: '+=360', duration: 360, ease: 'none', repeat: -1 }), hero));
            gsap.to(art, { yPercent: -38, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        }

        if (mock) {
            tl.from(mock, { autoAlpha: 0, y: 60, rotationX: 14, transformPerspective: 1200, transformOrigin: '50% 100%', duration: 1.4, ease: 'expo.out' }, 0.3);
            tl.from($$('.mock-head .avatar, .mock-head .who, .mock-head .chip', mock), { autoAlpha: 0, y: 10, duration: 0.5, stagger: 0.05 }, 0.8);
            tl.from($$('.mini', mock), { autoAlpha: 0, x: 26, duration: 0.6, stagger: 0.1 }, 1.4);
            tabInk(mock, tl);
            if (charts.hero) tl.add(buildWheel(charts.hero, { speed: 1.35 }), 1.1);
        }

        root.classList.remove('js-motion'); // the timeline now holds the hidden starting states
    }

    /** The tab underline moves from "Overview" to "Natal chart" as the wheel appears. */
    function tabInk(mock, tl) {
        const tabs = $('.mock-tabs', mock);
        const from = tabs && tabs.children[0];
        const to = tabs && $('.on', tabs);
        if (!from || !to || from === to) return;
        const ink = document.createElement('i'); // not a span: .mock-tabs span is a tab
        ink.className = 'tab-ink';
        ink.setAttribute('aria-hidden', 'true');
        tabs.appendChild(ink);
        tabs.classList.add('has-ink');
        const box = (n) => ({ x: n.offsetLeft, width: n.offsetWidth });
        gsap.set(ink, box(from));
        tl.fromTo(from, { color: 'var(--ink)' }, { color: 'var(--ink-3)', duration: 0.4, clearProps: 'color' }, 1.0);
        tl.fromTo(to, { color: 'var(--ink-3)' }, { color: 'var(--ink)', duration: 0.4, clearProps: 'color' }, 1.15);
        tl.to(ink, { ...box(to), duration: 0.6, ease: 'power3.inOut' }, 1.0);
    }

    /**
     * Twinkling stars behind the whole page (night theme). The layer is fixed to the
     * window, like the starfield under it, so the content scrolls over a sky that stays put.
     */
    function sky() {
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'sky-fx');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('viewBox', '0 0 1000 600');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        document.body.prepend(svg);
        let seed = 7;
        const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
        for (let i = 0; i < 44; i++) {
            const c = document.createElementNS(NS, 'circle');
            c.setAttribute('cx', (rnd() * 1000).toFixed(1));
            c.setAttribute('cy', (rnd() * 600).toFixed(1));
            c.setAttribute('r', (0.5 + rnd() * 1.2).toFixed(2));
            svg.appendChild(c);
            gsap.fromTo(c, { opacity: 0.08 + rnd() * 0.2 }, { opacity: 0.55 + rnd() * 0.4, duration: 1.6 + rnd() * 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: rnd() * 3 });
        }
    }

    /* ---------------- Sections ---------------- */

    function dividers() {
        $$('.divider').forEach((d) => {
            const star = $('svg', d);
            gsap.fromTo(d, { '--divide': 0 }, { '--divide': 1, duration: 1.2, ease: 'power3.inOut', scrollTrigger: once(d, 'top 92%') });
            if (!star) return;
            gsap.from(star, { scale: 0, rotation: -180, transformOrigin: '50% 50%', duration: 1, ease: 'back.out(2)', scrollTrigger: once(d, 'top 92%') });
            whileVisible(gsap.to(star, { scale: 1.3, opacity: 0.5, transformOrigin: '50% 50%', duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }), d);
        });
    }

    /** Seven tools fly in, the links to AstroLabe appear, and dashes flow into it. */
    function problemScene() {
        const scatter = $('.scatter');
        if (!scatter) return;
        sectionHead($('.copy', scatter.closest('.section')));
        const tools = $$('.tool', scatter);
        const links = $$('.links path', scatter);
        const hub = $('.hub', scatter);
        tools.forEach((tool) => gsap.set(tool, { xPercent: -50, yPercent: -50, rotation: parseFloat(tool.style.getPropertyValue('--tilt')) || 0 }));
        gsap.set(hub, { xPercent: -50, yPercent: -50 });

        // Idle: each tool bobs on its own rhythm, and its soft glow breathes with it.
        const bob = gsap.timeline({ paused: true });
        tools.forEach((tool, i) => {
            const period = 2.2 + (i % 3) * 0.6;
            bob.to(tool, { y: '+=6', duration: period, repeat: -1, yoyo: true, ease: 'sine.inOut' }, i * 0.2);
            bob.fromTo(tool, { '--tool-glow': 0.1 }, { '--tool-glow': 0.32, duration: period * 1.3, repeat: -1, yoyo: true, ease: 'sine.inOut' }, i * 0.35);
        });
        const flow = gsap.to(links, { strokeDashoffset: -16, duration: 1.6, repeat: -1, ease: 'none', paused: true });

        const tl = gsap.timeline({ scrollTrigger: once(scatter, 'top 75%'), onComplete: () => [bob, flow].forEach((a) => whileVisible(a, scatter)) });
        tl.from(tools, {
            autoAlpha: 0,
            x: () => gsap.utils.random(-90, 90),
            y: () => gsap.utils.random(-70, 70),
            rotation: () => gsap.utils.random(-30, 30),
            duration: 1.1,
            ease: 'back.out(1.6)',
            stagger: { each: 0.08, from: 'random' },
        });
        tl.from(links, { autoAlpha: 0, duration: 0.6, stagger: 0.06 }, 0.5);
        tl.from(hub, { scale: 0.4, autoAlpha: 0, duration: 1.2, ease: 'elastic.out(1, 0.6)' }, 0.7);
        tl.add(() => whileVisible(gsap.to($('.mark', hub), { scale: 1.08, transformOrigin: '50% 50%', duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' }), scatter));
    }

    /** The feature table fills in cell by cell. */
    function featuresScene() {
        const grid = $('.features');
        if (!grid) return;
        sectionHead($('.section-head', grid.closest('.section')));
        const cards = $$('.feature', grid);
        gsap.set(cards.map((c) => $('.ico', c)), { autoAlpha: 0, scale: 0, rotation: -90 });
        gsap.set(cards.map((c) => [$('h3', c), $('p', c)]).flat(), { autoAlpha: 0, y: 14 });
        ScrollTrigger.batch(cards, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => {
                const tl = gsap.timeline();
                tl.to(batch.map((c) => $('.ico', c)), { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.09 });
                tl.to(batch.map((c) => $('h3', c)), { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.09 }, 0.1);
                tl.to(batch.map((c) => $('p', c)), { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09 }, 0.2);
            },
        });
    }

    /** The chart section: the wheel builds when it comes into view. */
    let spotBuild = null;
    function chartsScene() {
        const section = $('#charts');
        const m = charts.spot;
        if (!section || !m) return;
        const visual = $('.spot-visual', section);
        sectionHead($('.copy', section));
        spotBuild = buildWheel(m);
        spotBuild.pause();
        ScrollTrigger.create({ ...once(visual, 'top 78%'), onEnter: () => spotBuild.play() });
        gsap.from(visual, { autoAlpha: 0, y: 50, duration: 1.2, ease: 'expo.out', scrollTrigger: once(visual) });
    }

    /**
     * Wide screens: once the wheel has built itself, it shows the four facts beside
     * it one after another, in a loop that runs only while the section is on screen
     * — the zodiac turning to sidereal and back, the cusps moving through three
     * house systems, the chart without a birth time (no houses, the Moon as the
     * span of its day), and the birthplace with its clock on that day. Nothing is
     * pinned and the page does not wait for it; pointing at a fact or the wheel
     * holds the loop where it is.
     */
    function chartsTour(on) {
        const section = $('#charts');
        const m = charts.spot;
        if (!section || !m || !spotBuild) return null;
        const visual = $('.spot-visual', section);
        const facts = $$('.facts li', section);
        const stars = facts.map((f) => $('.star', f));
        const caption = captionState(visual);
        const chips = chartChips(visual);
        const svgOrigin = `${m.C} ${m.C}`;
        const quiet = [...m.cusps.map((c) => c.el), ...m.houseNums, ...m.angles, ...m.angleLabels];
        const onAngles = m.cusps.filter((c) => c.i % 3 === 0).map((c) => c.el);
        const moon = m.planets[1];
        const moonParts = [moon.glyph, moon.marker, moon.deg, ...m.aspects.filter((a) => a.a === 1 || a.b === 1).map((a) => a.el)].filter(Boolean);
        const lerpCusps = (a, b, t) => a.map((v, i) => v + ((((b[i] - v) % 360) + 540) % 360 - 180) * t);
        const sidereal = (aya) => {
            gsap.set(m.zodiac, { rotation: -aya, svgOrigin });
            m.setSignShift(aya);
            m.setDegreeShift(aya);
            caption.set('zodiac', aya > LAHIRI_1991 / 2 ? 'Sidereal · Lahiri' : 'Tropical');
        };

        const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2, defaults: { ease: 'power2.inOut' } });
        const hold = (seconds) => tl.to({}, { duration: seconds });
        const focus = (i) => {
            tl.to(facts, { opacity: (k) => (k === i ? 1 : 0.32), duration: 0.5 });
            tl.to(stars, { scale: (k) => (k === i ? 1.5 : 1), rotation: (k) => (k === i ? 90 : 0), transformOrigin: '50% 50%', duration: 0.5 }, '<');
        };

        // 1 · Tropical → sidereal (Lahiri) → tropical: the signs turn under the planets.
        focus(0);
        const aya = { v: 0 };
        tl.to(aya, { v: LAHIRI_1991, duration: 1.6, onUpdate: () => sidereal(aya.v) });
        hold(1.6);
        tl.to(aya, { v: 0, duration: 1.4, onUpdate: () => sidereal(aya.v) });
        hold(0.4);

        // 2 · Placidus → Whole Sign → Equal → Placidus.
        focus(1);
        tl.to(onAngles, { opacity: 1, duration: 0.3 }, '<');
        [
            [m.placidus, m.wholeSign, 'Whole Sign'],
            [m.wholeSign, m.equal, 'Equal'],
            [m.equal, m.placidus, 'Placidus'],
        ].forEach(([from, to, name]) => {
            const p = { t: 0 };
            const before = caption.houseFor(from);
            tl.to(p, {
                t: 1,
                duration: 1.3,
                onUpdate: () => {
                    m.setCusps(lerpCusps(from, to, p.t));
                    caption.set('houses', p.t > 0.5 ? name : before);
                },
            });
            hold(1.1);
        });
        tl.to(onAngles, { opacity: 0, duration: 0.3 });

        // 3 · No birth time: no angles or houses, and the Moon as the span of its day.
        focus(2);
        tl.addLabel('unknown', '<');
        tl.to(quiet, { opacity: 0.08, duration: 0.7 }, 'unknown');
        tl.to(moonParts, { opacity: 0, duration: 0.6 }, 'unknown');
        tl.fromTo(m.moonSpan, { opacity: 0, drawSVG: '50% 50%' }, { opacity: 0.55, drawSVG: '0% 100%', duration: 0.9 }, 'unknown+=0.2');
        hold(2.6);
        tl.addLabel('known');
        tl.to(m.moonSpan, { opacity: 0, duration: 0.6 }, 'known');
        tl.to(moonParts, { opacity: (i, n) => baseOpacity(n), duration: 0.6 }, 'known');
        tl.to(quiet, { opacity: (i, n) => baseOpacity(n), duration: 0.7 }, 'known');

        // 4 · The birthplace, its clock on the birth date, and the polar case.
        focus(3);
        tl.fromTo(chips[0], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6 }, '<');
        tl.fromTo(chips[1], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6 }, '<0.6');
        hold(3.2);
        tl.to(chips, { autoAlpha: 0, duration: 0.5 });
        tl.to(facts, { opacity: 1, duration: 0.6 }, '<');
        tl.to(stars, { scale: 1, rotation: 0, duration: 0.6 }, '<');

        // The caption names the state while the Moon is shown as a span.
        const unknownFrom = tl.labels.unknown + 0.3;
        const unknownTo = tl.labels.known + 0.3;
        tl.eventCallback('onUpdate', () => caption.set('time', tl.time() > unknownFrom && tl.time() < unknownTo ? `Birth time unknown · ${m.moonSpanText}` : ''));

        // Runs while the section is on screen and nobody is pointing at it; starts after the build.
        let visible = false;
        let held = false;
        let built = spotBuild.progress() === 1;
        const update = () => (visible && built && !held ? tl.resume() : tl.pause());
        spotBuild.eventCallback('onComplete', () => {
            built = true;
            gsap.delayedCall(0.8, update);
        });
        ScrollTrigger.create({
            trigger: visual,
            start: 'top 85%',
            end: 'bottom 15%',
            onToggle: (self) => {
                visible = self.isActive;
                update();
            },
        });
        [visual, ...facts].forEach((n) => {
            on(n, 'pointerenter', () => {
                held = true;
                update();
            });
            on(n, 'pointerleave', () => {
                held = false;
                update();
            });
        });

        return () => {
            tl.kill();
            spotBuild && spotBuild.eventCallback('onComplete', null);
            gsap.set(m.zodiac, { rotation: 0, svgOrigin });
            gsap.set([...facts, ...stars, ...quiet, ...moonParts, m.moonSpan], { clearProps: 'opacity,transform' });
            m.settle();
            caption.reset();
            chips.forEach((c) => c.remove());
        };
    }

    /** "Natal · Placidus · Tropical" under the wheel follows what the wheel shows. */
    function captionState(visual) {
        const caption = $('.caption', visual);
        const left = caption && caption.children[0];
        const original = left ? left.textContent : '';
        const parts = { zodiac: 'Tropical', houses: 'Placidus', time: '' };
        const m = charts.spot;
        return {
            set(key, value) {
                if (!left || parts[key] === value) return;
                parts[key] = value;
                left.textContent = parts.time || `Natal · ${parts.houses} · ${parts.zodiac}`;
                caption.classList.toggle('is-wide', !!parts.time); // the long state takes the whole line
            },
            houseFor(cusps) {
                if (cusps === m.wholeSign) return 'Whole Sign';
                if (cusps === m.equal) return 'Equal';
                return 'Placidus';
            },
            reset() {
                if (caption) caption.classList.remove('is-wide');
                if (left) left.textContent = original;
            },
        };
    }

    function chartChips(visual) {
        const make = (cls, title, text) => {
            const chip = document.createElement('div');
            chip.className = `chart-chip ${cls}`;
            chip.setAttribute('aria-hidden', 'true');
            const b = document.createElement('b');
            b.textContent = title;
            const span = document.createElement('span');
            span.textContent = text;
            chip.append(b, span);
            visual.appendChild(chip);
            gsap.set(chip, { autoAlpha: 0 });
            return chip;
        };
        return [
            make('is-place', 'Bristol, United Kingdom · 51°27′ N, 2°35′ W', '14 May 1991, 16:20 BST — summer time, UTC+1'),
            make('is-polar', 'Tromsø, Norway · 69°39′ N', 'Placidus cannot be drawn here — Porphyry is shown instead'),
        ];
    }

    /** Narrow screens: the four facts simply arrive one after another. */
    function factsReveal() {
        const list = $('#charts .facts');
        if (list) gsap.from($$('li', list), { autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.12, ease: 'power3.out', scrollTrigger: once(list) });
    }

    /** The client's story arrives in order, first entry to last, with its line growing down beside it. */
    function storyScene() {
        const list = $('.timeline');
        if (!list) return;
        sectionHead($('.copy', list.closest('.story')));
        const items = $$('li', list);
        const step = 0.32;
        const tl = gsap.timeline({ scrollTrigger: once(list, 'top 80%') });
        tl.fromTo(list, { '--tl': 0 }, { '--tl': 1, duration: items.length * step + 0.4, ease: 'none' }, 0);
        items.forEach((li, i) => {
            tl.from($('.dot', li), { scale: 0, rotation: -120, duration: 0.55, ease: 'back.out(2.5)' }, i * step);
            tl.from($('.card-t', li), { autoAlpha: 0, x: 36, duration: 0.65, ease: 'power3.out' }, i * step + 0.08);
        });
        const now = $('.t-now .dot', list);
        if (now) {
            const ring = document.createElement('span');
            ring.className = 'dot-pulse';
            ring.setAttribute('aria-hidden', 'true');
            now.appendChild(ring);
            whileVisible(gsap.fromTo(ring, { scale: 1, opacity: 0.6 }, { scale: 2.2, opacity: 0, duration: 1.8, repeat: -1, ease: 'power2.out' }), list);
        }
    }

    function trustScene() {
        const grid = $('.trust');
        if (!grid) return;
        sectionHead($('.section-head', grid.closest('.section')));
        const items = $$('.trust-item', grid);
        gsap.set(items, { autoAlpha: 0, y: 40 });
        ScrollTrigger.batch(items, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => {
                gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 });
                gsap.from(batch.map((i) => $('svg', i)), { scale: 0, rotation: -45, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(2.2)', stagger: 0.1, delay: 0.2 });
            },
        });
    }

    /** Plans rise, prices count up to their figure, and a light passes over the main plan. */
    let prices = [];
    function pricingScene() {
        const section = $('#pricing');
        if (!section) return;
        sectionHead($('.section-head', section));
        const banner = $('.trial-banner', section);
        if (banner) gsap.from(banner, { autoAlpha: 0, y: 30, scale: 0.97, duration: 0.9, ease: 'power3.out', scrollTrigger: once(banner, 'top 88%') });
        const plans = $$('.plan', section);
        if (!plans.length) return;
        const tl = gsap.timeline({ scrollTrigger: once($('.plans', section)) });
        tl.from(plans, { autoAlpha: 0, y: 50, duration: 0.9, ease: 'power3.out', stagger: 0.12 });
        plans.forEach((plan, i) => {
            const b = $('.price b', plan);
            const match = b && b.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
            if (!match) return;
            const [text, before, number, after] = match;
            prices.push([b, text]);
            const n = { v: 0 };
            tl.to(n, { v: +number, duration: 1, ease: 'power2.out', onUpdate: () => (b.textContent = before + Math.round(n.v) + after), onComplete: () => (b.textContent = text) }, 0.2 + i * 0.12);
        });
        const featured = $('.plan.featured', section);
        if (featured) {
            const shine = document.createElement('span');
            shine.className = 'plan-shine';
            shine.setAttribute('aria-hidden', 'true');
            featured.appendChild(shine);
            tl.fromTo(shine, { xPercent: -120 }, { xPercent: 240, duration: 1.4, ease: 'power2.inOut' }, 0.9);
        }
    }

    function trialScene() {
        const section = $('#trial');
        if (!section) return;
        sectionHead($('.copy', section));
        const steps = $$('.steps li', section);
        if (steps.length) gsap.from(steps, { autoAlpha: 0, x: -20, duration: 0.7, ease: 'power3.out', stagger: 0.14, scrollTrigger: once($('.steps', section)) });
        const card = $('.trial-card', section);
        if (!card) return;
        const tl = gsap.timeline({ scrollTrigger: once(card) });
        tl.from(card, { autoAlpha: 0, y: 50, rotationX: 10, transformPerspective: 900, duration: 1, ease: 'expo.out' });
        tl.from($('.mark', card), { scale: 0, rotation: -180, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(2)' }, 0.2);
        tl.from($$('.trial-facts li', card), { autoAlpha: 0, x: 16, duration: 0.5, stagger: 0.07, ease: 'power3.out' }, 0.35);
    }

    /** Questions open and close smoothly; the native <details> stays in charge. */
    function faqScene(on) {
        const section = $('#faq');
        if (!section) return;
        sectionHead($('.section-head', section));
        const items = $$('.faq details', section);
        gsap.from(items, { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.07, ease: 'power3.out', scrollTrigger: once($('.faq', section)) });
        items.forEach((d) => {
            const summary = $('summary', d);
            const body = $('.a', d);
            if (!summary || !body) return;
            on(summary, 'click', (e) => {
                e.preventDefault();
                if (d.dataset.busy) return;
                d.dataset.busy = '1';
                const done = () => {
                    gsap.set(body, { clearProps: 'height,overflow,opacity,visibility' });
                    delete d.dataset.busy;
                };
                if (!d.open) {
                    d.open = true;
                    gsap.fromTo(body, { height: 0, autoAlpha: 0, overflow: 'hidden' }, { height: 'auto', autoAlpha: 1, duration: 0.45, ease: 'power2.out', onComplete: done });
                } else {
                    gsap.to(body, {
                        height: 0,
                        autoAlpha: 0,
                        overflow: 'hidden',
                        duration: 0.35,
                        ease: 'power2.in',
                        onComplete: () => {
                            d.open = false;
                            done();
                        },
                    });
                }
            });
        });
    }

    function closingScene() {
        const section = $('.closing');
        if (!section) return;
        const art = $('.wheel-art', section);
        if (art) {
            gsap.set(art, { xPercent: -50, yPercent: -50 });
            gsap.from(art, { scale: 0.6, autoAlpha: 0, duration: 2, ease: 'expo.out', scrollTrigger: once(section, 'top 80%') });
            whileVisible(gsap.to(art, { rotation: -360, duration: 420, ease: 'none', repeat: -1 }), section);
        }
        splitReveal($('h2', section), { trigger: section });
        gsap.from($$(':scope > .wrap > p, :scope > .wrap > .hero-cta', section), { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.15, delay: 0.3, ease: 'power3.out', scrollTrigger: once(section, 'top 75%') });
    }

    /* ---------------- Pointer (mouse and trackpad) ---------------- */

    /** The hero's window leans a little towards the pointer. */
    function heroTilt(on) {
        const hero = $('.hero');
        const visual = $('.hero-visual', hero || document);
        if (!hero || !visual) return;
        gsap.set(visual, { transformPerspective: 1600 });
        const rx = gsap.quickTo(visual, 'rotationX', { duration: 0.8, ease: 'power3.out' });
        const ry = gsap.quickTo(visual, 'rotationY', { duration: 0.8, ease: 'power3.out' });
        on(hero, 'pointermove', (e) => {
            const box = hero.getBoundingClientRect();
            ry(((e.clientX - box.left) / box.width - 0.5) * 6);
            rx(-((e.clientY - box.top) / box.height - 0.5) * 4);
        });
        on(hero, 'pointerleave', () => {
            rx(0);
            ry(0);
        });
    }

    /** Main buttons lean a little towards the pointer. */
    function magnetic(on) {
        $$('.hero .btn-primary, .closing .btn-primary, .trial-card .btn-primary').forEach((btn) => {
            const x = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
            const y = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
            on(btn, 'pointermove', (e) => {
                const b = btn.getBoundingClientRect();
                x((e.clientX - b.left - b.width / 2) * 0.25);
                y((e.clientY - b.top - b.height / 2) * 0.35);
            });
            on(btn, 'pointerleave', () => {
                x(0);
                y(0);
            });
        });
    }

    /** A soft light follows the pointer over the feature table. */
    function featuresSpotlight(on) {
        const grid = $('.features');
        if (!grid) return;
        const x = gsap.quickTo(grid, '--spot-x', { duration: 0.5, ease: 'power3.out' });
        const y = gsap.quickTo(grid, '--spot-y', { duration: 0.5, ease: 'power3.out' });
        on(grid, 'pointermove', (e) => {
            const b = grid.getBoundingClientRect();
            x(e.clientX - b.left);
            y(e.clientY - b.top);
        });
        on(grid, 'pointerenter', () => gsap.to(grid, { '--spot-o': 1, duration: 0.4 }));
        on(grid, 'pointerleave', () => gsap.to(grid, { '--spot-o': 0, duration: 0.6 }));
    }

    /* ---------------- Start ---------------- */

    const mm = gsap.matchMedia();
    const MOTION = '(prefers-reduced-motion: no-preference)';

    mm.add('(prefers-reduced-motion: reduce)', () => root.classList.remove('js-motion'));

    mm.add(MOTION, () => {
        const bag = [];
        const on = listener(bag);
        safely('hero', heroScene);
        safely('sky', sky);
        root.classList.remove('js-motion');
        safely('dividers', dividers);
        safely('problem', problemScene);
        safely('features', featuresScene);
        safely('charts', chartsScene);
        safely('story', storyScene);
        safely('trust', trustScene);
        safely('pricing', pricingScene);
        safely('trial', trialScene);
        safely('faq', () => faqScene(on));
        safely('closing', closingScene);
        if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
        return () => {
            bag.forEach((off) => off());
            Object.values(charts).forEach((m) => m.settle());
            prices.forEach(([b, text]) => (b.textContent = text));
            prices = [];
            spotBuild = null;
            $$('.tab-ink, .sky-fx, .plan-shine, .dot-pulse').forEach((n) => n.remove());
            $$('.mock-tabs.has-ink').forEach((n) => n.classList.remove('has-ink'));
        };
    });

    mm.add(`${MOTION} and (hover: hover) and (pointer: fine)`, () => {
        const bag = [];
        const on = listener(bag);
        safely('tilt', () => heroTilt(on));
        safely('magnetic', () => magnetic(on));
        safely('spotlight', () => featuresSpotlight(on));
        safely('hover', () => {
            wheelHover(charts.hero, $('.hero .mock-wheel'), on);
            wheelHover(charts.spot, $('#charts .spot-visual'), on);
        });
        return () => {
            bag.forEach((off) => off());
            $$('.chart-tip, .wheel .hit').forEach((n) => n.remove());
        };
    });

    // Two columns (wheel beside the facts): the wheel shows the facts in a loop.
    mm.add(`${MOTION} and (min-width: 1081px)`, () => {
        const bag = [];
        const settle = safely('charts tour', () => chartsTour(listener(bag)));
        return () => {
            bag.forEach((off) => off());
            if (settle) settle();
        };
    });

    mm.add(`${MOTION} and (max-width: 1080px)`, () => safely('facts', factsReveal));
})();
