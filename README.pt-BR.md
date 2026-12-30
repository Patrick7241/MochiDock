# MochiDock

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Français](README.fr-FR.md) · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · **Português (Brasil)** · [Русский](README.ru-RU.md)

<img align="right" src="docs/assets/star/draw.png" alt="Patrick Star pintando um desenho" width="150">

Um companheiro pequeno que vive no canto da tela do seu Mac. Ele lê, rabisca e fica sonhando acordado sem sair do lugar, e de vez em quando diz alguma coisa que faz você parar um instante. Quando quiser conversar, dê um clique duplo nele.

Vêm dois personagens juntos: **Patrick Star (派大星)** e **Malt (麦芽)**, um gato malhado laranja. Patrick é quem você encontra no primeiro uso. Cada um guarda as próprias memórias, diário e desenhos, e nada é compartilhado entre eles. Você também pode trazer um personagem seu.

**macOS 14+ · Funciona sem nenhuma rede · Tudo fica no seu Mac**

*A interface do próprio app está disponível nos 10 idiomas desta documentação, acompanha o idioma do seu Mac e pode ser trocada nas configurações.*

## Deixe seu agente fazer a instalação

Envie este skill ao seu agente de código, ou peça que ele leia [skills/mochidock-agent-setup/SKILL.md](skills/mochidock-agent-setup/SKILL.md) no repositório, e encarregue-o de instalar o MochiDock. O agente pergunta primeiro quais agentes você quer conectar e depois baixa, compila e abre o app, configura só os agentes escolhidos e verifica se tudo funciona.

## Tudo o que você tem na área de trabalho

Depois de abrir, há exatamente duas coisas na tela: o personagem no canto e uma pequena pegada de patinha na barra de menus. Sem janela fixa, sem caixa de chat, nada em cima do seu espaço de trabalho. Os painéis aparecem quando você pede e somem quando você clica fora ou aperta Esc.

| Menu de interação | Como o personagem está se sentindo | Jogos |
| :---: | :---: | :---: |
| <img src="docs/screenshots/pt-BR/menu.png" alt="Menu de interação: conversar, petiscos, jogos, tarefas de agentes, estado, memórias, diário, trocar de personagem, configurações" width="310"> | <img src="docs/screenshots/pt-BR/status.png" alt="Humor, energia, saciedade, curiosidade, intimidade e tédio, além de dormir, dançar, ler e desenhar" width="310"> | <img src="docs/screenshots/pt-BR/games.png" alt="Pedra, papel ou tesoura, pesca na baía, gobang, apanhar moedas, barreiras na área de trabalho, esconde-esconde, correr do mouse, lojinha de petiscos" width="310"> |

Essas imagens vêm de um build de teste isolado. Em uma área de trabalho comum você só vê o próprio personagem.

## Como falar com ele

| O que você quer fazer | Como |
| --- | --- |
| Cumprimentar, acordar ele ou achar ele no esconde-esconde | Um clique |
| Trocar algumas palavras | Clique duplo, digite e aperte Enter. Shift + Enter quebra a linha, respostas longas ganham rolagem |
| Mudar ele de lugar | Arraste e solte — ele cai com um pulinho e depois olha para o centro da tela |
| Abrir o menu | Clique com o botão direito, ou segure Control e clique. A última linha esconde ou encerra |
| Chamar de volta depois de esconder | A pegada de patinha na barra de menus |

As respostas aparecem acima da cabeça dele. A boca fica parada enquanto ele fala; só a pose e a expressão mudam.

## Ele acha o que fazer sozinho

Ele não sai correndo pela sua área de trabalho enquanto você trabalha. Só se move ou se esconde quando você começa um jogo como correr do mouse ou esconde-esconde.

| Modo | Atividades parado | Falar por conta própria |
| --- | --- | --- |
| Silencioso (padrão) | Começa uns 1–2 minutos depois que você fica ocioso pela primeira vez e depois mais ou menos a cada 6–12 minutos | Com pelo menos 30 minutos de intervalo |
| Companhia | Mais ou menos a cada 3–7 minutos | Com pelo menos 15 minutos de intervalo |
| Trabalho | Pausa as atividades autônomas | Só lembra você de fazer uma pausa |

