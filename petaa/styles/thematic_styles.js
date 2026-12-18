var RATIO_RANK_TIERS = [
    {
        rank: 1,
        label: 'Peringkat 1 (Sangat Tinggi)',
        shortLabel: 'Sangat Tinggi',
        rankRange: '#1 - #7',
        min: 127.27,
        max: 200.00,
        rangeText: '127,27 - 200,00',
        fill: 'rgba(6, 78, 59, 0.92)',
        hex: '#064e3b'
    },
    {
        rank: 2,
        label: 'Peringkat 2 (Tinggi)',
        shortLabel: 'Tinggi',
        rankRange: '#8 - #14',
        min: 87.89,
        max: 111.38,
        rangeText: '87,89 - 111,38',
        fill: 'rgba(15, 118, 110, 0.90)',
        hex: '#0f766e'
    },
    {
        rank: 3,
        label: 'Peringkat 3 (Sedang)',
        shortLabel: 'Sedang',
        rankRange: '#15 - #21',
        min: 59.62,
        max: 86.27,
        rangeText: '59,62 - 86,27',
        fill: 'rgba(20, 184, 166, 0.88)',
        hex: '#14b8a6'
    },
    {
        rank: 4,
        label: 'Peringkat 4 (Rendah)',
        shortLabel: 'Rendah',
        rankRange: '#22 - #28',
        min: 40.93,
        max: 57.39,
        rangeText: '40,93 - 57,39',
        fill: 'rgba(94, 234, 212, 0.88)',
        hex: '#5eead4'
    },
    {
        rank: 5,
        label: 'Peringkat 5 (Sangat Rendah)',
        shortLabel: 'Sangat Rendah',
        rankRange: '#29 - #35',
        min: 4.23,
        max: 40.78,
        rangeText: '4,23 - 40,78',
        fill: 'rgba(204, 251, 241, 0.90)',
        hex: '#ccfbf1'
    }
];

function createThematicLabel(feature, labelText, isDarkBg) {
    if (!labelText) {
        return undefined;
    }
    return new ol.style.Text({
        font: "600 10.5px 'Heebo', 'Segoe UI', sans-serif",
        text: labelText,
        textBaseline: 'middle',
        textAlign: 'center',
        fill: new ol.style.Fill({
            color: isDarkBg ? '#ffffff' : '#0f172a'
        }),
        stroke: new ol.style.Stroke({
            color: isDarkBg ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.9)',
            width: 2.5
        })
    });
}

function style_kepadatan_0(feature, resolution) {
    var val = Number(feature.get('pemadatan')) || 0;
    var fillColor = 'rgba(247, 251, 255, 0.88)';
    var isDark = false;

    if (val > 9168.4) {
        fillColor = 'rgba(8, 48, 107, 0.90)';
        isDark = true;
    } else if (val > 6993.8) {
        fillColor = 'rgba(40, 121, 185, 0.88)';
        isDark = true;
    } else if (val > 4819.2) {
        fillColor = 'rgba(115, 179, 216, 0.88)';
    } else if (val > 2644.6) {
        fillColor = 'rgba(200, 221, 240, 0.88)';
    }

    var name = feature.get('WADMKK') ? String(feature.get('WADMKK')) : '';
    return [new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: 'rgba(15, 23, 42, 0.72)',
            width: 0.9
        }),
        fill: new ol.style.Fill({ color: fillColor }),
        text: createThematicLabel(feature, name, isDark)
    })];
}

function style_jumlah_0(feature, resolution) {
    var val = Number(feature.get('jumlah_sek')) || 0;
    var fillColor = 'rgba(247, 251, 255, 0.88)';
    var isDark = false;

    if (val >= 161) {
        fillColor = 'rgba(8, 48, 107, 0.90)';
        isDark = true;
    } else if (val >= 128) {
        fillColor = 'rgba(40, 121, 185, 0.88)';
        isDark = true;
    } else if (val >= 96) {
        fillColor = 'rgba(115, 179, 216, 0.88)';
    } else if (val >= 63) {
        fillColor = 'rgba(200, 221, 240, 0.88)';
    }

    var name = feature.get('WADMKK') ? String(feature.get('WADMKK')) : '';
    return [new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: 'rgba(15, 23, 42, 0.72)',
            width: 0.9
        }),
        fill: new ol.style.Fill({ color: fillColor }),
        text: createThematicLabel(feature, name, isDark)
    })];
}

function style_rasio_0(feature, resolution) {
    var tierIdx = Number(feature.get('kelompok_peringkat')) || 5;
    var tier = RATIO_RANK_TIERS[tierIdx - 1] || RATIO_RANK_TIERS[4];
    var isDark = tier.rank <= 2;

    var name = feature.get('WADMKK') ? String(feature.get('WADMKK')) : '';
    var rank = feature.get('peringkat_wilayah');
    var label = name;
    if (resolution < 420 && rank) {
        label = '#' + rank + ' ' + name;
    }

    return [new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: 'rgba(15, 23, 42, 0.78)',
            width: 1
        }),
        fill: new ol.style.Fill({
            color: tier.fill
        }),
        text: createThematicLabel(feature, label, isDark)
    })];
}
