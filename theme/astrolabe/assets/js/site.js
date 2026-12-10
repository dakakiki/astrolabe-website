// AstroLabe presentation site.
// Theme memory, the mobile menu, the decorative wheels and the sample chart
// (drawn like the app's ChartWheel). The charts are drawn in named groups and
// published on window.astrolabeCharts, so assets/js/motion.js can animate them;
// without it they simply stand finished.
(function () {
    'use strict';

    const root = document.documentElement;
    const store = {
        get(key) {
            try {
                return localStorage.getItem(key);
            } catch (e) {
                return null;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, value);
            } catch (e) {}
        },
    };

    /* ---------- Theme ---------- */
    const askedTheme = new URLSearchParams(location.search).get('theme');
    if (askedTheme === 'day' || askedTheme === 'night') {
        if (askedTheme === 'day') root.dataset.theme = 'day';
        else delete root.dataset.theme;
        store.set('astrolabe.site.theme', askedTheme);
    }
    document.querySelectorAll('[data-theme-toggle]').forEach((button) =>
        button.addEventListener('click', () => {
            const day = root.dataset.theme !== 'day';
            if (day) root.dataset.theme = 'day';
            else delete root.dataset.theme;
            store.set('astrolabe.site.theme', day ? 'day' : 'night');
        }),
    );

    /* ---------- Header ---------- */
    const header = document.querySelector('.site-header');
    const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const menu = document.querySelector('[data-menu]');
    const nav = document.getElementById('site-nav');
    if (menu && nav) {
        const close = () => {
            nav.classList.remove('open');
            menu.setAttribute('aria-expanded', 'false');
        };
        menu.addEventListener('click', () => {
            const open = !nav.classList.contains('open');
            nav.classList.toggle('open', open);
            menu.setAttribute('aria-expanded', String(open));
        });
        nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
        document.addEventListener('keydown', (e) => e.key === 'Escape' && close());
    }

    document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));

    /* ---------- The hero mock's tabs: a soft edge where more tabs can be swiped in ---------- */
    document.querySelectorAll('.mock-tabs').forEach((tabs) => {
        const edges = () => {
            const room = tabs.scrollWidth - tabs.clientWidth;
            tabs.classList.toggle('more-left', tabs.scrollLeft > 2);
            tabs.classList.toggle('more-right', tabs.scrollLeft < room - 2);
        };
        tabs.addEventListener('scroll', edges, { passive: true });
        window.addEventListener('resize', edges);
        if (document.fonts) document.fonts.ready.then(edges);
        edges();
    });

    /* ---------- SVG helpers ---------- */
    const NS = 'http://www.w3.org/2000/svg';
    function el(name, attrs, parent, text) {
        const node = document.createElementNS(NS, name);
        for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, String(v));
        if (text !== undefined) node.textContent = text;
        if (parent) parent.appendChild(node);
        return node;
    }
    const r2 = (v) => Math.round(v * 100) / 100;
    const norm = (deg) => ((deg % 360) + 360) % 360;

    /* ---------- Decorative wheel (the app's WheelArt) ---------- */
    document.querySelectorAll('[data-wheel-art]').forEach((svg) => {
        const C = 200;
        const point = (deg, r) => [C + r * Math.cos((deg * Math.PI) / 180), C - r * Math.sin((deg * Math.PI) / 180)];
        const g1 = el('g', { class: 'art-rings', fill: 'none', stroke: 'var(--wheel-art)', 'stroke-width': 1 }, svg);
        [196, 170, 122, 116].forEach((r) => el('circle', { cx: C, cy: C, r }, g1));
        const g2 = el('g', { class: 'art-spokes', stroke: 'var(--wheel-art)', 'stroke-width': 1 }, svg);
        for (let i = 0; i < 12; i++) {
            const [x1, y1] = point(i * 30, 122);
            const [x2, y2] = point(i * 30, 196);
            el('line', { x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2) }, g2);
        }
        for (let i = 0; i < 72; i++) {
            const [x1, y1] = point(i * 5, 170);
            const [x2, y2] = point(i * 5, 178);
            el('line', { x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), opacity: 0.6 }, g2);
        }
        const nodes = [12, 74, 118, 155, 203, 248, 291, 330];
        const g3 = el('g', { class: 'art-web', stroke: 'var(--wheel-web)', 'stroke-width': 0.8, opacity: 0.85 }, svg);
        nodes.forEach((a, i) =>
            nodes.slice(i + 1).forEach((b) => {
                const [x1, y1] = point(a, 116);
                const [x2, y2] = point(b, 116);
                el('line', { x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2) }, g3);
            }),
        );
    });

    /* ---------- Sample chart ----------
       A fictional client born on 14 May 1991 at 16:20 BST in Bristol (Placidus, tropical).
       Positions are rounded illustrations, not a calculation. */
    const VS = '︎'; // text form of a symbol, never an emoji
    const SIGNS = [
        ['♈', 'fire', 'Aries'], ['♉', 'earth', 'Taurus'], ['♊', 'air', 'Gemini'], ['♋', 'water', 'Cancer'],
        ['♌', 'fire', 'Leo'], ['♍', 'earth', 'Virgo'], ['♎', 'air', 'Libra'], ['♏', 'water', 'Scorpio'],
        ['♐', 'fire', 'Sagittarius'], ['♑', 'earth', 'Capricorn'], ['♒', 'air', 'Aquarius'], ['♓', 'water', 'Pisces'],
    ];
    const NATAL = {
        asc: 198,
        mc: 112,
        cusps: [198, 226, 256, 292, 327, 356, 18, 46, 76, 112, 147, 176],
        planets: [
            ['☉', 53.3, 'Sun', true], ['☽', 98.1, 'Moon', true], ['☿', 64.4, 'Mercury'], ['♀', 77.2, 'Venus'],
            ['♂', 115.6, 'Mars'], ['♃', 128.3, 'Jupiter'], ['♄', 305.1, 'Saturn'], ['♅', 282.2, 'Uranus'],
            ['♆', 286.4, 'Neptune'], ['♇', 228.5, 'Pluto'],
        ],
    };
    const TRANSITS = [['♃', 138.4, 'Jupiter'], ['♄', 10.2, 'Saturn'], ['♅', 63.1, 'Uranus'], ['♆', 0.6, 'Neptune'], ['♇', 303.2, 'Pluto']];
    const ASPECTS = [
        [60, 'soft', 4, 'sextile'], [90, 'hard', 6, 'square'], [120, 'soft', 6, 'trine'], [180, 'hard', 7, 'opposition'],
    ];

    /** "23°18′ Taurus" for an ecliptic longitude. */
    function formatLon(lon) {
        const l = norm(lon);
        let deg = Math.floor(l % 30);
        let min = Math.round(((l % 30) - deg) * 60);
        if (min === 60) {
            deg += 1;
            min = 0;
        }
        return `${deg}°${String(min).padStart(2, '0')}′ ${SIGNS[Math.floor(l / 30) % 12][2]}`;
    }

    /** House number (1–12) of a longitude between the given cusps. */
    function houseOf(lon, cusps) {
        for (let i = 0; i < 12; i++) {
            const start = cusps[i];
            const span = norm(cusps[(i + 1) % 12] - start);
            if (norm(lon - start) < span) return i + 1;
        }
        return 1;
    }

    /** Pushes glyphs apart until neighbours are at least `sep` degrees apart. */
    function spread(lons, sep) {
        const items = lons.map((l, i) => ({ i, d: l })).sort((a, b) => a.d - b.d);
        for (let pass = 0; pass < 80 && items.length > 1; pass++) {
            let moved = false;
            for (let k = 0; k < items.length; k++) {
                const a = items[k];
                const b = items[(k + 1) % items.length];
                const gap = (((b.d - a.d) % 360) + 360) % 360;
                if (gap < sep) {
                    const push = (sep - gap) / 2;
                    a.d -= push;
                    b.d += push;
                    moved = true;
                }
            }
            if (!moved) break;
        }
        const out = [];
        items.forEach((x) => (out[x.i] = x.d));
        return out;
    }

    // compact: drawn small (the hero mock) — larger glyphs, no degree or angle labels, like the app's is-compact.
    function drawWheel(svg, { outer, compact } = {}) {
        const C = outer ? 220 : 200;
        const R = { band: 192, face: 164, tick: 158, marker: 157, glyph: compact ? 136 : 139, deg: 118, house: 87, label: 151, inner: 74, outerGlyph: 206 };
        if (compact) svg.classList.add('is-compact');
        const xy = (lon, r) => {
            const t = ((180 + lon - NATAL.asc) * Math.PI) / 180;
            return [r2(C + r * Math.cos(t)), r2(C - r * Math.sin(t))];
        };
        const place = (node, lon, ra, rb) => {
            const [x1, y1] = xy(lon, ra);
            const [x2, y2] = xy(lon, rb);
            node.setAttribute('x1', x1);
            node.setAttribute('y1', y1);
            node.setAttribute('x2', x2);
            node.setAttribute('y2', y2);
        };
        const line = (lon, ra, rb, attrs, parent) => {
            const node = el('line', attrs, parent);
            place(node, lon, ra, rb);
            return node;
        };
        const at = (node, lon, r) => {
            const [x, y] = xy(lon, r);
            node.setAttribute('x', x);
            node.setAttribute('y', y);
        };
        const group = (cls) => el('g', { class: cls }, svg);

        const model = { svg, C, R, compact: !!compact, xy, signs: [], cusps: [], houseNums: [], angles: [], angleLabels: [], aspects: [], planets: [], transits: [] };

        if (outer) el('circle', { cx: C, cy: C, r: 217, class: 'outer-band' }, (model.outerBand = group('w-outer')));
        model.base = group('w-base');
        el('circle', { cx: C, cy: C, r: R.band, class: 'band' }, model.base);
        el('circle', { cx: C, cy: C, r: R.face, class: 'face' }, model.base);
        el('circle', { cx: C, cy: C, r: R.inner, class: 'ring' }, model.base);

        // The zodiac: degree ticks and sign edges turn together; the glyphs stay upright.
        model.zodiac = group('w-zodiac');
        model.ticks = group('w-ticks');
        model.zodiac.appendChild(model.ticks);
        for (let d = 0; d < 360; d += 5) line(d, R.face, d % 10 ? R.face - 4 : R.tick, { class: 'tick' }, model.ticks);
        model.edges = SIGNS.map((s, i) => line(i * 30, R.face, R.band, { class: 'sign-edge' }, model.zodiac));
        model.signsGroup = group('w-signs');
        SIGNS.forEach(([glyph, element, name], i) => {
            const node = el('text', { class: `sign-glyph glyph el-${element}` }, model.signsGroup, glyph + VS);
            at(node, i * 30 + 15, (R.face + R.band) / 2);
            model.signs.push({ el: node, lon: i * 30 + 15, name });
        });

        // Houses: twelve cusp lines (those on the angles stay quiet under the axes) and the numbers.
        model.houses = group('w-houses');
        NATAL.cusps.forEach((cusp, i) => {
            const node = line(cusp, R.inner, R.face, { class: 'cusp' + (i % 3 ? '' : ' on-angle') }, model.houses);
            model.cusps.push({ el: node, lon: cusp, i });
        });
        NATAL.cusps.forEach((cusp, i) => model.houseNums.push(el('text', { class: 'house-num' }, model.houses, String(i + 1))));
        model.setCusps = (lons) => {
            lons.forEach((lon, i) => place(model.cusps[i].el, lon, R.inner, R.face));
            lons.forEach((lon, i) => {
                const mid = lon + norm(lons[(i + 1) % 12] - lon) / 2;
                at(model.houseNums[i], mid, R.house);
            });
        };
        model.setCusps(NATAL.cusps);
        model.placidus = NATAL.cusps.slice();
        const ascSign = Math.floor(NATAL.asc / 30) * 30;
        model.wholeSign = NATAL.cusps.map((c, i) => ascSign + i * 30);
        model.equal = NATAL.cusps.map((c, i) => NATAL.asc + i * 30);

        model.anglesGroup = group('w-angles');
        [NATAL.asc, NATAL.mc].forEach((angle) => {
            model.angles.push(line(angle, R.inner, R.band, { class: 'angle-line' }, model.anglesGroup));
            model.angles.push(line(angle + 180, R.inner, R.face, { class: 'angle-line', opacity: 0.6 }, model.anglesGroup));
        });
        if (!compact) {
            [[NATAL.asc, 'ASC', -5], [NATAL.mc, 'MC', -5]].forEach(([angle, label, shift]) => {
                const node = el('text', { class: 'angle-label' }, model.anglesGroup, label);
                at(node, angle + shift, R.label);
                model.angleLabels.push(node);
            });
        }

        // Aspects between natal planets (majors; conjunctions are not drawn).
        model.aspectsGroup = group('w-aspects');
        NATAL.planets.forEach(([, a, , la], i) =>
            NATAL.planets.forEach(([, b, , lb], j) => {
                if (j <= i) return;
                let diff = Math.abs(a - b) % 360;
                if (diff > 180) diff = 360 - diff;
                const bonus = la || lb ? 1.5 : 0;
                const hit = ASPECTS.find(([angle, , orb]) => Math.abs(diff - angle) <= orb + bonus);
                if (!hit) return;
                const [x1, y1] = xy(a, R.inner);
                const [x2, y2] = xy(b, R.inner);
                const node = el('line', { x1, y1, x2, y2, class: `asp asp-${hit[1]}` }, model.aspectsGroup);
                model.aspects.push({ el: node, a: i, b: j, name: hit[3], orb: Math.abs(diff - hit[0]) });
            }),
        );

        // Planets: a marker at the true degree, the glyph where it has room.
        model.planetsGroup = group('w-planets');
        const shown = spread(
            NATAL.planets.map((p) => p[1]),
            compact ? 11 : 9,
        );
        NATAL.planets.forEach(([glyph, lon, name, luminary], i) => {
            const g = el('g', { class: 'w-planet', 'data-i': i }, model.planetsGroup);
            const marker = line(lon, R.face, R.marker, { class: 'marker' }, g);
            const glyphEl = el('text', { class: 'planet-glyph glyph' }, g, glyph + VS);
            at(glyphEl, shown[i], R.glyph);
            let deg = null;
            if (!compact) {
                deg = el('text', { class: 'planet-deg' }, g, `${Math.floor(lon % 30)}°`);
                at(deg, shown[i], R.deg);
            }
            model.planets.push({ g, marker, glyph: glyphEl, deg, lon, shown: shown[i], name, symbol: glyph, luminary: !!luminary, house: houseOf(lon, NATAL.cusps) });
        });
        model.placePlanet = (p, lon) => {
            at(p.glyph, lon, R.glyph);
            if (p.deg) at(p.deg, lon, R.deg);
        };
        model.setDegreeShift = (ayanamsa) =>
            model.planets.forEach((p) => p.deg && (p.deg.textContent = `${Math.floor(norm(p.lon - ayanamsa) % 30)}°`));
        model.setSignShift = (ayanamsa) => model.signs.forEach((s) => at(s.el, s.lon + ayanamsa, (R.face + R.band) / 2));

        if (outer) {
            model.transitsGroup = group('w-transits');
            const placed = spread(
                outer.map((p) => p[1]),
                10,
            );
            outer.forEach(([glyph, lon, name], i) => {
                const g = el('g', { class: 'w-transit' }, model.transitsGroup);
                const marker = line(lon, R.band, R.band + 6, { class: 'outer-marker' }, g);
                const glyphEl = el('text', { class: 'outer-glyph glyph' }, g, glyph + VS);
                at(glyphEl, placed[i], R.outerGlyph);
                model.transits.push({ g, marker, glyph: glyphEl, lon, shown: placed[i], name, symbol: glyph });
            });
            model.placeTransit = (t, lon) => at(t.glyph, lon, R.outerGlyph);

            // The Moon as the span of degrees it covers on the birth day: what the chart
            // shows when the birth time is unknown (00:00 to 24:00 local, about 13°).
            const moon = model.planets[1];
            const from = moon.lon - 9;
            const to = moon.lon + 4.2;
            const [sx, sy] = xy(from, R.glyph);
            const [ex, ey] = xy(to, R.glyph);
            model.moonSpan = el('path', { class: 'w-moon-span', d: `M${sx} ${sy}A${R.glyph} ${R.glyph} 0 0 0 ${ex} ${ey}`, opacity: 0 }, svg);
            model.moonSpanText = `Moon ${formatLon(from).replace(/^(\d+)°\d+′/, '$1°')} – ${formatLon(to).replace(/^(\d+)°\d+′/, '$1°')}`;
        }

        model.describePlanet = (p) => `${p.name} ${formatLon(p.lon)} · House ${p.house}`;
        model.describeTransit = (t) => `Transit ${t.name} ${formatLon(t.lon)}`;

        /** Every element where the finished chart has it (after an interrupted animation). */
        model.settle = () => {
            model.setCusps(model.placidus);
            model.setSignShift(0);
            model.setDegreeShift(0);
            model.planets.forEach((p) => model.placePlanet(p, p.shown));
            model.transits.forEach((t) => model.placeTransit(t, t.shown));
        };
        return model;
    }

    window.astrolabeCharts = {};
    const hero = document.getElementById('hero-wheel');
    if (hero) window.astrolabeCharts.hero = drawWheel(hero, { compact: true });
    const spot = document.getElementById('spot-wheel');
    if (spot) window.astrolabeCharts.spot = drawWheel(spot, { outer: TRANSITS });
})();
