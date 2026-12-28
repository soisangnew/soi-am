"use strict";
const fs=require("node:fs"), path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,f),"utf8");
const html=read("index.html")
  .replace('<link rel="stylesheet" href="style.css">',()=>"<style>"+read("style.css")+"</style>")
  .replace(/<script src="(src|app)\.js"><\/script>/g,(_,name)=>"<script>"+read(name+".js")+"</script>");
if (/<script src=|<link rel="stylesheet"/.test(html)) throw Error("Chưa đóng gói đủ tệp");
fs.mkdirSync(path.join(__dirname,"dist"),{recursive:true});
fs.writeFileSync(path.join(__dirname,"dist","Soi-Am.html"),html);
