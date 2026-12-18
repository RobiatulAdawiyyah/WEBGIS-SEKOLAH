(function() {
    if (typeof map === 'undefined' || typeof features_namakab_0 === 'undefined') {
        return;
    }

    var currentSlide = window.MAP_MODE === 'rasio' ? 'rasio' : 'sig';
    var mainThematicLayers = [lyr_namakab_0, lyr_kepadatan_0, lyr_jumlah_0].filter(Boolean);
    var lastSigLayer = lyr_namakab_0 || mainThematicLayers[0];

    var selectedOverlay = new ol.layer.Vector({
        map: map,
        source: new ol.source.Vector({
            features: new ol.Collection(),
            useSpatialIndex: false
        }),
        style: new ol.style.Style({
            stroke: new ol.style.Stroke({
                color: '#06BBCC',
                width: 3
            }),
            fill: new ol.style.Fill({
                color: 'rgba(6, 187, 204, 0.16)'
            })
        })
    });

    function formatIdInt(val) {
        return Number(val || 0).toLocaleString('id-ID');
    }

    function stopMapEvents(el) {
        ['mousedown', 'pointerdown', 'touchstart', 'wheel', 'dblclick'].forEach(function(evtName) {
            el.addEventListener(evtName, function(e) {
                e.stopPropagation();
            });
        });
    }

    function createFilterControl() {
        var wrapper = document.createElement('div');
        wrapper.className = 'sig-map-control sig-filter-box ol-unselectable';

        var label = document.createElement('label');
        label.className = 'sig-control-title';
        label.setAttribute('for', 'sig-filter-wilayah');
        label.textContent = 'Filter Nama Wilayah';
        wrapper.appendChild(label);

        var row = document.createElement('div');
        row.className = 'sig-filter-row';

        var select = document.createElement('select');
        select.id = 'sig-filter-wilayah';
        select.className = 'sig-filter-select';

        var defaultOpt = document.createElement('option');
        defaultOpt.value = '';
        defaultOpt.textContent = 'Semua Kabupaten / Kota (35)';
        select.appendChild(defaultOpt);

        var sortedByName = features_namakab_0.slice().sort(function(a, b) {
            return String(a.get('nama_resmi') || '').localeCompare(String(b.get('nama_resmi') || ''));
        });

        var featureByRawName = {};
        sortedByName.forEach(function(feat) {
            var rawName = String(feat.get('WADMKK') || '').trim();
            var officialName = String(feat.get('nama_resmi') || rawName);
            featureByRawName[rawName] = feat;

            var opt = document.createElement('option');
            opt.value = rawName;
            opt.textContent = officialName;
            select.appendChild(opt);
        });

        var resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'sig-reset-btn';
        resetBtn.textContent = 'Reset';
        resetBtn.title = 'Tampilkan seluruh Provinsi Jawa Tengah';

        row.appendChild(select);
        row.appendChild(resetBtn);
        wrapper.appendChild(row);

        var infoBox = document.createElement('div');
        infoBox.className = 'sig-filter-info';
        infoBox.style.display = 'none';
        wrapper.appendChild(infoBox);

        function renderSelectedInfo(feat) {
            if (!feat) {
                infoBox.style.display = 'none';
                infoBox.innerHTML = '';
                return;
            }
            var officialName = feat.get('nama_resmi');
            var schools = feat.get('jumlah_sek');
            var density = feat.get('pemadatan');
            var ratioText = feat.get('rasio_text');
            var rank = feat.get('peringkat_wilayah');
            var tierNum = feat.get('kelompok_peringkat');
            var tierName = feat.get('kategori_rasio');

            if (currentSlide === 'rasio') {
                infoBox.innerHTML =
                    '<div class="sig-info-name">' + officialName + '</div>' +
                    '<div class="sig-info-grid">' +
                    '<span>Rasio: <strong>' + ratioText + '</strong></span>' +
                    '<span>Peringkat: <strong>#' + rank + '</strong> (' + tierName + ')</span>' +
                    '<span>Sekolah: <strong>' + formatIdInt(schools) + '</strong></span>' +
                    '<span>Kepadatan: <strong>' + formatIdInt(density) + '/km²</strong></span>' +
                    '</div>';
            } else {
                infoBox.innerHTML =
                    '<div class="sig-info-name">' + officialName + '</div>' +
                    '<div class="sig-info-grid">' +
                    '<span>Sekolah: <strong>' + formatIdInt(schools) + '</strong></span>' +
                    '<span>Kepadatan: <strong>' + formatIdInt(density) + '/km²</strong></span>' +
                    '<span>Rasio: <strong>' + ratioText + '</strong></span>' +
                    '<span>Peringkat: <strong>#' + rank + '</strong> (Kel. ' + tierNum + ')</span>' +
                    '</div>';
            }
            infoBox.style.display = 'block';
        }

        function selectDistrict(rawName) {
            selectedOverlay.getSource().clear();
            if (!rawName || !featureByRawName[rawName]) {
                select.value = '';
                renderSelectedInfo(null);
                if (typeof fitInitialMapExtent === 'function') {
                    fitInitialMapExtent();
                }
                return;
            }

            select.value = rawName;
            var feat = featureByRawName[rawName];
            selectedOverlay.getSource().addFeature(feat);

            var geom = feat.getGeometry();
            if (geom) {
                map.getView().fit(geom.getExtent(), {
                    size: map.getSize(),
                    padding: [55, 55, 55, 55],
                    duration: 450,
                    maxZoom: 11
                });
            }

            renderSelectedInfo(feat);
        }

        select.addEventListener('change', function() {
            selectDistrict(this.value);
        });

        resetBtn.addEventListener('click', function() {
            selectDistrict('');
        });

        window.selectMapDistrict = selectDistrict;
        window.refreshMapFilterInfo = function() {
            var val = select.value;
            if (val && featureByRawName[val]) {
                renderSelectedInfo(featureByRawName[val]);
            }
        };
        return wrapper;
    }

    function createRatioLegendControl() {
        var box = document.createElement('div');
        box.className = 'sig-map-control sig-legend-box sig-legend-rasio ol-unselectable';
        box.style.display = currentSlide === 'rasio' ? 'block' : 'none';

        var header = document.createElement('div');
        header.className = 'sig-legend-header';

        var titleWrap = document.createElement('div');
        var title = document.createElement('div');
        title.className = 'sig-control-title';
        title.textContent = 'Legenda Peringkat Rasio';
        var subtitle = document.createElement('div');
        subtitle.className = 'sig-legend-sub';
        subtitle.textContent = 'Rumus: (Sekolah ÷ Kepadatan) × 1.000';
        titleWrap.appendChild(title);
        titleWrap.appendChild(subtitle);

        var toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'sig-legend-toggle';
        toggleBtn.textContent = 'Sembunyikan';
        header.appendChild(titleWrap);
        header.appendChild(toggleBtn);
        box.appendChild(header);

        var body = document.createElement('div');
        body.className = 'sig-legend-body';

        if (typeof RATIO_RANK_TIERS !== 'undefined') {
            var list = document.createElement('div');
            list.className = 'sig-legend-items';
            RATIO_RANK_TIERS.forEach(function(tier) {
                var item = document.createElement('div');
                item.className = 'sig-legend-item';

                var swatch = document.createElement('span');
                swatch.className = 'sig-swatch';
                swatch.style.backgroundColor = tier.hex;

                var text = document.createElement('div');
                text.className = 'sig-legend-text';
                text.innerHTML =
                    '<strong>' + tier.label + '</strong>' +
                    '<span>Wilayah ' + tier.rankRange + ' &bull; Rasio: ' + tier.rangeText + '</span>';

                item.appendChild(swatch);
                item.appendChild(text);
                list.appendChild(item);
            });
            body.appendChild(list);
        }

        if (window.RATIO_RANKED_DISTRICTS && window.RATIO_RANKED_DISTRICTS.length) {
            var rankToggle = document.createElement('button');
            rankToggle.type = 'button';
            rankToggle.className = 'sig-rank-list-btn';
            rankToggle.textContent = 'Lihat Urutan Peringkat 1–35';

            var rankList = document.createElement('div');
            rankList.className = 'sig-rank-list';
            rankList.style.display = 'none';

            window.RATIO_RANKED_DISTRICTS.forEach(function(entry) {
                var tier = RATIO_RANK_TIERS[entry.tier - 1] || RATIO_RANK_TIERS[4];
                var row = document.createElement('button');
                row.type = 'button';
                row.className = 'sig-rank-row';
                row.innerHTML =
                    '<span class="sig-rank-num">#' + entry.rank + '</span>' +
                    '<span class="sig-swatch-sm" style="background:' + tier.hex + '"></span>' +
                    '<span class="sig-rank-name">' + entry.officialName + '</span>' +
                    '<span class="sig-rank-val">' + entry.ratioText + '</span>';
                row.addEventListener('click', function() {
                    if (typeof window.selectMapDistrict === 'function') {
                        window.selectMapDistrict(entry.rawName);
                    }
                });
                rankList.appendChild(row);
            });

            rankToggle.addEventListener('click', function() {
                var isHidden = rankList.style.display === 'none';
                rankList.style.display = isHidden ? 'block' : 'none';
                rankToggle.textContent = isHidden ? 'Tutup Urutan Peringkat' : 'Lihat Urutan Peringkat 1–35';
            });

            body.appendChild(rankToggle);
            body.appendChild(rankList);
        }

        box.appendChild(body);

        toggleBtn.addEventListener('click', function() {
            var isHidden = body.style.display === 'none';
            body.style.display = isHidden ? 'block' : 'none';
            toggleBtn.textContent = isHidden ? 'Sembunyikan' : 'Tampilkan';
        });

        return box;
    }

    function createMainLegendControl() {
        var box = document.createElement('div');
        box.className = 'sig-map-control sig-legend-box ol-unselectable';

        function renderMainLegend() {
            if (currentSlide !== 'sig') {
                box.style.display = 'none';
                return;
            }
            var showDensity = typeof lyr_kepadatan_0 !== 'undefined' && lyr_kepadatan_0.getVisible();
            var showSchools = typeof lyr_jumlah_0 !== 'undefined' && lyr_jumlah_0.getVisible();

            if (!showDensity && !showSchools) {
                box.style.display = 'none';
                return;
            }

            box.style.display = 'block';
            var html = '';
            if (showDensity) {
                html += '<div class="sig-control-title" style="margin-bottom:6px;">Legenda Kepadatan Penduduk</div>' +
                    '<div class="sig-legend-items">' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#08306b"></span><div class="sig-legend-text"><strong>Sangat Padat</strong><span>9.168 – 11.343 jiwa/km²</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#2879b9"></span><div class="sig-legend-text"><strong>Padat</strong><span>6.994 – 9.168 jiwa/km²</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#73b3d8"></span><div class="sig-legend-text"><strong>Sedang</strong><span>4.819 – 6.994 jiwa/km²</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#c8ddf0"></span><div class="sig-legend-text"><strong>Rendah</strong><span>2.645 – 4.819 jiwa/km²</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#f7fbff"></span><div class="sig-legend-text"><strong>Sangat Rendah</strong><span>470 – 2.645 jiwa/km²</span></div></div>' +
                    '</div>';
            }
            if (showSchools) {
                if (showDensity) {
                    html += '<hr style="margin:8px 0;border-color:#e5e7eb;">';
                }
                html += '<div class="sig-control-title" style="margin-bottom:6px;">Legenda Jumlah Sekolah</div>' +
                    '<div class="sig-legend-items">' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#08306b"></span><div class="sig-legend-text"><strong>Sangat Banyak</strong><span>161 – 192 sekolah</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#2879b9"></span><div class="sig-legend-text"><strong>Banyak</strong><span>128 – 160 sekolah</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#73b3d8"></span><div class="sig-legend-text"><strong>Sedang</strong><span>96 – 127 sekolah</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#c8ddf0"></span><div class="sig-legend-text"><strong>Sedikit</strong><span>63 – 95 sekolah</span></div></div>' +
                    '<div class="sig-legend-item"><span class="sig-swatch" style="background:#f7fbff"></span><div class="sig-legend-text"><strong>Sangat Sedikit</strong><span>30 – 62 sekolah</span></div></div>' +
                    '</div>';
            }
            box.innerHTML = html;
        }

        // Pastikan 3 layer Slide 1 saling eksklusif agar tidak saling menutupi
        var isSwitchingLayer = false;
        mainThematicLayers.forEach(function(activeLyr) {
            activeLyr.on('change:visible', function() {
                if (isSwitchingLayer) {
                    return;
                }
                if (activeLyr.getVisible()) {
                    lastSigLayer = activeLyr;
                    isSwitchingLayer = true;
                    mainThematicLayers.forEach(function(otherLyr) {
                        if (otherLyr !== activeLyr && otherLyr.getVisible()) {
                            otherLyr.setVisible(false);
                        }
                    });
                    isSwitchingLayer = false;
                }
                renderMainLegend();
                if (window.sigLayerSwitcher && typeof window.sigLayerSwitcher.renderPanel === 'function') {
                    window.sigLayerSwitcher.renderPanel();
                }
            });
        });

        box.refreshLegend = renderMainLegend;
        renderMainLegend();
        return box;
    }

    function createStandaloneSlideBar() {
        var bar = document.createElement('div');
        bar.className = 'sig-map-control sig-standalone-slides ol-unselectable';
        bar.innerHTML =
            '<button type="button" class="sig-slide-pill active" data-slide="sig">Slide 1: Peta SIG</button>' +
            '<button type="button" class="sig-slide-pill" data-slide="rasio">Slide 2: Peta Rasio</button>';

        bar.querySelectorAll('.sig-slide-pill').forEach(function(btn) {
            btn.addEventListener('click', function() {
                window.setMapSlide(this.getAttribute('data-slide'));
            });
        });
        return bar;
    }

    var mapEl = document.getElementById('map');
    var mainLegendCtrl = null;
    var ratioLegendCtrl = null;
    var standaloneBar = null;

    if (mapEl) {
        var filterCtrl = createFilterControl();
        stopMapEvents(filterCtrl);
        mapEl.appendChild(filterCtrl);

        mainLegendCtrl = createMainLegendControl();
        stopMapEvents(mainLegendCtrl);
        mapEl.appendChild(mainLegendCtrl);

        ratioLegendCtrl = createRatioLegendControl();
        stopMapEvents(ratioLegendCtrl);
        mapEl.appendChild(ratioLegendCtrl);

        if (window.self === window.top) {
            standaloneBar = createStandaloneSlideBar();
            stopMapEvents(standaloneBar);
            mapEl.appendChild(standaloneBar);
        }
    }

    window.setMapSlide = function(slideName) {
        var targetSlide = slideName === 'rasio' ? 'rasio' : 'sig';
        currentSlide = targetSlide;

        var layerSwitcherEl = mapEl ? mapEl.querySelector('.layer-switcher') : null;
        var popupEl = document.getElementById('popup');
        if (popupEl) {
            popupEl.style.display = 'none';
        }

        if (targetSlide === 'rasio') {
            mainThematicLayers.forEach(function(lyr) {
                if (lyr.getVisible()) {
                    lastSigLayer = lyr;
                    lyr.setVisible(false);
                }
            });
            if (typeof lyr_rasio_0 !== 'undefined') {
                lyr_rasio_0.setVisible(true);
            }
            if (layerSwitcherEl) {
                layerSwitcherEl.style.display = 'none';
            }
            if (mainLegendCtrl) {
                mainLegendCtrl.style.display = 'none';
            }
            if (ratioLegendCtrl) {
                ratioLegendCtrl.style.display = 'block';
            }
        } else {
            if (typeof lyr_rasio_0 !== 'undefined') {
                lyr_rasio_0.setVisible(false);
            }
            var layerToRestore = lastSigLayer || mainThematicLayers[0];
            mainThematicLayers.forEach(function(lyr) {
                lyr.setVisible(lyr === layerToRestore);
            });
            if (layerSwitcherEl) {
                layerSwitcherEl.style.display = 'block';
            }
            if (window.sigLayerSwitcher && typeof window.sigLayerSwitcher.renderPanel === 'function') {
                window.sigLayerSwitcher.renderPanel();
            }
            if (ratioLegendCtrl) {
                ratioLegendCtrl.style.display = 'none';
            }
            if (mainLegendCtrl && typeof mainLegendCtrl.refreshLegend === 'function') {
                mainLegendCtrl.refreshLegend();
            }
        }

        if (standaloneBar) {
            standaloneBar.querySelectorAll('.sig-slide-pill').forEach(function(btn) {
                btn.classList.toggle('active', btn.getAttribute('data-slide') === targetSlide);
            });
        }

        if (typeof window.refreshMapFilterInfo === 'function') {
            window.refreshMapFilterInfo();
        }
        map.updateSize();
    };

    window.addEventListener('message', function(event) {
        if (event && event.data && event.data.type === 'setMapSlide') {
            window.setMapSlide(event.data.slide);
        }
    });

    // Support URL hash/query if opened directly
    if (window.location.search.indexOf('slide=rasio') !== -1) {
        window.setMapSlide('rasio');
    }

    window.addEventListener('resize', function() {
        map.updateSize();
    });
})();
