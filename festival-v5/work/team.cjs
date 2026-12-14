// Adds the AMIT review kit to the festival build: ../outputs/Rjukan-Festival-team.html
// Then make the student copy with: python release.py ../outputs/Rjukan-Festival-team.html ../outputs/Rjukan-Festival.html
const fs=require('fs'),src=fs.readFileSync('../outputs/Rjukan-Festival.html','utf8')
if(src.split('</body>').length!==2)throw Error('expected one </body>')
const kit=fs.readFileSync('review-kit.js','utf8'),con=fs.readFileSync('amit-connect.js','utf8')
fs.writeFileSync('../outputs/Rjukan-Festival-team.html',src.replace('</body>',()=>'<script>'+kit+'</script><script>'+con+'</script></body>'))
