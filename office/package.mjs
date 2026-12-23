import {readFileSync,writeFileSync} from "node:fs";
const read=file=>readFileSync("dist/"+file,"utf8");
const doc=read("index.html");const fixed=doc.replace(/<script [^>]*src="[^"]+"><\/script>/,'').replace('</body>',doc.match(/<script [^>]*src="[^"]+"><\/script>/)[0]+'</body>');
const shell=fixed.replace(/<script [^>]*src="\.\/([^"]+)"><\/script>/,(_,path)=>'<script>'+read(path).replaceAll('</script','<\\/script')+'</script>').replace(/<link [^>]*href="\.\/([^"]+\.css)">/,(_,path)=>'<style>'+read(path)+'</style>');
if(!shell.includes("data:image/png")||shell.includes('src="./assets/')) throw Error("嵌入资源失败");
writeFileSync("../流片前夜_正式美术试玩.html",shell);
