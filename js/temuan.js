/* Informasi interaktif dari artikel: Cek Wilayah + grafik 10 wilayah.
   Data dibaca dari tabel #tabel-data-wilayah agar selalu sinkron. */
(function () {
    'use strict';

    var table = document.getElementById('tabel-data-wilayah');
    var select = document.getElementById('explorer-select');
    var result = document.getElementById('explorer-result');
    var chart = document.getElementById('metric-chart');
    var caption = document.getElementById('metric-caption');
    if (!table || !select || !result || !chart) { return; }

    function toInt(t) { return parseInt(t.replace(/\./g, ''), 10); }
    function toRatio(t) { return parseFloat(t.replace(/\./g, '').replace(',', '.')); }
    function fmt(n, d) {
        return n.toLocaleString('id-ID', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
    }

    var data = [];
    Array.prototype.forEach.call(table.querySelectorAll('tbody tr'), function (tr) {
        var td = tr.querySelectorAll('td');
        data.push({
            key: tr.getAttribute('data-wilayah'),
            name: tr.getAttribute('data-name'),
            short: tr.getAttribute('data-name').replace(/^Kabupaten /, ''),
            rank: parseInt(tr.getAttribute('data-rank'), 10),
            density: toInt(td[3].textContent),
            schools: toInt(td[4].textContent),
            ratio: toRatio(td[5].textContent)
        });
    });
    if (!data.length) { return; }

    var avgRatio = data.reduce(function (s, d) { return s + d.ratio; }, 0) / data.length;
    var maxRatio = Math.max.apply(null, data.map(function (d) { return d.ratio; }));
    var byKey = {};
    data.forEach(function (d) { byKey[d.key] = d; });

    var top10 = data.slice().sort(function (a, b) {
        return b.schools - a.schools || b.ratio - a.ratio;
    }).slice(0, 10);

    var metrics = {
        schools: { label: 'Jumlah sekolah', digits: 0, caption: 'Kota Semarang memiliki sekolah terbanyak (192), diikuti Demak (170) dan Brebes (154).' },
        density: { label: 'Kepadatan', digits: 0, caption: 'Satuan: jiwa/km². Kepadatan Kota Semarang (4.691) jauh di atas sembilan wilayah lainnya.' },
        ratio: { label: 'Rasio', digits: 2, caption: 'Rasio = (sekolah ÷ kepadatan) × 1.000. Kota Semarang terendah (40,93); Grobogan tertinggi (174,37).' }
    };
    var currentMetric = 'schools';
    var selectedKey = 'Kota Semarang';

    /* Dropdown */
    var opts = data.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'id'); });
    select.innerHTML = opts.map(function (d) {
        return '<option value="' + d.key + '">' + d.name + '</option>';
    }).join('');

    function interpretation(d) {
        if (d.rank <= 7) {
            return 'Jumlah sekolahnya relatif banyak dibanding kepadatan penduduknya (rasio tinggi).';
        }
        if (d.rank >= 29) {
            return 'Jumlah sekolahnya relatif sedikit dibanding kepadatan penduduknya (rasio rendah). Artikel menyarankan kebutuhan tambahan tetap dikaji dengan data usia sekolah, kapasitas, dan akses.';
        }
        return 'Rasio berada di kisaran menengah di antara 35 kabupaten/kota.';
    }

    function renderExplorer() {
        var d = byKey[selectedKey];
        if (!d) { return; }
        var fill = Math.min(100, d.ratio / maxRatio * 100);
        var avg = avgRatio / maxRatio * 100;
        result.innerHTML =
            '<div class="explorer-name">' + d.name + '</div>' +
            '<div class="explorer-stats">' +
              '<div class="explorer-stat"><b>' + fmt(d.density) + '</b><span>jiwa/km²</span></div>' +
              '<div class="explorer-stat"><b>' + fmt(d.schools) + '</b><span>sekolah</span></div>' +
              '<div class="explorer-stat"><b>#' + d.rank + '</b><span>peringkat rasio</span></div>' +
            '</div>' +
            '<div class="small fw-semibold text-dark">Rasio: ' + fmt(d.ratio, 2) + ' sekolah per 1.000 jiwa/km²</div>' +
            '<div class="ratio-meter" role="img" aria-label="Rasio ' + fmt(d.ratio, 2) + ', rata-rata ' + fmt(avgRatio, 2) + '">' +
              '<div class="ratio-meter-fill" style="width:' + fill + '%"></div>' +
              '<div class="ratio-meter-avg" style="left:' + avg + '%"></div>' +
            '</div>' +
            '<div class="ratio-meter-legend"><span>0</span><span>garis hitam: rata-rata 35 wilayah (' + fmt(avgRatio, 2) + ')</span><span>' + fmt(maxRatio, 0) + '</span></div>' +
            '<p class="explorer-text">' + interpretation(d) + '</p>';
    }

    function renderChart() {
        var max = Math.max.apply(null, top10.map(function (d) { return d[currentMetric]; }));
        var m = metrics[currentMetric];
        chart.innerHTML = top10.map(function (d) {
            var w = d[currentMetric] / max * 100;
            return '<button type="button" class="metric-row' + (d.key === selectedKey ? ' selected' : '') + '" data-region="' + d.key + '">' +
                '<span>' + d.short + '</span>' +
                '<span class="metric-track"><span class="metric-bar" style="width:' + w + '%;display:block"></span></span>' +
                '<span class="metric-val">' + fmt(d[currentMetric], m.digits) + '</span></button>';
        }).join('');
        caption.textContent = m.caption;
    }

    function select_(key, scroll) {
        if (!byKey[key]) { return; }
        selectedKey = key;
        select.value = key;
        renderExplorer();
        Array.prototype.forEach.call(chart.querySelectorAll('.metric-row'), function (b) {
            b.classList.toggle('selected', b.getAttribute('data-region') === key);
        });
        if (scroll) {
            var card = document.getElementById('explorer-result');
            if (card && card.getBoundingClientRect().top > window.innerHeight * 0.8) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }

    select.addEventListener('change', function () { select_(select.value); });

    chart.addEventListener('click', function (e) {
        var b = e.target.closest('.metric-row');
        if (b) { select_(b.getAttribute('data-region')); }
    });

    document.querySelectorAll('.finding-card').forEach(function (c) {
        c.addEventListener('click', function () { select_(c.getAttribute('data-region'), true); });
    });

    document.querySelectorAll('.metric-btn').forEach(function (b) {
        b.addEventListener('click', function () {
            currentMetric = b.getAttribute('data-metric');
            document.querySelectorAll('.metric-btn').forEach(function (x) {
                var on = x === b;
                x.classList.toggle('active', on);
                x.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            renderChart();
        });
    });

    renderChart();
    select_(selectedKey);
})();
