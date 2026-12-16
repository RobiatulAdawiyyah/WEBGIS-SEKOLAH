var wms_layers = [];
var baseLayer = new ol.layer.Group({
    'title': '',
    layers: [
new ol.layer.Tile({
    'title': 'OSM DE',
    'type': 'base',
    source: new ol.source.XYZ({
        url: 'http://tile.openstreetmap.de/tiles/osmde/{z}/{x}/{y}.png',
        attributions: [new ol.Attribution({html: '&copy; <a href="http://openstreetmap.org">OpenStreetMap</a> contributors,<a href="http://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>'})]
    })
})
]
});
var format_namakab_0 = new ol.format.GeoJSON();
var features_namakab_0 = format_namakab_0.readFeatures(json_namakab_0, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_namakab_0 = new ol.source.Vector({
    attributions: [new ol.Attribution({html: '<a href=""></a>'})],
});
jsonSource_namakab_0.addFeatures(features_namakab_0);var lyr_namakab_0 = new ol.layer.Vector({
                declutter: true,
                source:jsonSource_namakab_0, 
                style: style_namakab_0,
    title: 'nama.kab<br />\
    <img src="styles/legend/namakab_0_0.png" /> Banjarnegara<br />\
    <img src="styles/legend/namakab_0_1.png" /> Banyumas<br />\
    <img src="styles/legend/namakab_0_2.png" /> Batang<br />\
    <img src="styles/legend/namakab_0_3.png" /> Blora<br />\
    <img src="styles/legend/namakab_0_4.png" /> Boyolali<br />\
    <img src="styles/legend/namakab_0_5.png" /> Brebes<br />\
    <img src="styles/legend/namakab_0_6.png" /> Cilacap<br />\
    <img src="styles/legend/namakab_0_7.png" /> Demak<br />\
    <img src="styles/legend/namakab_0_8.png" /> Grobogan<br />\
    <img src="styles/legend/namakab_0_9.png" /> Jepara<br />\
    <img src="styles/legend/namakab_0_10.png" /> Karanganyar<br />\
    <img src="styles/legend/namakab_0_11.png" /> Kebumen<br />\
    <img src="styles/legend/namakab_0_12.png" /> Kendal<br />\
    <img src="styles/legend/namakab_0_13.png" /> Klaten<br />\
    <img src="styles/legend/namakab_0_14.png" /> Kota Magelang<br />\
    <img src="styles/legend/namakab_0_15.png" /> Kota Pekalongan<br />\
    <img src="styles/legend/namakab_0_16.png" /> Kota Salatiga<br />\
    <img src="styles/legend/namakab_0_17.png" /> Kota Semarang<br />\
    <img src="styles/legend/namakab_0_18.png" /> Kota Surakarta<br />\
    <img src="styles/legend/namakab_0_19.png" /> Kota Tegal<br />\
    <img src="styles/legend/namakab_0_20.png" /> Kudus<br />\
    <img src="styles/legend/namakab_0_21.png" /> Magelang<br />\
    <img src="styles/legend/namakab_0_22.png" /> Pati<br />\
    <img src="styles/legend/namakab_0_23.png" /> Pekalongan<br />\
    <img src="styles/legend/namakab_0_24.png" /> Pemalang<br />\
    <img src="styles/legend/namakab_0_25.png" /> Purbalingga<br />\
    <img src="styles/legend/namakab_0_26.png" /> Purworejo<br />\
    <img src="styles/legend/namakab_0_27.png" /> Rembang<br />\
    <img src="styles/legend/namakab_0_28.png" /> Semarang<br />\
    <img src="styles/legend/namakab_0_29.png" /> Sragen<br />\
    <img src="styles/legend/namakab_0_30.png" /> Sukoharjo<br />\
    <img src="styles/legend/namakab_0_31.png" /> Tegal<br />\
    <img src="styles/legend/namakab_0_32.png" /> Temanggung<br />\
    <img src="styles/legend/namakab_0_33.png" /> Wonogiri<br />\
    <img src="styles/legend/namakab_0_34.png" /> Wonosobo<br />\
    <img src="styles/legend/namakab_0_35.png" /> <br />'
        });

lyr_namakab_0.setVisible(true);
var layersList = [baseLayer,lyr_namakab_0];
lyr_namakab_0.set('fieldAliases', {'WADMKK': 'WADMKK', 'jumlah_sek': 'jumlah_sek', 'pemadatan': 'pemadatan', });
lyr_namakab_0.set('fieldImages', {'WADMKK': 'TextEdit', 'jumlah_sek': 'TextEdit', 'pemadatan': 'TextEdit', });
lyr_namakab_0.set('fieldLabels', {'WADMKK': 'inline label', 'jumlah_sek': 'inline label', 'pemadatan': 'inline label', });
lyr_namakab_0.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});