Essas frases espontâneas são geradas no próprio Mac, sem requisitar nenhum modelo, e nunca viram uma conversa longa. Se ele ficar falastrão, desative “Dizer algo de vez em quando (偶尔主动说一句)” nas configurações.

## Ele lembra mesmo do que você diz

Diga “Lembra: eu gosto de latte” no chat e ele escreve essa frase na própria memória. O que ele desenha e fala depois leva essas anotações em conta. Você também pode incluir ou apagar na página Memórias.

## Ele pinta quadros que são dele mesmo

Diga “Lembra: eu gosto de jardim”, depois clique com o botão direito → “Estado (状态)” → “Desenhar (画画)” e abra a “Pasta de Vida (生活文件夹)”: o quadro recém-pintado está em `Artwork`. O primeiro quadro do dia também deixa uma carta para você em `Gifts`.

| Lembra “jardim, hambúrguer”, de ótimo humor | Lembra “chuva, devaneio”, em baixa |
| :---: | :---: |
| <img src="docs/artwork/pt-BR/garden.png" alt="Quadro de Patrick “Jardim que Dança”: colinas quentes com flores e um hambúrguer" width="360"> | <img src="docs/artwork/pt-BR/rainy.png" alt="Quadro de Patrick “A Chuva Sente Falta dos Sonhos”: nuvens de chuva azul-escuras e linhas em círculos" width="360"> |

A mesma memória em outro humor rende outro tema, outra paleta e outro traço: o humor deixa as cores mais quentes ou mais frias, a energia muda o tremido das linhas e o quanto o desenho fica cheio, e uma memória que ele não consegue situar vira rabiscos abstratos. O diário dele registra o título, como foi feito e como ele se sentiu na hora.

Por padrão tudo é pintado na sua máquina — não há rede e não é um modelo de texto para imagem. Se preferir que o modelo do chat desenhe os traços, ative “Deixe o modelo de chat desenhar” para o personagem atual em Configurações. Aí ele manda só a ficha do personagem, o estado, as três memórias explícitas mais recentes e os temas de atividade recentes — nunca conversas, capturas de tela nem texto do diário. O modelo devolve um título e traços geométricos, validados no seu Mac e transformados em um PNG. Se o modelo estiver indisponível ou responder em um formato inválido, ele volta a pintar sozinho. Isso pode custar dinheiro, então ative com consciência.

## Trabalhe com seus agentes de código (opcional)

O MochiDock avisa quando Claude Code, Codex, Qoder ou Hermes termina uma tarefa ou espera sua confirmação — e você pode responder direto pelo personagem. Abra o menu → Configurações → Notificações de agentes e clique em Conectar, ou rode `mochi-notify setup` em `bin/`. O agente mantém a própria janela e interface.

| Agente | O que o personagem avisa | Responder pelo personagem |
| --- | --- | --- |
| Claude Code | Turnos concluídos e pedidos de permissão | Sim — continua a mesma sessão |
| Codex | Turnos concluídos via `notify` | Não — continue no terminal |
| Qoder | Turnos concluídos e pedidos de permissão via hooks do app de desktop | Não — continue no Qoder |
| Hermes | Cada turno concluído via hook do plugin | Sim — continua aquela sessão |

Se vários agentes terminarem juntos, os avisos são agrupados, falados um após o outro em ritmo calmo e contados na patinha da barra de menus até você lê-los em Tarefas de agentes. As respostas usam a CLI de cada agente sem abrir sua interface; tarefas que pedem permissão interativa é melhor terminar no terminal.

