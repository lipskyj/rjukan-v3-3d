"""Make the class (release) copy: strip every /*DEVKIT:START*/ ... /*DEVKIT:END*/ block, add a no-op stub, check nothing is left.
usage: python3 release.py team.html class.html"""
import re,sys
src=open(sys.argv[1],encoding="utf-8").read()
out,n=re.subn(r"/\*DEVKIT:START\*/.*?/\*DEVKIT:END\*/","",src,flags=re.S)
stub="<script>window.DEV={on:function(){return false},team:function(){},scenes:function(){},fill:function(){},state:function(){},list:function(){return[]},getState:function(){return null},jump:function(){return Promise.reject()},fillHere:function(){return[]},fillAll:function(){return[]}};window.RV={notes:function(){return[]},audit:function(){return[]}};</script>"
out=out.replace("</head>",stub+"</head>",1) if "</head>" in out else stub+out
left=[w for w in ("amitDevKit","rv-badge","מילוי אוטומטי","dev=1","DEV.fill(","DEV.scenes(") if w in out]
if n==0: sys.exit("no DEVKIT blocks found")
if left: sys.exit("release copy still contains: "+", ".join(left))
open(sys.argv[2],"w",encoding="utf-8").write(out)
print("removed %d block(s) -> %s"%(n,sys.argv[2]))
