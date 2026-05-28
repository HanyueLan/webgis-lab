import "./style.css";

import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-navigation";
import "@esri/calcite-components/components/calcite-navigation-logo";
import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-action-bar";
import "@esri/calcite-components/components/calcite-action";
import "@esri/calcite-components/components/calcite-panel";

import esriConfig from "@arcgis/core/config";
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import WMTSLayer from "@arcgis/core/layers/WMTSLayer";
import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";

import Search from "@arcgis/core/widgets/Search";
import LayerList from "@arcgis/core/widgets/LayerList";
import Legend from "@arcgis/core/widgets/Legend";
import Sketch from "@arcgis/core/widgets/Sketch";

import * as reactiveUtils from "@arcgis/core/core/reactiveUtils";
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine";

esriConfig.apiKey = "AAPTargOKjqVcNHgXT8hHpl1deg..8qdYbkF1n1jVhp_oCN4cZi5gaNMY9ohg6oL4Q_h5CSS8nZeKoI7S7FFFs8dcdGCoxkxyWx0fJEpAKtWxg2rSPCadaRHClsPimNYcmnS4V6UIACI7HTSMWzW3znrsY_Ud9uA7nTegnfreOAr7V-ju1ZuZTgJ57wUqoN3FzsBVYIyOFP8PnNwd_mPxTpJv1AURycIEoyYgUIlPyalxUCdk8fhEam4Sn697t15Zi8JSlrXI5mERt89FKxQuqTU.AT1_9OYPz72Q";

const map = new Map({
  basemap: "arcgis/dark-gray"
});

const view = new MapView({
  container: "viewDiv",
  map,
  center: [-100, 40],
  zoom: 4
});

const wmtsLayer = new WMTSLayer({
  url: "https://services.arcgisonline.com/arcgis/rest/services/World_Topo_Map/MapServer/WMTS",
  title: "WMTS 参考底图（半透明）",
  opacity: 0.35
});

const citiesLayer = new FeatureLayer({
  url: "https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/USA_Major_Cities_/FeatureServer/0",
  title: "美国主要城市",
  outFields: ["*"],
  renderer: {
    type: "class-breaks",
    field: "POPULATION",
    classBreakInfos: [
      {
        minValue: 0,
        maxValue: 100000,
        symbol: {
          type: "simple-marker",
          color: "#7dd3fc",
          size: 6,
          outline: { color: "white", width: 0.5 }
        },
        label: "0 - 100,000"
      },
      {
        minValue: 100000,
        maxValue: 500000,
        symbol: {
          type: "simple-marker",
          color: "#0099CC",
          size: 9,
          outline: { color: "white", width: 0.5 }
        },
        label: "100,000 - 500,000"
      },
      {
        minValue: 500000,
        maxValue: 1000000,
        symbol: {
          type: "simple-marker",
          color: "#7B5CFF",
          size: 12,
          outline: { color: "white", width: 0.5 }
        },
        label: "500,000 - 1,000,000"
      },
      {
        minValue: 1000000,
        maxValue: 99000000,
        symbol: {
          type: "simple-marker",
          color: "#FF8A3D",
          size: 16,
          outline: { color: "white", width: 0.5 }
        },
        label: "> 1,000,000"
      }
    ]
  }
});