- Tudo fica local: os avisos caem em `~/Library/Application Support/MochiDock/Inbox/` (0700), são lidos uma vez e apagados, e nunca saem do seu Mac.
- Conectar adiciona o hook do MochiDock à configuração do agente (`~/.claude/settings.json`, `~/.codex/config.toml`, `~/.qoder/settings.json`, `~/.hermes/plugins`). Os arquivos do Claude Code, do Codex e do Qoder são copiados uma vez para `*.bak-mochidock`; Desconectar remove só as entradas do MochiDock.
- O Codex precisa de uma versão que leia `notify`; ele só avisa turnos concluídos e ainda não aceita respostas pelo personagem.
- O Qoder usa os hooks do Qoder Desktop e só avisa; respostas pelo personagem ainda não são aceitas.

## Onde ele mora

Cada personagem ganha a própria pasta em `~/MochiDock/`, com nome em inglês. “Pasta de Vida” no menu abre direto a pasta do personagem atual.

| Pasta | O que tem dentro |
| --- | --- |
| `Profile` | Ficha do personagem, estado, colecionáveis, registro de retratos e resultados de jogos |
| `Memories` | As coisas que você pediu explicitamente para ele lembrar |
| `Diary` | O dia dele, em ordem de tempo |
| `Chats` | O texto das conversas recentes |
| `Artwork` | Quadros, automáticos ou quando você pede |
| `Gifts` | A carta de boas-vindas e uma carta no primeiro quadro de cada dia |

Esses arquivos são as anotações que ele faz para você — leia, copie, guarde. Limpar os dados de um personagem apaga esses registros também, mas quadros e presentes ficam. Remover um personagem importado nunca apaga a pasta de vida dele.

## Faça ele falar mais (opcional)

Sem nenhum modelo configurado, as respostas locais, os petiscos, os jogos e os desenhos continuam funcionando. Para plugar um modelo seu: clique com o botão direito → Configurações → “Configurar modelo (配置模型)”, escolha um protocolo, preencha a URL base e o nome do modelo, salve e use “Testar conexão (测试连接)” — ele manda exatamente uma mensagem de teste.

Suportados: OpenAI Chat Completions e serviços compatíveis, OpenAI Responses, Anthropic Messages, Google Gemini e Ollama. Você informa só a URL base; o caminho da requisição é acrescentado sozinho, então `https://api.openai.com/v1` vira `/chat/completions`. Serviços remotos exigem HTTPS; `localhost` e `127.0.0.1` podem usar HTTP sem chave.

As chaves ficam neste Mac, guardadas separadamente por protocolo e host. Deixar o campo em branco reaproveita a chave da mesma conexão. **O app nunca lê nem escreve no Keychain do macOS, então não há pedidos de autorização.** Se você veio de uma versão mais antiga, informe sua chave uma vez em Configurações → “Configurar modelo”; as entradas antigas do Keychain não são lidas, migradas nem apagadas — remova-as você mesmo no Keychain Access, se quiser.

## Privacidade

- **Os registros ficam no seu Mac.** Conversas, memórias e estado existem só no seu Mac. Nada é enviado, rastreado ou sincronizado.
- **Ele não espia sua tela.** A ferramenta de captura do sistema roda só quando você escolhe “Captura (选区)” na caixa de entrada; você vê a imagem antes de ela ser enviada e, se fechar a caixa de entrada, ela é descartada. Imagens nunca entram no histórico do chat. “Retrato (留影)” registra só a pose do personagem e a hora — não captura sua área de trabalho.
- **O que vai para o modelo.** Ficha e estado do personagem, a hora, até as últimas 5 rodadas de conversa, 12 memórias explícitas e qualquer imagem que você mesmo anexar. O modelo não pode executar nada na sua máquina. Dá para limpar a conversa e apagar memórias separadamente antes de trocar de provedor.
- **Desligado por padrão.** Ver o nome do app em uso, a bateria e o tempo ficam desligados até você ativar. Com o tempo ligado, a latitude e a longitude que você digitou são enviadas ao Open-Meteo uma vez por hora. O ditado usa o reconhecedor do sistema para o idioma atual da interface e precisa da sua permissão.

## Troque de personagem ou traga o seu

