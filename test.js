const test=require("node:test");
const a=require("node:assert/strict");
const {analyze,label,csv}=require("./src.js");
const zeros=n=>new Float32Array(n);
test("silence includes final partial frame",()=>{
  const r=analyze([zeros(507)],1000);
  a.deepEqual(r.spans,[{start:0,end:0.507}]);
  a.equal(r.rms,-Infinity);
});
test("DC half scale",()=>{
  const r=analyze([zeros(800).fill(.5)],1000);
  a.ok(Math.abs(r.rms+6.0206)<.001);
  a.equal(r.rms,r.peak);
  a.equal(r.spans.length,0);
});
test("a single loud channel is retained",()=>{
  const r=analyze([zeros(1800),zeros(1800).fill(.5,500,1200)],1000);
  a.deepEqual(r.spans,[{start:0,end:.5},{start:1.2,end:1.8}]);
});
test("anti-phase stereo is not silence",()=>{
  const r=analyze([zeros(800).fill(.2),zeros(800).fill(-.2)],1000);
  a.deepEqual(r.spans,[]);
});
test("sample flags and peaks",()=>{
  const r=analyze([[1,-1.1,.4,0]],1000,{bins:2});
  a.equal(r.over,2);
  a.ok(r.peaks[0]>1);
  a.equal(r.peaks.length,2);
});
test("threshold and duration are configurable",()=>{
  const r=analyze([zeros(140).fill(.001)],1000,{threshold:-50,minSeconds:.1});
  a.equal(r.spans.length,1);
  a.equal(analyze([zeros(499)],1000).spans.length,0);
});
test("bad samples rejected",()=>{
  a.throws(()=>analyze([[1],[]],40));a.throws(()=>analyze([[NaN]],40));
  a.throws(()=>analyze([[0]],0));a.throws(()=>analyze([[0]],8,{threshold:10}));
});
test("CSV and timestamp rounding",()=>{
  a.equal(csv([{start:1,end:1.1}]),"start_s,end_s,duration_s\r\n1.000,1.100,0.100");
  a.equal(label(59.9999),"01:00.000");
});