const earthquakesLayer = new GeoJSONLayer({
  url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson",
  title: "近7天地震 (M2.5+)",
  copyright: "USGS",
  outFields: ["*"],

  fields: [
    { name: "mag", type: "double", alias: "震级" },
    { name: "place", type: "string", alias: "位置" },
    { name: "time", type: "date", alias: "时间" }
  ],

  renderer: {
    type: "class-breaks",
    field: "mag",
    classBreakInfos: [
      {
        minValue: 0,
        maxValue: 3.0,
        symbol: {
          type: "simple-marker",
          color: "#FED976",
          size: 5,
          outline: { color: "white", width: 0.5 }
        },
        label: "M < 3.0"
      },
      {
        minValue: 3.0,
        maxValue: 4.5,
        symbol: {
          type: "simple-marker",
          color: "#FD8D3C",
          size: 8,
          outline: { color: "white", width: 0.5 }
        },
        label: "M 3.0 - 4.5"
      },
      {
        minValue: 4.5,
        maxValue: 6.0,
        symbol: {
          type: "simple-marker",
          color: "#E31A1C",
          size: 12,
          outline: { color: "white", width: 0.5 }
        },
        label: "M 4.5 - 6.0"
      },
      {
        minValue: 6.0,
        maxValue: 10,
        symbol: {
          type: "simple-marker",
          color: "#800026",
          size: 18,
          outline: { color: "white", width: 1 }
        },
        label: "M > 6.0"
      }
    ]
  },

  popupTemplate: {
    title: "M{mag} · {place}",
    content: `
      <b>震级：</b>{mag}<br>
      <b>位置：</b>{place}<br>
      <b>时间：</b>{time:DateFormat}
    `
  }
});

const sketchLayer = new GraphicsLayer({
  id: "sketchLayer",
  title: "我的绘制"
});

map.addMany([
  wmtsLayer,
  citiesLayer,
  earthquakesLayer,
  sketchLayer
]);

const search = new Search({
  view,
  placeholder: "输入城市或地址"
});
view.ui.add(search, "top-right");

new LayerList({
  view,
  container: "layerListDiv"
});

new Legend({
  view,
  container: "legendDiv"
});

const sketch = new Sketch({
  view,
  layer: sketchLayer,
  container: "sketchDiv",
  creationMode: "update"
});

const infoDiv = document.createElement("div");
infoDiv.id = "infoDiv";
infoDiv.innerHTML = "点击地图查看坐标；点击城市点或地震点查看属性";
document.body.appendChild(infoDiv);

let earthquakeHighlight = null;
let earthquakesLV = null;
let citiesLV = null;

Promise.all([
  wmtsLayer.when(),
  citiesLayer.when(),
  earthquakesLayer.when(),
  sketchLayer.when()
]).then(() => {
  console.log("✓ 所有图层加载完成");
  console.log("citiesLayer 类型:", citiesLayer.type);
  console.log("earthquakesLayer 类型:", earthquakesLayer.type);
});

async function setupLayerViewsAndQueries() {
  earthquakesLV = await view.whenLayerView(earthquakesLayer);
  await reactiveUtils.whenOnce(() => !earthquakesLV.updating);

  citiesLV = await view.whenLayerView(citiesLayer);
  await reactiveUtils.whenOnce(() => !citiesLV.updating);

  console.log("✓ LayerView 数据加载完成，可以查询");

  const slider = document.getElementById("magSlider");
  const magValue = document.getElementById("magValue");
  const resultText = document.getElementById("resultText");

  async function updateQuery() {
    const threshold = parseFloat(slider.value);

    magValue.textContent = `M ≥ ${threshold.toFixed(1)}`;

    const query = earthquakesLV.createQuery();
    query.where = `mag >= ${threshold}`;
    query.returnGeometry = true;
    query.outFields = ["*"];

    const result = await earthquakesLV.queryFeatures(query);

    resultText.textContent = `符合条件: ${result.features.length} 条`;

    if (earthquakeHighlight) {
      earthquakeHighlight.remove();
      earthquakeHighlight = null;
    }

    if (result.features.length > 0) {
      earthquakeHighlight = earthquakesLV.highlight(result.features);
    }

    console.log(
      `[客户端查询] M >= ${threshold.toFixed(1)} → ${result.features.length} 条`
    );
  }

  slider.addEventListener("input", updateQuery);
  updateQuery();
}

setupLayerViewsAndQueries();