“Trocar de personagem (换角色)” deixa você alternar entre os padrões, exportar um pacote de exemplo ou importar o seu. Exporte o exemplo (“Exportar exemplo (导出示例)”) para ter uma pasta que você pode copiar: um `idle.png` transparente e um `pet.json` já bastam para começar.

```json
{
  "version": 1,
  "name": "麦芽",
  "personality": "系蓝蝴蝶结的橘猫，外冷内热，喜欢晒太阳、读书，善于用一句俏皮话安慰人。",
  "fps": 8
}
```

Troque a arte e a linha de personalidade, escolha “Importar (导入)”, pré-visualize e confirme. Use só arte que você tenha direito de usar. Patrick Star vem de uma série de animação de terceiros; os arquivos deste repositório são só demonstração, então troque pelo seu próprio personagem antes de publicar ou vender.

## Perguntas

**Por que o Patrick é o primeiro personagem?** Ele é o primeiro da lista de personagens padrão. Depois que você troca para o Malt, o app guarda a sua escolha.

**Os dois personagens dividem memórias?** Não. Cada um tem memórias, diário, quadros e configurações próprios, inclusive se o modelo pode desenhar.

**Perco alguma coisa ao fechar?** Não. Tudo fica guardado no seu Mac. Faça backup de `~/Library/Application Support/MochiDock/` e de `~/MochiDock/` antes de reinstalar o macOS.

**Ele atrapalha?** Ele fica no canto e não rouba o foco do teclado, a menos que você abra um painel. Acompanha o Space atual, e “Ocultar (隐藏)” faz ele sumir de vez até você clicar na pegada de patinha.

<details>
<summary>Rodando no seu Mac</summary>

Instale as ferramentas de linha de comando do Xcode, use Swift 5.9 ou mais recente e, a partir da raiz do projeto:

```sh
bash build.sh
open .build/MochiDock.app
```

Depois disso, só o segundo comando basta; encerre a versão em execução antes de recompilar. O script compila para a sua própria arquitetura e assina de forma ad hoc — não há assinatura Developer ID nem notarização. Mexer no aplicativo ou reassiná-lo pode fazer o macOS pedir de novo a autorização de inicialização.

</details>

<details>
<summary>Formato e limites do pacote de personagem</summary>

- Nome de 1–24 caracteres, personalidade com até 500 caracteres. `fps` vai de 1–20, padrão 8. O arquivo de configuração precisa ficar abaixo de 16 KiB.
- Ações opcionais: `walk`, `talk`, `sleep`, `eat`, `drag`, `dance`, `read`, `draw`, `play`. No máximo 8 fotogramas de cada, chamados `walk.png`, `walk-2.png` … `walk-8.png`, sem buracos. As ações que faltam caem de volta na imagem de idle; falar usa sempre o primeiro fotograma de idle.
- A arte olha para a direita por padrão. Marque poses viradas para a esquerda com `"leftFacing": ["idle", "draw"]`.
- PNG estáticos, de 16–1024 px por lado, 2 MiB cada, 16 MiB e 20 megapixels no total. Manter um tamanho de tela único é o mais fácil.
- Links simbólicos são recusados. Só campos de configuração e imagens reconhecidos são copiados, e scripts dentro de um pacote nunca são executados. Remover um personagem manda a cópia importada para a Lixeira; seus arquivos originais ficam intactos.

</details>

<details>
<summary>Onde ficam as chaves e os dados</summary>

- As chaves do modelo são criptografadas com AES-GCM do CryptoKit. O texto cifrado fica em `~/Library/Application Support/MochiDock/ModelKeys/`, e a chave local gerada aleatoriamente fica separada em `~/Library/Application Support/MochiDock Keys/`. Diretórios 0700, arquivos 0600.
- O banco de dados, as configurações de conexão e os pacotes de personagem locais ficam em `~/Library/Application Support/MochiDock/`. O banco de dados não tem criptografia extra e as pastas de vida contêm texto plano legível. Não compartilhe esses diretórios; um processo rodando como o mesmo usuário que consiga ler os dois lugares ainda consegue decifrar as chaves.

</details>
