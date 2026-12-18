# Fidely

Demonstração web de cartão de fidelidade. O QR público contém o número fictício 10482026. O cadastro no Samsung Wallet é manual nesta etapa.

## Publicação

Importe o repositório na Vercel pela raiz. O vercel.json configura o build estático com npm run build e saída dist. Use Node.js 24. Nenhuma variável é necessária. O build público ignora MEMBER_ID e WALLET_URL de propósito.

## Certificado depois do deploy

Confirme o endereço estável de produção da integração. O exemplo abaixo é fictício. Substitua pelo domínio real e execute no computador local com OpenSSL 3 ou Git para Windows instalado.

    npm run csr -- seu-projeto.vercel.app

Guarde a senha com segurança. A pasta .fidely dentro do perfil do usuário recebe a chave RSA de 2048 bits criptografada e o pedido assinado com SHA-256. O comando não sobrescreve pastas existentes. Se for interrompido, confira os arquivos antes de tentar de novo. Envie somente fidely.csr ao portal Samsung em Encryption Management. Preserve fidely.key e a senha em armazenamento privado. A Samsung exige que o CN corresponda ao domínio da integração. A aceitação de subdomínios da Vercel não foi confirmada.

## Desenvolvimento local

- npm start abre o servidor em http://127.0.0.1:3000
- npm test executa os testes, incluindo geração temporária de CSR com OpenSSL.
- npm run build gera dist/index.html para abrir diretamente no navegador.

Para testar um cartão específico localmente, crie .env com MEMBER_ID numérico e, opcionalmente, WALLET_URL entre aspas para preservar #Clip. Use um link oficial v3 com cdata ou pdata fornecido pelo emissor. A validação local confere somente o formato. O modo pdata exige servidor do parceiro.

A emissão individual, a assinatura de cdata e os avisos de proximidade ainda dependem da integração com a Samsung e não fazem parte da demonstração pública.

- https://developer.samsung.com/wallet/securityauthentication/keycertificatelifecycle.html
- https://developer.samsung.com/wallet/AddCardsToSamsungWallet/AddCardLinks.html

Gerador QR local em qr/ derivado da implementação de Kazuhiko Arase distribuída com qrcode-terminal.
