"use strict";
const $=id=>document.getElementById(id);
const canvas=$("wave"), pen=canvas.getContext("2d"), player=$("player");
let channels,rate,stats,fileUrl,revision=0;
function render(){
  if(!channels)return;
  stats=AudioStats.analyze(channels,rate,{threshold:+$("threshold").value,minSeconds:+$("minimum").value});
  const {duration,peaks,spans}=stats;
  const size=canvas.width,h=canvas.height/2;
  pen.clearRect(0,0,size,h*2);
  pen.fillStyle="#ffcb6540";
  for(const s of spans)pen.fillRect(s.start/duration*size,0,(s.end-s.start)/duration*size,h*2);
  pen.fillStyle="#81f0ca";
  for(let i=0;i<peaks.length;i++){
    const amp=Math.min(1,peaks[i])*h;
    pen.fillRect(i*size/peaks.length,h-amp,size/peaks.length,Math.max(1,2*amp));
  }
  for(const id of ["peak","rms"])$(id).textContent=(Number.isFinite(stats[id])?stats[id].toFixed(1):"−∞")+" dBFS";
  $("over").textContent=stats.over.toLocaleString("vi");
  $("quiet").textContent=spans.reduce((sum,s)=>sum+s.end-s.start,0).toFixed(2)+" s";
  $("duration").textContent=AudioStats.label(duration);
  $("summary").textContent=spans.length+" khoảng lặng";
  $("save").disabled=!spans.length;
  $("spans").replaceChildren();
  if(!spans.length)$("spans").textContent="Không có khoảng lặng đạt ngưỡng đã chọn.";
  for(const s of spans){
    const button=document.createElement("button");
    for(const text of [AudioStats.label(s.start)+" → "+AudioStats.label(s.end),(s.end-s.start).toFixed(2)+" s"]){
      const item=document.createElement("span");item.textContent=text;button.append(item);
    }
    if(fileUrl)button.onclick=()=>{player.currentTime=s.start;player.focus();};
    else button.disabled=true;
    $("spans").append(button);
  }
}
function detach(){
  player.pause();
  player.removeAttribute("src");player.load();player.hidden=true;
  if(fileUrl)URL.revokeObjectURL(fileUrl);
  fileUrl=null;
}
$("demo").onclick=()=>{
  revision++;
  detach();
  rate=8000;
  const data=new Float32Array(rate*10);
  for(const [a,b] of [[0,1.5],[2.2,4.5],[5.9,7.3],[8.1,10]]){
    for(let i=Math.round(a*rate);i<Math.round(b*rate);i++)
      data[i]=Math.sin(i*0.14)*(.55+.30*Math.sin(i*.002)+.10*Math.sin(i*.006));
  }
  channels=[data];
  $("title").textContent="Dữ liệu minh họa";
  $("status").textContent="Dạng sóng mẫu để thử thay đổi ngưỡng. Không có âm thanh phát ra.";
  render();
};
$("choose").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  const ticket=++revision;
  e.target.value="";
  if(!file.size||file.size>40*1024*1024){$("status").textContent="Chọn tệp có dữ liệu, tối đa 40 MiB.";return;}
  let context;
  try{
    $("status").textContent="Đang giải mã trên thiết bị…";
    context=new AudioContext();
    const buffer=await context.decodeAudioData(await file.arrayBuffer());
    if(ticket!==revision)return;
    if(buffer.duration>1200)throw Error("long");
    detach();
    channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
    rate=buffer.sampleRate;
    fileUrl=URL.createObjectURL(file);
    player.src=fileUrl;player.hidden=false;
    $("title").textContent=file.name;
    $("status").textContent=channels.length+" kênh · "+rate+" Hz. Chọn một dòng để tua đến khoảng lặng.";
    render();
  }catch(err){
    if(ticket===revision)$("status").textContent=err.message==="long"?"Vui lòng dùng bản thu tối đa 20 phút.":"Không đọc được tệp. Hãy thử WAV hoặc MP3. Kết quả trước vẫn giữ nguyên.";
  }finally{if(context)await context.close();}
};
$("threshold").onchange=$("minimum").onchange=render;
$("save").onclick=()=>{
  if(!stats)return;
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([AudioStats.csv(stats.spans)],{type:"text/csv;charset=utf-8"}));
  a.download="khoang-lang.csv";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
};