async function compareServerAndClientCityQuery(event) {
  if (!citiesLV) {
    console.log("citiesLayerView 还没加载完成，请稍等");
    return;
  }

  console.log(
    "\n=== 点击位置 (lat:",
    event.mapPoint.latitude.toFixed(2),
    ", lng:",
    event.mapPoint.longitude.toFixed(2),
    ") ==="
  );

  const buffer = geometryEngine.geodesicBuffer(
    event.mapPoint,
    200,
    "kilometers"
  );

  const queryParams = {
    geometry: buffer,
    spatialRelationship: "intersects",
    returnGeometry: false,
    outFields: ["NAME", "POPULATION"]
  };

  console.time("[A] 服务端查询");
  const serverResult = await citiesLayer.queryFeatures(queryParams);
  console.timeEnd("[A] 服务端查询");
  console.log(" → 返回", serverResult.features.length, "条 (服务端全集)");

  console.time("[B] 客户端查询");
  const clientResult = await citiesLV.queryFeatures(queryParams);
  console.timeEnd("[B] 客户端查询");
  console.log(" → 返回", clientResult.features.length, "条 (仅 view 可绘制)");

  const resultText = document.getElementById("resultText");
  resultText.textContent =
    `点击周边: 服务端 ${serverResult.features.length} / 客户端 ${clientResult.features.length}`;
}

view.on("click", async (event) => {
  console.log(
    "点击坐标:",
    event.mapPoint.longitude.toFixed(4),
    event.mapPoint.latitude.toFixed(4)
  );

  const hitResponse = await view.hitTest(event);

  const earthquakeHit = hitResponse.results.find((r) => {
    return r.graphic && r.graphic.layer === earthquakesLayer;
  });

  if (earthquakeHit) {
    const attrs = earthquakeHit.graphic.attributes;

    infoDiv.innerHTML = `
      <h3>地震信息</h3>
      <p><b>震级：</b>${attrs.mag}</p>
      <p><b>位置：</b>${attrs.place}</p>
      <p><b>坐标：</b>${event.mapPoint.longitude.toFixed(4)}, ${event.mapPoint.latitude.toFixed(4)}</p>
    `;

    console.log("命中地震属性:", attrs);
  }

  const cityHit = hitResponse.results.find((r) => {
    return r.graphic && r.graphic.layer === citiesLayer;
  });

  if (cityHit) {
    const attrs = cityHit.graphic.attributes;

    const cityName = attrs.NAME || attrs.CITY_NAME || attrs.CITY || "未知城市";

    const stateName =
      attrs.ST ||
      attrs.STATE ||
      attrs.STATE_NAME ||
      attrs.STATE_ABBR ||
      attrs.STATEABBR ||
      attrs.ADM1_NAME ||
      "无数据";

    const population =
      attrs.POPULATION ||
      attrs.POP ||
      attrs.POPULATION_2020 ||
      "无数据";

    infoDiv.innerHTML = `
      <h3>${cityName}</h3>
      <p><b>州：</b>${stateName}</p>
      <p><b>人口：</b>${Number(population).toLocaleString()}</p>
      <p><b>坐标：</b>${event.mapPoint.longitude.toFixed(4)}, ${event.mapPoint.latitude.toFixed(4)}</p>
    `;

    console.log("命中城市属性:", attrs);
  }

  if (!earthquakeHit && !cityHit) {
    infoDiv.innerHTML = `
      <h3>地图坐标</h3>
      <p><b>经度：</b>${event.mapPoint.longitude.toFixed(4)}</p>
      <p><b>纬度：</b>${event.mapPoint.latitude.toFixed(4)}</p>
      <p>未命中要素</p>
    `;
  }

  await compareServerAndClientCityQuery(event);
});

sketch.on("create", (event) => {
  if (event.state === "complete") {
    console.log("绘制完成:", event.graphic);
  }
});

const actionBar = document.querySelector("calcite-action-bar");
const panels = document.querySelectorAll("calcite-panel[data-panel-id]");

actionBar.addEventListener("click", (e) => {
  const action = e.target.closest("calcite-action");
  if (!action) return;

  const id = action.dataset.actionId;

  actionBar.querySelectorAll("calcite-action").forEach((a) => {
    a.active = false;
  });

  action.active = true;

  panels.forEach((panel) => {
    panel.closed = panel.dataset.panelId !== id;
  });
});