var wms_layers = [];

var lyr_osm_de = new ol.layer.Tile({
    'title': 'OSM DE (Default)',
    'type': 'base',
    'visible': true,
    source: new ol.source.XYZ({
        url: 'https://tile.openstreetmap.de/tiles/osmde/{z}/{x}/{y}.png',
        attributions: [new ol.Attribution({html: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>'})]
    })
});

var lyr_esri_topo = new ol.layer.Tile({
    'title': 'Esri World Topo',
    'type': 'base',
    'visible': false,
    source: new ol.source.XYZ({
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        attributions: [new ol.Attribution({html: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'})]
    })
});

var lyr_esri_gray = new ol.layer.Tile({
    'title': 'Esri Light Gray',
    'type': 'base',
    'visible': false,
    source: new ol.source.XYZ({
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        attributions: [new ol.Attribution({html: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'})]
    })
});

var baseLayer = new ol.layer.Group({
    'title': 'Peta Dasar',
    layers: [lyr_esri_gray, lyr_esri_topo, lyr_osm_de]
});

var format_namakab_0 = new ol.format.GeoJSON();
var features_namakab_0 = format_namakab_0.readFeatures(json_namakab_0, {
    dataProjection: 'EPSG:4326',
    featureProjection: 'EPSG:3857'
});

function formatDecimalId(val) {
    return Number(val).toFixed(2).replace('.', ',');
}

function getOfficialDistrictName(rawName) {
    var name = String(rawName || '').trim();
    if (!name) {
        return '';
    }
    if (name.indexOf('Kota ') === 0) {
        return name;
    }
    return 'Kabupaten ' + name;
}

// Hitung rasio = (jumlah sekolah / kepadatan penduduk) * 1.000 dan urutkan peringkat 1..35
var rankedItems = [];
for (var idx = 0; idx < features_namakab_0.length; idx++) {
    var feat = features_namakab_0[idx];
    var rawName = String(feat.get('WADMKK') || '').trim();
    var schools = Number(feat.get('jumlah_sek')) || 0;
    var density = Number(feat.get('pemadatan')) || 0;
    var ratioVal = density > 0 ? (schools / density) * 1000 : 0;

    feat.set('nama_resmi', getOfficialDistrictName(rawName));
    feat.set('rasio', ratioVal);
    feat.set('rasio_text', formatDecimalId(ratioVal));

    rankedItems.push({
        feature: feat,
        rawName: rawName,
        officialName: getOfficialDistrictName(rawName),
        schools: schools,
        density: density,
        ratio: ratioVal,
        ratioText: formatDecimalId(ratioVal)
    });
}

rankedItems.sort(function(a, b) {
    if (b.ratio !== a.ratio) {
        return b.ratio - a.ratio;
    }
    return a.officialName.localeCompare(b.officialName);
});

var tierNames = ['Sangat Tinggi', 'Tinggi', 'Sedang', 'Rendah', 'Sangat Rendah'];
for (var r = 0; r < rankedItems.length; r++) {
    var rankNum = r + 1;
    var tierNum = Math.min(5, Math.floor(r / 7) + 1);
    var tierName = tierNames[tierNum - 1];
    var item = rankedItems[r];

    item.rank = rankNum;
    item.tier = tierNum;
    item.tierName = tierName;

    item.feature.set('peringkat_wilayah', rankNum);
    item.feature.set('kelompok_peringkat', tierNum);
    item.feature.set('kategori_rasio', tierName);
    item.feature.set('peringkat_text', '#' + rankNum + ' dari ' + rankedItems.length + ' (Kelompok Peringkat ' + tierNum + ' - ' + tierName + ')');
}

window.RATIO_RANKED_DISTRICTS = rankedItems;

var jsonSource_namakab_0 = new ol.source.Vector({
    attributions: [new ol.Attribution({html: '<a href=""></a>'})]
});
jsonSource_namakab_0.addFeatures(features_namakab_0);

var lyr_namakab_0 = new ol.layer.Vector({
    declutter: true,
    source: jsonSource_namakab_0,
    style: style_namakab_0,
    title: 'Peta Wilayah Kabupaten/Kota'
});

var lyr_kepadatan_0 = new ol.layer.Vector({
    declutter: true,
    source: jsonSource_namakab_0,
    style: style_kepadatan_0,
    title: 'Peta Kepadatan Penduduk'
});

var lyr_jumlah_0 = new ol.layer.Vector({
    declutter: true,
    source: jsonSource_namakab_0,
    style: style_jumlah_0,
    title: 'Peta Jumlah Fasilitas Pendidikan'
});

var lyr_rasio_0 = new ol.layer.Vector({
    declutter: true,
    source: jsonSource_namakab_0,
    style: style_rasio_0,
    title: ''
});

// Default: Slide 1 (Peta SIG) aktif, Slide 2 (Peta Rasio) nonaktif
lyr_namakab_0.setVisible(true);
lyr_kepadatan_0.setVisible(false);
lyr_jumlah_0.setVisible(false);
lyr_rasio_0.setVisible(false);

var layersList = [baseLayer, lyr_jumlah_0, lyr_kepadatan_0, lyr_namakab_0, lyr_rasio_0];

var commonAliases = {
    'nama_resmi': 'Wilayah',
    'jumlah_sek': 'Jumlah Sekolah',
    'pemadatan': 'Kepadatan Penduduk (/km²)',
    'rasio_text': 'Rasio Sekolah (×1.000)',
    'peringkat_text': 'Peringkat Rasio'
};

var commonImages = {
    'WADMKK': 'Hidden',
    'nama_resmi': 'TextEdit',
    'jumlah_sek': 'TextEdit',
    'pemadatan': 'TextEdit',
    'rasio': 'Hidden',
    'rasio_text': 'TextEdit',
    'peringkat_wilayah': 'Hidden',
    'kelompok_peringkat': 'Hidden',
    'kategori_rasio': 'Hidden',
    'peringkat_text': 'TextEdit'
};

var commonLabels = {
    'nama_resmi': 'inline label',
    'jumlah_sek': 'inline label',
    'pemadatan': 'inline label',
    'rasio_text': 'inline label',
    'peringkat_text': 'inline label'
};

[lyr_namakab_0, lyr_kepadatan_0, lyr_jumlah_0, lyr_rasio_0].forEach(function(lyr) {
    lyr.set('fieldAliases', commonAliases);
    lyr.set('fieldImages', commonImages);
    lyr.set('fieldLabels', commonLabels);
    lyr.on('precompose', function(evt) {
        evt.context.globalCompositeOperation = 'normal';
    });
});
