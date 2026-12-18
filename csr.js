const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

function hostname(input) {
  const host = (input || '').trim().toLowerCase().replace(/^https:\/\//, '').replace(/\/$/, '')
  if (host.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host))
    throw Error('Informe o domínio público de produção, sem caminho ou porta.')
  if (host.length > 64) throw Error('O nome comum do CSR aceita até 64 caracteres.')
  return host
}

function opensslPath() {
  if (process.platform === 'win32') {
    const git = execFileSync('where.exe', ['git.exe'], {encoding:'utf8'}).split(/\r?\n/)[0]
    const bundled = path.resolve(path.dirname(git), '../mingw64/bin/openssl.exe')
    if (fs.existsSync(bundled)) return bundled
  }
  return 'openssl'
}

function generate(input, directory, testPassword) {
  const host = hostname(input)
  const openssl = opensslPath()
  const run = (...args) => execFileSync(openssl, args, {
    cwd: directory, stdio: 'inherit',
    env: testPassword ? {...process.env, CSR_TEST_PASS:testPassword} : process.env
  })
  fs.mkdirSync(directory, {mode:0o700})
  fs.writeFileSync(path.join(directory,'request.cnf'),
    '[req]\nprompt=no\ndistinguished_name=dn\n[dn]\nC=BR\nCN='+host+'\n')
  run('genpkey','-algorithm','RSA','-pkeyopt','rsa_keygen_bits:2048','-aes-256-cbc',
    ...(testPassword ? ['-pass','env:CSR_TEST_PASS'] : []), '-out','fidely.key')
  run('req','-new','-sha256','-config','request.cnf','-key','fidely.key',
    ...(testPassword ? ['-passin','env:CSR_TEST_PASS'] : []),
    '-addext','subjectAltName=DNS:'+host,'-out','fidely.csr')
  run('req','-in','fidely.csr','-noout','-verify','-subject')
}

if (require.main === module) {
  const host = hostname(process.argv[2])
  const base = path.join(os.homedir(), '.fidely')
  fs.mkdirSync(base, {recursive:true,mode:0o700})
  const dir = path.join(base,host)
  if (fs.existsSync(dir)) throw Error('Pasta existente, nada sobrescrito: '+dir)
  console.log('Crie uma senha para a chave, confirme e digite novamente para assinar.')
  generate(host,dir)
  console.log('Envie apenas este arquivo ao portal Samsung:',path.join(dir,'fidely.csr'))
}
module.exports = { hostname, generate, opensslPath }
