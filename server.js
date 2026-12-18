const http = require('node:http')
const fs = require('node:fs')
const QR = require('./qr')
const { L } = require('./qr/QRErrorCorrectLevel')

function render({WALLET_URL: link='', MEMBER_ID: id='10482026'}) {
  if (!/^[0-9]{4,32}$/.test(id)) throw Error('MEMBER_ID deve conter de 4 a 32 dígitos')
  if (link && !/^https:\/\/a\.swallet\.link\/atw\/v3\/[a-zA-Z0-9]{4}\/[\w-]{1,32}#Clip\?(pdata=[\w~-]{1,128}|cdata=[\w.-]{1,2048})$/.test(link))
    throw Error('WALLET_URL inválida. Confira o link v3 da Samsung.')
  const qr = new QR(-1,L)
  qr.addData(link || id)
  qr.make()
  const n = qr.getModuleCount()
  let path = ''
  for(let y=0;y<n;y++) for(let x=0;x<n;x++)
    if(qr.isDark(y,x)) path += 'M'+x+' '+y+'h1v1h-1z'
  const svg = '<svg role="img" aria-label="QR Code do cartão" shape-rendering="crispEdges" viewBox="-4 -4 '+(n+8)+' '+(n+8)+'"><path fill="#11182a" d="'+path+'"/></svg>'
  return fs.readFileSync(__dirname+'/template.html','utf8')
    .replaceAll('{{id}}',id).replace('{{qr}}',svg)
    .replace('{{mode}}',link?'Samsung Wallet':id==='10482026'?'Demonstração':'Cadastro manual')
    .replace('{{title}}',link?'Adicione à Samsung Wallet':'Salve seu cartão na Samsung Wallet')
    .replace('{{help}}',link?'Leia o QR Code com a câmera do Galaxy e confirme na Samsung Wallet.':'Na Samsung Wallet, toque em <b>+ → Fidelidade</b> e escolha adicionar manualmente. Escaneie o código no app ou digite o número do cartão e salve.')
    .replace('{{action}}',link?'<a href="'+link+'">Adicionar à Samsung Wallet ↗</a>':'<small>'+(id==='10482026'?'Cartão de exemplo · ':'')+'Este QR contém apenas o número do cartão.</small>')
}

if(require.main===module){
  const page=render(process.env)
  const port=Number(process.env.PORT||3000)
  http.createServer((req,res)=>{
    if(req.url!=='/') return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'"})
    res.end(page)
  }).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
}
module.exports=render

