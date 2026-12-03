# Monte a Cesta da Solidariedade

Jogo completo em português, baseado nos dois PDFs fornecidos. Não precisa instalar programas nem criar conta.

## Para jogar

Abra o arquivo **JOGAR.html** na pasta principal com Chrome, Edge, Firefox ou Safari. Ele reúne o jogo, as imagens e as fontes em um único arquivo e funciona sem internet.

Também pode abrir `index.html` desta pasta. Nesse caso, mantenha os outros arquivos e a pasta `assets` juntos.

## Controles

- **Mouse:** arraste o objeto até a cesta e solte.
- **Celular:** deslize sobre os objetos para rolar a lista. Para arrastar um objeto, use o ícone de mão no canto dele.
- **Alternativa:** clique ou toque no objeto e depois na cesta.
- **Teclado:** Tab navega pelos controles; Enter ou espaço seleciona o objeto e confirma na cesta; Escape cancela a seleção.
- Os botões do canto superior permitem abrir as instruções, ativar ou silenciar os efeitos sonoros e voltar ao início. Tela cheia aparece nos navegadores compatíveis.

## Regras

São quatro fases, na ordem Alimentação, Educação, Cuidado e Diversão. Cada uma mistura 5 objetos da categoria com 5 de outras categorias, em posições embaralhadas. Cada acerto soma 10 pontos. A fase começa com 3 vidas, e cada objeto errado desconta uma vida apenas uma vez. Soltar fora da cesta não desconta vidas.

Ao acabar as vidas, a mesma fase pode ser repetida. As cestas já concluídas ficam guardadas, e os pontos da tentativa perdida são zerados. A partida completa vale 200 pontos. Não há cronômetro.

## Textos, imagens e botão final

- `config.js`: endereço do botão **Quero ajudar!**, mensagem alternativa e preferência inicial de som.
- `data.js`: categorias, nomes dos objetos, falas e listas de cada fase.
- `assets/objetos`: os 20 objetos com transparência.
- `assets/personagens`: Nina, Theo e Tia Sol, extraídos das artes originais.
- `assets/cenarios`: abertura e encerramento refeitos, além dos elementos originais do cenário.
- `assets/interface`: cesta original em alta resolução com transparência e emblema fornecido.
- `assets/fontes`: fontes locais e suas licenças abertas.
- `engine.js`: regras de vidas, acertos, pontuação e progressão.
- `game.js`: interação, áudio e telas.

Nenhum endereço oficial foi informado. Por isso, **Quero ajudar!** abre uma mensagem orientando o jogador a procurar a equipe do Lar. Para direcionar ao canal oficial depois, preencha `donationUrl` em `config.js`, por exemplo `https://endereco-oficial/...`. Não substitua por um endereço de exemplo.

O arquivo único **JOGAR.html** é uma cópia pronta para compartilhar. Alterações feitas no código-fonte desta pasta não alteram automaticamente essa cópia.

## Para incorporar em um site no futuro

Envie o conteúdo desta pasta para uma pasta do site, por exemplo `/jogo/`, e abra `/jogo/index.html`. É um projeto estático: não exige servidor de aplicação, banco de dados, ferramentas de compilação ou serviços externos.

Exemplo de incorporação, depois de enviar os arquivos:

```html
<iframe
  src="/jogo/index.html"
  title="Monte a Cesta da Solidariedade"
  style="width:100%; height:900px; border:0;"
  allow="fullscreen"
></iframe>
```

No celular, abrir o endereço do jogo diretamente oferece mais espaço. Se usar um iframe, ajuste a altura ao layout do site e mantenha a rolagem disponível.

As listas são conteúdo educativo proposto no material original. Antes de usar o jogo em uma campanha real, a equipe do Lar deve confirmar os itens aceitos e o canal de doações. Esta entrega foi feita apenas em arquivos locais, conforme solicitado.

## Artes

As imagens originais utilizáveis foram extraídas diretamente dos PDFs, com transparência e recortes individuais, e dimensionadas para uso no jogo. A cesta foi exportada dos vetores do PDF. Abertura, encerramento, leite e óleo foram criados com a ferramenta integrada de geração de imagens, usando as artes fornecidas como referência. Os originais gerados e os prompts exatos estão na pasta `artes-remasterizadas` do pacote.

Os elementos visuais fornecidos continuam sujeitos aos direitos de seus respectivos autores. A interface usa somente Nunito, sem fontes serifadas. A licença da fonte está em `assets/fontes`.

## Verificação desta entrega

As quatro fases foram concluídas em testes no Edge/Chromium, em tamanhos de computador e de celular com toque emulado. Foram conferidos arraste, toque, rolagem móvel, teclado, pontuação, erros sem penalidade repetida, nova tentativa preservando fases anteriores e conclusão de 200 pontos. O arquivo único também foi aberto e jogado sem conexão. Não houve teste em aparelho físico nesta entrega.
