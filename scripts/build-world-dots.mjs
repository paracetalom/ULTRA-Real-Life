// Builds a dot-matrix world map once (run: npm run map). Output: src/content/worldDots.json
// Each dot is [x, y, region] on an equirectangular 360 x 150 grid (lat 75N..75S).
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url)));
const land = feature(topo, topo.objects.land);
const STEP = 2.5;
const region = (lon, lat) => {
  if (lon >= 34 && lon <= 63 && lat >= 12 && lat <= 42) return "me";
  if (lon >= -11 && lon <= 40 && lat >= 35 && lat <= 71) return "eu";
  if (lon >= 63 && lon <= 150 && lat >= -11 && lat <= 55) return "as";
  return "";
};
const dots = [];
for (let lat = 72.5; lat >= -57.5; lat -= STEP) {
  for (let lon = -177.5; lon <= 180; lon += STEP) {
    if (geoContains(land, [lon, lat])) dots.push([+(lon + 180).toFixed(2), +(75 - lat).toFixed(2), region(lon, lat)]);
  }
}
writeFileSync(new URL("../web/src/content/worldDots.json", import.meta.url), JSON.stringify(dots));
console.log(dots.length, "dots");
