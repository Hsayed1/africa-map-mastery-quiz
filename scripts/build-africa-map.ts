// Generates src/data/africa-map.json from Natural Earth (world-atlas 50m) data.
import { readFileSync, writeFileSync } from "fs";
import { feature } from "topojson-client";
import { geoMercator, geoPath, geoArea, geoCentroid } from "d3-geo";
const ids: Record<string,string> = {"012":"DZA","024":"AGO","204":"BEN","072":"BWA","854":"BFA","108":"BDI","132":"CPV","120":"CMR","140":"CAF","148":"TCD","174":"COM","178":"COG","180":"COD","384":"CIV","262":"DJI","818":"EGY","226":"GNQ","232":"ERI","748":"SWZ","231":"ETH","266":"GAB","270":"GMB","288":"GHA","324":"GIN","624":"GNB","404":"KEN","426":"LSO","430":"LBR","434":"LBY","450":"MDG","454":"MWI","466":"MLI","478":"MRT","480":"MUS","504":"MAR","508":"MOZ","516":"NAM","562":"NER","566":"NGA","646":"RWA","678":"STP","686":"SEN","690":"SYC","694":"SLE","706":"SOM","710":"ZAF","728":"SSD","729":"SDN","834":"TZA","768":"TGO","788":"TUN","800":"UGA","894":"ZMB","716":"ZWE"};
const topo = JSON.parse(readFileSync(process.argv[2],"utf8"));
const all = (feature(topo, topo.objects.countries) as any).features;
const W=860,H=790;
const proj = geoMercator().center([16.5,1.5]).scale(540).translate([W/2,H/2]);
const path = geoPath(proj);
const countries:any[]=[]; const background:string[]=[];
for (const f of all) {
  const code = ids[f.id];
  const name = f.properties.name;
  if (code) {
    const [cx,cy]=proj(geoCentroid(f))!;
    countries.push({code, d:path(f), cx:+cx.toFixed(1), cy:+cy.toFixed(1), small: geoArea(f)<0.0012});
  } else if (["W. Sahara","Somaliland"].includes(name)) background.push(path(f)!);
}
console.log(countries.length, countries.filter(c=>c.small).map(c=>c.code).join(","));
writeFileSync("src/data/africa-map.json", JSON.stringify({width:W,height:H,countries,background}));
