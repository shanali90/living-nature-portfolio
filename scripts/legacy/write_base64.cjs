const fs = require('fs');
const content = Buffer.from(require('fs').readFileSync('src/components/BackgroundScene.tsx', 'utf8')).toString('base64');
console.log(content.substring(0, 200));
