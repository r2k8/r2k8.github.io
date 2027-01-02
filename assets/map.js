(function () {
    // To add a country: one line here. type is 'golocal' or 'sovereign'.
    var DATA = [
        { name: 'China', year: 2015, type: 'sovereign', product: 'Office 365: Exchange Online and Exchange Online Protection', note: 'Sovereign cloud operated by 21Vianet.', at: [104, 35] },
        { name: 'Germany', year: 2017, type: 'sovereign', gdpr: true, also: 'golocal', alsoYear: 2019, product: 'Office 365 Germany: Exchange Online and Skype for Business', note: 'Sovereign cloud with T-Systems as data trustee. Available from January 2017. Teams Go-Local followed in 2019.', at: [10.4, 51] },
        { name: 'United Kingdom', year: 2017, type: 'golocal', product: 'Microsoft Teams', at: [-1.5, 53] },
        { name: 'India', year: 2018, type: 'golocal', product: 'Microsoft Teams', at: [79, 22] },
        { name: 'Canada', year: 2018, type: 'golocal', product: 'Microsoft Teams', at: [-100, 57] },
        { name: 'Australia', year: 2018, type: 'golocal', product: 'Microsoft Teams', at: [134, -25] },
        { name: 'Japan', year: 2018, type: 'golocal', product: 'Microsoft Teams', at: [138, 36.5] },
        { name: 'France', year: 2019, type: 'golocal', gdpr: true, product: 'Microsoft Teams', at: [2.5, 46.5] },
        { name: 'South Korea', year: 2019, type: 'golocal', product: 'Microsoft Teams', at: [127.8, 36.3] },
        { name: 'South Africa', year: 2019, type: 'golocal', product: 'Microsoft Teams', at: [24, -29] },
        { name: 'United Arab Emirates', year: 2019, type: 'golocal', product: 'Microsoft Teams', at: [54, 24] },
        { name: 'Switzerland', year: 2019, type: 'golocal', gdpr: true, product: 'Microsoft Teams', at: [8.2, 46.8] },
        { name: 'Norway', year: 2020, type: 'golocal', gdpr: true, product: 'Microsoft Teams', at: [9, 61] },
        { name: 'Singapore', year: 2020, type: 'golocal', product: 'Microsoft Teams', at: [103.8, 1.35] },
        { name: 'Brazil', year: 2020, type: 'golocal', product: 'Microsoft Teams', at: [-52, -10] },
        { name: 'Sweden', year: 2021, type: 'golocal', gdpr: true, product: 'Microsoft Teams', at: [15, 62] },
        { name: 'Qatar', year: 2022, type: 'golocal', product: 'Microsoft Teams', at: [51.2, 25.3] },
        { name: 'Poland', year: 2023, type: 'golocal', gdpr: true, product: 'Microsoft Teams', at: [19.4, 52] },
        { name: 'Italy', year: 2023, type: 'golocal', gdpr: true, product: 'Microsoft Teams', at: [12.5, 42.8] },
        { name: 'Israel', year: 2023, type: 'golocal', product: 'Microsoft Teams', at: [35, 31.4] },
        { name: 'Mexico', year: 2024, type: 'golocal', product: 'Microsoft Teams', at: [-102, 23.5] },
        { name: 'Spain', year: 2024, type: 'golocal', gdpr: true, product: 'Microsoft Teams', at: [-3.7, 40.2] },
        { name: 'Taiwan', year: 2024, type: 'golocal', product: 'Microsoft Teams', at: [121, 23.7] },
        { name: 'New Zealand', year: 2024, type: 'golocal', product: 'Microsoft Teams', at: [172, -41.5] }
    ];
    var MIN = 2015, MAX = 2024, W = 1000, H = 520;
    var byName = new Map(DATA.map(function (d) { return [d.name, d]; }));
    var state = { year: MAX, filter: 'all', active: null, prev: MAX };
    var $ = function (id) { return document.getElementById(id); };
    var TYPE = { golocal: 'Teams Go-Local', sovereign: 'Sovereign cloud' };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function on(d) { if (state.filter !== 'all' && d.also === state.filter) return d.alsoYear <= state.year; return d.year <= state.year && (state.filter === 'all' || d.type === state.filter); }
    function esc(s) { var e = document.createElement('i'); e.textContent = s; return e.innerHTML; }

    // ---- list and detail (work without the map) ----
    var list = $('list'), lastYear = null, group;
    DATA.forEach(function (d) {
        if (d.year !== lastYear) { var h = document.createElement('div'); h.innerHTML = '<b>' + d.year + '</b><span></span>'; list.appendChild(h); group = h.lastChild; lastYear = d.year; }
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'row' + (d.type === 'sovereign' ? ' sov' : ''); b.textContent = d.name;
        b.addEventListener('click', function () { select(d, true); });
        d.row = b; group.appendChild(b);
    });
    function detail() {
        var d = state.active, el = $('detail');
        if (!d) { el.innerHTML = '<h2>Pick a country</h2><p>24 countries, 25 launches. Germany had two: a sovereign cloud, then Teams Go-Local.</p>'; return; }
        el.innerHTML = '<h2>' + esc(d.name) + '</h2><p><b>' + TYPE[d.type] + ', ' + d.year + '.</b> ' + esc(d.product) + '.' + (d.note ? ' ' + esc(d.note) : '') + '</p>';
    }

    // ---- map ----
    var svg = null, root, zoom, proj, paths, pins;
    function build(world) {
        svg = d3.select('#map');
        var feats = topojson.feature(world, world.objects.countries).features.filter(function (f) { return f.properties.name !== 'Antarctica'; });
        proj = d3.geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'FeatureCollection', features: feats });
        var path = d3.geoPath(proj);
        root = svg.append('g');
        root.append('path').attr('class', 'grat').attr('d', path(d3.geoGraticule10()));
        paths = root.selectAll('.land').data(feats).enter().append('path')
            .attr('d', path)
            .attr('class', function (f) { var d = byName.get(f.properties.name); return 'land' + (d ? ' has' + (d.type === 'sovereign' ? ' sov' : '') : ''); })
            .on('mousemove', function (ev, f) { var d = byName.get(f.properties.name); if (d && on(d)) tip(ev, d); })
            .on('mouseleave', hideTip)
            .on('click', function (ev, f) { var d = byName.get(f.properties.name); if (d) select(d, false); });
        pins = root.selectAll('.pin').data(DATA).enter().append('g')
            .attr('class', function (d) { return 'pin' + (d.type === 'sovereign' ? ' sov' : ''); })
            .attr('transform', function (d) { var p = proj(d.at); return 'translate(' + p[0] + ',' + p[1] + ')'; })
            .on('mousemove', function (ev, d) { if (on(d)) tip(ev, d); })
            .on('mouseleave', hideTip)
            .on('click', function (ev, d) { select(d, false); });
        pins.append('circle').attr('class', 'halo').attr('r', 9);
        pins.append('circle').attr('class', 'core').attr('r', 3.2);
        zoom = d3.zoom().scaleExtent([1, 8]).translateExtent([[0, 0], [W, H]])
            .filter(function (ev) {
                if (ev.type === 'wheel') return ev.ctrlKey || ev.metaKey;
                if (ev.type === 'touchstart') return ev.touches.length > 1;
                return !ev.button;
            })
            .on('zoom', function (ev) {
                root.attr('transform', ev.transform);
                var k = ev.transform.k;
                pins.select('.halo').attr('r', 9 / k); pins.select('.core').attr('r', 3.2 / Math.sqrt(k));
            });
        svg.call(zoom).on('dblclick.zoom', null);
        $('zin').onclick = function () { svg.transition().duration(300).call(zoom.scaleBy, 1.6); };
        $('zout').onclick = function () { svg.transition().duration(300).call(zoom.scaleBy, 1 / 1.6); };
        $('zreset').onclick = function () { state.active = null; svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity); render(); };
        render();
    }
    function tip(ev, d) {
        var t = $('tip'), r = $('stage').getBoundingClientRect();
        t.innerHTML = '<b>' + esc(d.name) + '</b><span>' + d.year + ' · ' + TYPE[d.type] + '</span>';
        t.style.left = (ev.clientX - r.left) + 'px'; t.style.top = (ev.clientY - r.top) + 'px'; t.style.opacity = 1;
    }
    function hideTip() { $('tip').style.opacity = 0; }
    function select(d, fly) {
        state.active = d;
        if (d.year > state.year) setYear(d.year); else render();
        if (svg && fly) {
            var p = proj(d.at), k = 3.2;
            svg.transition().duration(reduce ? 0 : 750).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - p[0] * k, H / 2 - p[1] * k).scale(k));
        }
    }

    // ---- state to screen ----
    function render() {
        var n = 0;
        DATA.forEach(function (d) {
            var lit = on(d); if (lit) n++;
            d.row.classList.toggle('off', !lit);
            d.row.classList.toggle('active', state.active === d); d.row.setAttribute('aria-pressed', state.active === d);
        });
        $('count').textContent = n;
        $('count-label').textContent = (n === 1 ? 'country' : 'countries') + ' live by ' + state.year;
        $('year').textContent = state.year; $('range').value = state.year;
        detail();
        if (!svg) return;
        paths.classed('lit', function (f) { var d = byName.get(f.properties.name); return !!d && on(d); })
             .classed('active', function (f) { var d = byName.get(f.properties.name); return !!d && d === state.active; });
        pins.classed('lit', on).classed('new', function (d) { return on(d) && d.year === state.year && state.prev < state.year; });
    }
    function setYear(y) { state.prev = state.year; state.year = y; render(); }

    $('range').addEventListener('input', function () { stop(); setYear(+this.value); });
    document.querySelectorAll('.chip').forEach(function (c) {
        c.addEventListener('click', function () {
            state.filter = c.dataset.f;
            document.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c); });
            render();
        });
    });
    var timer = null;
    function stop() { if (timer) { clearInterval(timer); timer = null; } $('play').textContent = 'Play'; $('play').setAttribute('aria-label', 'Play the rollout'); }
    function play() {
        state.active = null; state.year = MIN - 1; setYear(MIN);
        $('play').textContent = 'Pause'; $('play').setAttribute('aria-label', 'Pause');
        timer = setInterval(function () { if (state.year >= MAX) { stop(); return; } setYear(state.year + 1); }, 850);
    }
    $('play').addEventListener('click', function () { if (timer) stop(); else play(); });

    render();
    if (window.d3 && window.topojson) {
        d3.json('assets/data/countries-110m.json').then(function (w) {
            build(w);
            if (!reduce) play();
        }).catch(function () { $('stage').insertAdjacentHTML('beforeend', '<p class="note" style="padding:0 18px 18px">The map did not load. The list shows the same launches.</p>'); });
    }
})();
