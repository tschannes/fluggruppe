(function () {
  'use strict';

  const container = document.getElementById('luftraumkarte');
  if (!container) return;

  const status = document.getElementById('luftraumkarte-status');
  const controls = container.parentElement.querySelector('.luftraumkarte__layers');
  const errors = new Set();
  let pending = 2;

  function updateStatus() {
    const messages = Array.from(errors);
    if (pending) messages.unshift('SHV-Daten werden geladen …');
    status.textContent = messages.join(' ');
  }

  if (!window.maplibregl) {
    status.textContent = 'Die Kartenbibliothek konnte nicht geladen werden. Bitte die offizielle SHV-Karte verwenden.';
    return;
  }

  let map;
  try {
    map = new maplibregl.Map({
      container: container,
      style: 'https://vectortiles.geo.admin.ch/styles/ch.swisstopo.lightbasemap.vt/style.json',
      center: [8.04, 46.36],
      zoom: 9.7,
      attributionControl: false
    });
  } catch (error) {
    console.error('Die Karte konnte nicht initialisiert werden:', error);
    status.textContent = 'Die Karte konnte nicht initialisiert werden. Bitte die offizielle SHV-Karte verwenden.';
    return;
  }

  map.addControl(new maplibregl.NavigationControl(), 'top-right');
  map.addControl(new maplibregl.AttributionControl({
    compact: true,
    customAttribution: 'Luftraumdaten © SHV/FSVL'
  }), 'bottom-right');

  map.on('error', function (event) {
    console.error('Fehler beim Laden der Karte:', event.error);
    errors.add('Die Karte oder einzelne Kartenebenen konnten nicht vollständig geladen werden. Bitte die offizielle SHV-Karte verwenden.');
    updateStatus();
  });

  map.on('load', function () {
    const rasterLayers = [
      ['wildruhezonen', 'ch.bafu.wrz-wildruhezonen_portal'],
      ['jagdbanngebiete', 'ch.bafu.schutzgebiete-aulav_jagdbanngebiete'],
      ['auen', 'ch.bafu.schutzgebiete-aulav_auen'],
      ['uebrige', 'ch.bafu.schutzgebiete-aulav_uebrige']
    ];
    const layerIds = {};

    rasterLayers.forEach(function (layer) {
      const id = layer[0];
      map.addSource(id, {
        type: 'raster',
        tiles: ['https://wmts.geo.admin.ch/1.0.0/' + layer[1] + '/default/current/3857/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© BAFU / geo.admin.ch'
      });
      map.addLayer({ id: id, type: 'raster', source: id, paint: { 'raster-opacity': 0.6 } });
      layerIds[id] = [id];
    });

    const datasets = [
      { id: 'airspaces', label: 'SHV-Lufträume', color: '#086b9b' },
      { id: 'wildlife', label: 'SHV-Wildschutzgebiete', color: '#b0214f' }
    ];
    datasets.forEach(function (dataset) {
      const fill = dataset.id + '-fill';
      const outline = dataset.id + '-outline';
      map.addSource(dataset.id, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });
      map.addLayer({
        id: fill, type: 'fill', source: dataset.id,
        paint: { 'fill-color': dataset.color, 'fill-opacity': 0.04 }
      });
      map.addLayer({
        id: outline, type: 'line', source: dataset.id,
        paint: { 'line-color': dataset.color, 'line-width': 1.5 }
      });
      layerIds[dataset.id] = [fill, outline];

      fetch('https://airspace.shv-fsvl.ch/api/v2/geojson/' + dataset.id)
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        })
        .then(function (data) {
          if (data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
            throw new Error('Ungültige GeoJSON-Daten');
          }
          map.getSource(dataset.id).setData(data);
        })
        .catch(function (error) {
          console.error(dataset.label + ' konnten nicht geladen werden:', error);
          errors.add(dataset.label + ' konnten nicht geladen werden. Bitte die offizielle SHV-Karte verwenden.');
        })
        .finally(function () {
          pending -= 1;
          updateStatus();
        });
    });

    controls.querySelectorAll('input[data-map-layer]').forEach(function (checkbox) {
      checkbox.addEventListener('change', function () {
        layerIds[checkbox.dataset.mapLayer].forEach(function (id) {
          map.setLayoutProperty(id, 'visibility', checkbox.checked ? 'visible' : 'none');
        });
      });
    });
    controls.disabled = false;

    map.on('click', function (event) {
      const features = map.queryRenderedFeatures(event.point, {
        layers: ['airspaces-fill', 'wildlife-fill']
      });
      if (!features.length) return;

      const content = document.createElement('div');
      const seen = new Set();
      features.forEach(function (feature) {
        const properties = feature.properties;
        const key = feature.source + ':' + properties.ID;
        if (seen.has(key)) return;
        seen.add(key);
        const item = document.createElement('div');
        item.textContent = [properties.Name, properties.ASType, properties.ASClass].filter(Boolean).join(' – ');
        content.appendChild(item);
      });
      const note = document.createElement('div');
      note.textContent = 'Details, Höhen und Aktivierungen in den offiziellen Unterlagen prüfen.';
      content.appendChild(note);
      new maplibregl.Popup().setLngLat(event.lngLat).setDOMContent(content).addTo(map);
    });
  });
})();
