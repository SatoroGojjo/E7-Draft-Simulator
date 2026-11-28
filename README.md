# Draft PvP – Epic Seven (self-hosted)

Site de draft em tempo real para 2 jogadores (+ espectadores). Sem cadastro: só o nick.

## Rodar no seu PC
    npm install
    npm start
Abra http://localhost:3000. Para amigos de fora, exponha com um túnel:
    npx cloudflared tunnel --url http://localhost:3000   (ou: ngrok http 3000)
e envie o endereço https gerado.

## Publicar grátis no Render (link fixo)
1. Crie um repositório no GitHub e envie estes arquivos.
2. Em render.com: New > Web Service > conecte o repositório.
3. Build Command: `npm install` — Start Command: `npm start` — plano Free.
4. Ao terminar, o Render dá um link https://SEU-APP.onrender.com. Compartilhe com os amigos.
Obs.: no plano grátis o serviço "dorme" após ~15 min sem uso; o primeiro acesso pode levar ~1 min.
Railway, Fly.io e qualquer VPS com Node 18+ também servem.
