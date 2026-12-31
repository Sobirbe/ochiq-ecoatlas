// Run the production browser scripts against the actual data with a minimal
// DOM and in-memory downloads. No third-party dependencies or live requests.
const assert = require("node:assert/strict"), vm = require("node:vm");
const read = path => require("node:fs").readFileSync(path, "utf8");
const reg = JSON.parse(read("data/registry.json"));
const pm = "pm25_exposure_population_weighted";
const nam = "1714401+1714212";
function setup(lang, query = "") {
  const elements = {}, el = id => elements[id] ||= {
    value: "", innerHTML: "", options: [], setAttribute(){}, click(){},
    addEventListener(name, cb){this[name] = cb;}, after(){}, insertAdjacentHTML(_pos, html){this.innerHTML += html;}, querySelectorAll(){return [];}
  };
  let download = "";
  class CaptureURL extends URL {
    static createObjectURL(blob) { download = blob; return "blob:test"; }
  }
  const document = {documentElement:{}, addEventListener(){}, getElementById:el,
    createElement:()=>el("link"), querySelectorAll:sel => sel.includes("data-hs")
      ? [pm, "soil_salinity_share_ece_gt4"].map(hs=>({dataset:{hs},addEventListener(){}})) : []};
  const hooks = {};
  const context = vm.createContext({document, window:{addEventListener(name, cb){hooks[name]=cb;}},
    location:new URL("https://example.org/?lang="+lang+query), history:{replaceState(_state,_title,url){context.location=new URL(url);}},
    localStorage:{getItem(){}}, URL:CaptureURL, URLSearchParams, Blob, setTimeout(){},
    fetch:async path=>({ok:true, json:()=>JSON.parse(read(path.split("?")[0]))})});
  el("hs-type").value="relative"; el("hs-mode").value="contemporary";
  el("rank-mode").value="condition";
  for(const asset of ["language","app","v2/core","report"]){
    let source = read("assets/"+asset+".js");
    if(asset === "report") source = source.replace("window.OEReport = {render};",
      'window.OEReport = {render, region(m,s){REGION="1714"; IS_DISTRICT=false; return compute(m,s);}};');
    vm.runInContext(source,context,{filename:asset+".js"});
  }
  return {el, w:context.window, url:()=>context.location, show(view){
    context.location.hash=view;
    hooks.hashchange();
  }, csv:async id=>{
    assert(!el(id).disabled); el(id).click(); return (await download.text()).split("\n");
  }};
}
async function check(){
  for (const lang of ["uz","uz-Cyrl","kaa","ru","en"]) {
    const {el,w,csv,show,url}=setup(lang);
    await w.OIApp.page("analysis");
    const nav = el("chrome").innerHTML;
    const all = nav + el("more").innerHTML + el("foot").innerHTML;
    assert.doesNotMatch(all,/>nav_[a-z_]+</);
    for(const page of ["index","atlas","plates","unep","aral","data","rankings","analysis","about","authorship"])
      assert(all.includes(page+".html?lang="+lang), page);
    assert(all.includes("territory.html?soato=1703&lang="+lang));
    for(const view of ["exposure","spatial","status","hotspots","inequality","unknown"]){
      show(view);
      assert.equal(el("an-limit").hidden,view!=="exposure");
      assert.equal(el("an-metrics").hidden,["status","hotspots"].includes(view));
      assert.equal(el("an-status").hidden,view!=="status");
      assert.equal(el("an-hotspots").hidden,view!=="hotspots");
      assert.equal(el("an-threshold").value,"33.23",lang);
    }
    assert.match(el("an-body").innerHTML,/51\/205/);
    assert.match(el("an-spatial").innerHTML,/n=204/);
    assert.match(el("an-spatial").innerHTML,/0[.,]777/);
    const a=await csv("an-download");
    assert.equal(a.length,206);
    assert(a.find(r=>r.includes(nam)).endsWith('"2024","894600","33.23","1"'));
    const rows=a.slice(1).map(r=>r.slice(1,-1).split('","'));
    assert.equal(rows.reduce((a,r)=>a+r[6]*r[8],0),11716800);
    assert.match(el("an-body").innerHTML,/29[.,]2 /);
    const custom=setup(lang,"&threshold=20#exposure");
    await custom.w.OIApp.page("analysis");
    assert.equal(custom.el("an-threshold").value,"20");
    assert.match(custom.el("an-body").innerHTML,/178\/205/);
    const customRows=(await custom.csv("an-download")).slice(1).map(r=>r.slice(1,-1).split('","'));
    assert.equal(customRows.reduce((sum,r)=>sum+r[6]*r[8],0),34784300);
    el("an-threshold").value="0";
    await el("an-threshold").change();
    assert.equal(url().searchParams.get("threshold"),"0");
    el("an-threshold").value="";
    await el("an-threshold").change();
    assert.equal(url().searchParams.has("threshold"),false);
    assert.equal(el("an-threshold").value,"33.23");
    const ctx=vm.createContext({window:{OI:{lang}}});
    vm.runInContext(read("assets/source-text.js"),ctx);
    for(const r of JSON.parse(read("data/catalogue.json")).series){
      for(const value of [r.scenario,r.coverage.note,r.known_limitations,r.update.path,
          r.method.calculation,r.method.aggregation,r.method.denominator,r.method.weighting]){
        if (!value) continue;
        const translated=ctx.window.OESourceText(value);
        assert.equal(translated===value,lang==="en",r.id+" "+lang+" "+value);
      }
    }
    if (lang !== "en") continue;
    assert.match(el("an-body").innerHTML,/11,716,800/);
    for(const mode of ["absolute","mixed","relative"]){
      el("hs-type").value=mode; await el("hs-type").change();
      const data = await csv("hs-download");
      assert.equal(data.length,206);
      assert(data[1].includes('"'+nam+'"') || data.some(r=>r.includes(nam)));
      assert(data[1].includes('"'+mode+'"'));
      assert.equal(data[1].includes("soil_salinity"),mode!=="absolute");
      assert(data[1].includes(mode==="absolute"?'"5"':mode==="mixed"?'"absolute;P75"':'"P75;P75"'));
    }
    const O=w.OE;
    const regional=w.OEReport.region(O.meta(pm),await O.series(pm));
    assert.equal(regional.n,11); assert.equal(regional.val,39.9);
    const ids=Object.values(reg.map_options).flat();
    assert.equal(ids.length,30);
    for (const id of ids) {
      const s=await O.series(id),svg=el("svg");
      const scale=O.drawChoropleth(svg,O.meta(id),s,980,560,{classification:"fixed"});
      assert(Number.isFinite(scale.lo) && Number.isFinite(scale.hi),id);
      assert.equal((svg.innerHTML.match(/class="district/g)||[]).length,205,id);
      assert.match(svg.innerHTML,/style="fill:#(?!d9d9d9)/,id);
    }
  }
  const {w,el,csv}=setup("en","&mode=extremes");
  await w.OIApp.page("rankings");
  assert.match(el("rank-body").innerHTML,/Highest 10/);
  assert.doesNotMatch(el("rank-body").innerHTML,/Best 10/);
  assert((await csv("rank-download"))[1].includes("62.92"));
  el("rank-ind").value="population_context";
  el("rank-mode").value="improvement";el("rank-year").value="2026";
  await el("rank-mode").change();
  const n=(await csv("rank-download")).find(x=>x.includes(nam));
  assert(n.includes('"262200"') && n.includes('"2010–2026"'),n);
  el("rank-region").value="1722"; await el("rank-region").change();
  const local = await csv("rank-download");
  assert.equal(local.length,15); assert(local.slice(1).every(r=>r.includes('"1722"')));
  assert(!el("rank-body").innerHTML.includes("rank-cols"));
  el("rank-quality").value="low";await el("rank-quality").change();
  assert(el("rank-download").disabled);
  console.log("v1.5 regression tests OK: 5 locales, 30 maps, spatial, reports, rankings, exports and hotspots");
}
check().catch(e=>{console.error(e);process.exitCode=1});
