"use strict";
const AudioStats=(()=>{
  const db=value=>value>0?20*Math.log10(value):-Infinity;
  function analyze(channels,rate,options={}){
    const {threshold=-45,minSeconds=0.5,bins=800}=options;
    const length=channels?.[0]?.length;
    if (!Array.isArray(channels)||!length||channels.some(c=>c.length!==length)) throw Error("Kênh âm thanh thiếu hoặc lệch độ dài.");
    if(!Number.isInteger(rate)||rate<1||!Number.isInteger(bins)||bins<1||bins>5000)throw Error("Thông số lấy mẫu không hợp lệ.");
    if(!Number.isFinite(threshold)||threshold>0||threshold< -120||!Number.isFinite(minSeconds)||minSeconds<0)throw Error("Ngưỡng không hợp lệ.");
    const block=Math.max(1,Math.round(rate*0.02));
    const gate=10**(threshold/10);
    const peaks=new Float32Array(Math.min(bins,length));
    let peak=0,sum=0,over=0,start=null;
    const spans=[];
    function finish(end){
      if(start!==null && (end-start)/rate>=minSeconds)spans.push({start:start/rate,end:end/rate});
      start=null;
    }
    for(let k=0;k<length;k+=block){
      const end=Math.min(k+block,length);
      let maxEnergy=0;
      for(const samples of channels){
        let energy=0;
        for(let i=k;i<end;i++){
          const v=Math.abs(samples[i]);
          if(!Number.isFinite(v))throw Error("Mẫu âm thanh lỗi.");
          if(v>=1)over++;
          peak=Math.max(peak,v);
          energy+=v*v;
          const x=Math.floor(i*peaks.length/length);
          if(v>peaks[x])peaks[x]=v;
        }
        sum+=energy;
        maxEnergy=Math.max(maxEnergy,energy/(end-k));
      }
      if(maxEnergy<=gate){if(start===null)start=k;}
      else finish(k);
    }
    finish(length);
    return {duration:length/rate,peak:db(peak),rms:db(Math.sqrt(sum/(length*channels.length))),over,spans,peaks};
  }
  function label(t){
    const ms=Math.round(t*1000);
    return String(Math.floor(ms/60000)).padStart(2,"0")+":"+String(Math.floor(ms/1000)%60).padStart(2,"0")+"."+String(ms%1000).padStart(3,"0");
  }
  function csv(spans){
    return ["start_s,end_s,duration_s",...spans.map(({start,end})=>[start,end,end-start].map(t=>t.toFixed(3)).join(","))].join("\r\n");
  }
  return {analyze,db,label,csv};
})();
if(typeof module!=="undefined")module.exports=AudioStats;
