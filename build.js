const fs = require('node:fs')
const render = require('./server')

// Public builds must never embed a personal pass or its signed link.
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', render({}))
