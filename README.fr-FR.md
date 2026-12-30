# MochiDock

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · **Français** · [Deutsch](README.de-DE.md) · [Español](README.es-ES.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru-RU.md)

<img align="right" src="docs/assets/star/draw.png" alt="Patrick Star en train de peindre un tableau" width="150">

Un petit compagnon qui vit dans un coin de votre Mac. Il lit, dessine des croquis et rêvasse sans jamais quitter sa place, et il lui arrive de dire quelque chose qui vous fait marquer un temps d'arrêt. Double-cliquez dessus quand l'envie d'une discussion vous prend.

Deux personnages sont livrés avec lui : **Patrick Star** (派大星) et **Malt** (麦芽), un chat roux tigré. C'est Patrick que vous rencontrez au premier lancement. Chacun garde ses souvenirs, son journal et ses tableaux pour lui, et rien n'est partagé entre les deux. Vous pouvez aussi amener votre propre personnage.

**macOS 14+ · Fonctionne sans aucun réseau · Tout reste sur votre Mac**

*L'interface de l'application elle-même est disponible dans les 10 langues de cette documentation, suit la langue de votre Mac et peut être changée dans les réglages.*

## Confiez l'installation à votre agent

Envoyez ce skill à votre agent de code, ou demandez-lui de lire [skills/mochidock-agent-setup/SKILL.md](skills/mochidock-agent-setup/SKILL.md) dans le dépôt, puis confiez-lui l'installation de MochiDock. Il vous demande d'abord quels agents connecter, puis télécharge, compile et ouvre l'application, configure uniquement les agents choisis et vérifie que tout fonctionne.

## Tout ce que vous obtenez sur le bureau

Une fois lancé, il n'y a exactement deux choses à l'écran : le personnage dans son coin, et une petite empreinte de patte dans la barre des menus. Pas de fenêtre permanente, pas de boîte de discussion, rien qui traîne par-dessus votre espace de travail. Les panneaux apparaissent quand vous les demandez et disparaissent quand vous cliquez ailleurs ou appuyez sur Esc.

| Menu d'interaction | L'état d'esprit du personnage | Jeux |
| :---: | :---: | :---: |
| <img src="docs/screenshots/fr-FR/menu.png" alt="Menu d'interaction : discussion, nourrir, jeux, tâches d'agent, statut, souvenirs, journal, changer de personnage, réglages" width="310"> | <img src="docs/screenshots/fr-FR/status.png" alt="Humeur, énergie, rassasiement, curiosité, complicité et ennui, plus dormir, danser, lire et dessiner" width="310"> | <img src="docs/screenshots/fr-FR/games.png" alt="Pierre-feuille-ciseaux, pêche en baie, gomoku, attrape-pièces, haies sur le bureau, jeu de cache-cache, course à la souris, boutique de friandises" width="310"> |

Ces captures proviennent d'une version de test isolée. Sur un bureau normal, vous ne voyez que le personnage lui-même.

## Comment lui parler

| Ce que vous voulez faire | Comment faire |
| --- | --- |
| Le saluer, le réveiller, ou le retrouver pendant le cache-cache | Un simple clic |
| Dire quelques mots | Double-cliquez, tapez, puis appuyez sur Enter. Shift + Enter ajoute un saut de ligne, les réponses longues défilent |
| Le déplacer ailleurs | Faites-le glisser puis relâchez — il atterrit sur un petit rebond, puis se tourne vers le centre de l'écran |
| Ouvrir le menu | Clic droit, ou maintenez Control et cliquez. La dernière ligne masque ou quitte |
| Le faire revenir après l'avoir masqué | L'empreinte de patte dans la barre des menus |

Les réponses apparaissent au-dessus de sa tête. Sa bouche ne bouge pas quand il parle ; seule la posture change, avec son expression.

## Il trouve lui-même quoi faire

Il ne court jamais sur votre bureau pendant que vous travaillez. Il ne se déplace ou ne se cache que lorsque vous lancez un jeu, comme la course à la souris ou le cache-cache.

| Mode | Activités en pause | Quand il prend la parole |
| --- | --- | --- |
| Silencieux (par défaut) | Commence environ 1–2 minutes après votre première inactivité, puis à peu près toutes les 6–12 minutes | Au moins 30 minutes d'écart |
| Compagnie | À peu près toutes les 3–7 minutes | Au moins 15 minutes d'écart |
| Travail | Suspend les activités spontanées | Vous rappelle seulement de faire une pause |

Ces phrases spontanées sont générées localement, sans aucune requête vers un modèle, et ne se transforment jamais en longue conversation. S'il devient bavard, désactivez « Parler de temps en temps » (偶尔主动说一句) dans les réglages.

## Il se souvient vraiment de ce que vous dites

Dites « Souviens-toi : j'aime les lattes » dans la discussion, et il écrit cette phrase dans sa propre mémoire. Ce qu'il dessine et dit ensuite est façonné par ces notes. Vous pouvez aussi les ajouter ou les supprimer depuis la page Souvenirs.

## Il peint des tableaux qui sont vraiment les siens

Dites « Souviens-toi : j'aime les jardins », puis clic droit → Statut (状态) → Dessiner (画画), et ouvrez le Dossier de vie (生活文件夹) — le tableau tout frais est dans `Artwork`. Le premier tableau du jour vous laisse aussi une lettre dans `Gifts`.

| Se souvient « jardins, hamburg », de très bonne humeur | Se souvient « pluie, rêverie », le moral bas |
| :---: | :---: |
| <img src="docs/artwork/fr-FR/garden.png" alt="Tableau de Patrick « Le jardin qui danse » : des collines chaudes avec des fleurs et un hamburger" width="360"> | <img src="docs/artwork/fr-FR/rainy.png" alt="Tableau de Patrick « La pluie regrette les rêves » : des nuages de pluie bleu profond et des lignes en boucles" width="360"> |

Le même souvenir selon une humeur différente donne un autre sujet, une autre palette et un autre trait : l'humeur réchauffe ou refroidit les couleurs, l'énergie change le tremblé des lignes et la densité de l'image, et un souvenir qu'il n'arrive pas à situer devient des boucles abstraites. Son journal note le titre, comment le tableau a été fait, et ce qu'il ressentait sur le moment.

Par défaut, tout est peint sur votre machine — sans réseau, et ce n'est pas un modèle de génération d'images depuis du texte. Si vous préférez que votre modèle de discussion conçoive les traits, activez « Laisser le modèle de discussion dessiner » (让对话模型画画) pour le personnage courant dans les Réglages (设置). Il n'envoie alors que la fiche du personnage, son état, les trois souvenirs explicites les plus récents et les thèmes des activités récentes — jamais l'historique de discussion, des captures d'écran ou le texte du journal. Le modèle renvoie un titre et des traits géométriques, qui sont validés localement puis rastérisés en PNG. Si le modèle est indisponible ou répond dans un format invalide, il retombe sur sa propre peinture. Cela peut vous coûter de l'argent, alors optez pour cette option en connaissance de cause.

## Travaillez avec vos agents de code (facultatif)

MochiDock vous prévient quand Claude Code, Codex, Qoder ou Hermes termine une tâche ou attend votre confirmation — et vous pouvez lui répondre depuis le personnage. Ouvrez le menu → Réglages → Notifications d'agent et cliquez sur Connecter, ou lancez `mochi-notify setup` depuis `bin/`. L'agent garde sa propre fenêtre et son interface.

| Agent | Ce que le personnage signale | Répondre depuis le personnage |
| --- | --- | --- |
| Claude Code | Tours terminés et demandes de permission | Oui — poursuit la même session |
| Codex | Tours terminés via `notify` | Non — continuez dans le terminal |
| Qoder | Tours terminés et demandes de permission via les hooks de bureau | Non — continuez dans Qoder |
| Hermes | Chaque tour terminé via le hook du plugin | Oui — poursuit cette session |

Si plusieurs agents finissent en même temps, leurs nouvelles sont regroupées, dites l'une après l'autre à un rythme posé, et comptées sur la patte dans la barre des menus jusqu'à ce que vous les lisiez dans Tâches d'agent. Les réponses passent par la CLI de chaque agent sans ouvrir son interface ; les tâches qui demandent une permission interactive se terminent mieux dans le terminal.

- Tout reste local : les nouvelles arrivent dans `~/Library/Application Support/MochiDock/Inbox/` (0700), sont lues une fois puis supprimées, et ne quittent jamais votre Mac.
- Connecter ajoute le hook de MochiDock à la configuration de l'agent (`~/.claude/settings.json`, `~/.codex/config.toml`, `~/.qoder/settings.json`, `~/.hermes/plugins`). Les fichiers de Claude Code, Codex et Qoder sont sauvegardés une fois en `*.bak-mochidock` ; Déconnecter n'enlève que les entrées de MochiDock.
- Codex demande une version qui lit `notify` ; il ne signale que les tours terminés et n'accepte pas encore de réponse depuis le personnage.
- Qoder utilise les hooks de Qoder Desktop et ne fait que prévenir ; les réponses depuis le personnage ne sont pas encore prises en charge.

## Où il habite

Chaque personnage a son propre dossier sous `~/MochiDock/`, nommé en anglais. « Dossier de vie » dans le menu ouvre directement le répertoire du personnage courant.

| Dossier | Ce qu'il contient |
| --- | --- |
| `Profile` | Fiche du personnage, état, collections, journal des poses et résultats des jeux |
| `Memories` | Ce que vous lui avez explicitement demandé de retenir |
| `Diary` | Sa journée, dans l'ordre chronologique |
| `Chats` | Le texte des conversations récentes |
| `Artwork` | Les tableaux, automatiques ou sur demande |
| `Gifts` | La lettre de bienvenue, plus une lettre pour le premier tableau de chaque jour |

Ces fichiers sont ses notes pour vous — lisez-les, copiez-les, gardez-les. Effacer les données d'un personnage efface aussi ces traces, mais les tableaux et les cadeaux restent. Retirer un personnage importé ne supprime jamais son dossier de vie.

## Lui donner plus à dire (facultatif)

Sans aucun modèle configuré, les réponses locales, le nourrissage, les jeux et le dessin fonctionnent quand même. Pour brancher un modèle qui vous appartient : clic droit → Réglages → Configurer le modèle (配置模型), choisissez un protocole, renseignez l'URL de base et le nom du modèle, enregistrez, puis utilisez « Tester la connexion » (测试连接) — il n'envoie exactement qu'un seul message de test.

Pris en charge : OpenAI Chat Completions et services compatibles, OpenAI Responses, Anthropic Messages, Google Gemini, et Ollama. Vous ne saisissez que l'URL de base ; le chemin de la requête est ajouté pour vous, donc `https://api.openai.com/v1` devient `/chat/completions`. Les services distants exigent HTTPS ; `localhost` et `127.0.0.1` peuvent utiliser HTTP sans clé.

Les clés restent sur ce Mac, stockées séparément par protocole et par hôte. Laisser le champ vide réutilise la clé de la même connexion. **L'application ne lit ni n'écrit jamais le trousseau macOS, donc il n'y a aucune demande d'autorisation.** Si vous venez d'une version plus ancienne, saisissez votre clé une fois dans Réglages → Configurer le modèle ; les anciennes entrées du trousseau ne sont ni lues, ni migrées, ni supprimées — retirez-les vous-même dans Trousseau d'accès si vous le souhaitez.

## Confidentialité

- **Les traces restent locales.** Les conversations, les souvenirs et l'état n'existent que sur votre Mac. Rien n'est téléversé, suivi ni synchronisé.
- **Il ne fouille pas votre écran.** L'outil de capture d'écran du système ne s'exécute que lorsque vous choisissez « Capture » (选区) dans la zone de saisie ; vous prévisualisez l'image avant qu'elle soit envoyée, et fermer la zone de saisie la jette. Les images ne sont jamais écrites dans l'historique de discussion. « Portrait » (留影) ne note que la pose du personnage et l'heure — il ne capture pas votre bureau.
- **Ce qui part vers le modèle.** La fiche et l'état du personnage, l'heure, jusqu'aux 5 derniers tours de conversation, 12 souvenirs explicites, et toute image que vous joignez vous-même. Le modèle ne peut rien exécuter sur votre machine. Vous pouvez vider la conversation et supprimer les souvenirs séparément avant de changer de fournisseur.
- **Désactivé par défaut.** La détection du nom de l'application au premier plan, de la batterie et de la météo sont toutes désactivées tant que vous ne les activez pas. Avec la météo activée, la latitude et la longitude que vous avez saisies sont envoyées à Open-Meteo une fois par heure. La dictée utilise le moteur de reconnaissance système correspondant à la langue actuelle de l'interface et a besoin de votre autorisation.

## Changer de personnage, ou amener le vôtre

« Changer de personnage » (换角色) permet de passer d'un personnage intégré à l'autre, d'exporter un pack d'exemple, ou d'importer le vôtre. Utilisez « Exporter l'exemple » (导出示例) pour récupérer un dossier que vous pouvez copier : une seule `idle.png` transparente et un seul `pet.json` suffisent pour commencer.

```json
{
  "version": 1,
  "name": "麦芽",
  "personality": "系蓝蝴蝶结的橘猫，外冷内热，喜欢晒太阳、读书，善于用一句俏皮话安慰人。",
  "fps": 8
}
```

Remplacez les images et la ligne de personnalité, choisissez « Importer » (导入), prévisualisez puis confirmez. N'utilisez que des images dont vous détenez les droits. Patrick Star vient d'une série d'animation tierce ; les fichiers de ce dépôt ne servent qu'à la démonstration, alors remplacez-le par votre propre personnage avant de publier ou de vendre.

## Questions

**Pourquoi Patrick est-il le premier personnage ?** Il arrive en tête de la liste des personnages intégrés. Une fois que vous passez à Malt, l'application retient votre choix.

**Les deux personnages partagent-ils leurs souvenirs ?** Non. Chacun a ses propres souvenirs, son journal, ses tableaux et ses réglages, y compris l'option qui autorise ou non le modèle à dessiner.

**Est-ce que je perds quelque chose en quittant ?** Non. Tout est stocké localement. Sauvegardez `~/Library/Application Support/MochiDock/` et `~/MochiDock/` avant de réinstaller macOS.

**Est-ce qu'il gêne ?** Il reste dans son coin et ne prend pas le focus clavier, sauf si vous ouvrez vous-même un panneau. Il suit le Space courant, et « Masquer » (隐藏) le fait disparaître complètement tant que vous ne cliquez pas sur l'empreinte de patte.

<details>
<summary>Le faire tourner sur votre Mac</summary>

Installez les outils de ligne de commande Xcode, Swift 5.9 ou plus récent, puis depuis la racine du projet :

```sh
bash build.sh
open .build/MochiDock.app
```

Par la suite, la deuxième commande suffit ; quittez la version en cours avant de recompiler. Le script compile pour votre propre architecture et signe de façon ad-hoc — il n'y a ni signature Developer ID ni notarisation. Déplacer ou resigner l'application peut amener macOS à redemander l'autorisation de lancement à la connexion.

</details>

<details>
<summary>Format et limites des packs de personnages</summary>

- Nom de 1–24 caractères, personnalité de 500 caractères au maximum. `fps` va de 1–20, par défaut 8. Le fichier de configuration doit rester sous 16 KiB.
- Actions facultatives : `walk`, `talk`, `sleep`, `eat`, `drag`, `dance`, `read`, `draw`, `play`. Jusqu'à 8 images par action, nommées `walk.png`, `walk-2.png` … `walk-8.png`, sans trou. Une action manquante retombe sur l'image d'attente ; pour parler, on utilise toujours la première image d'attente.
- Les images regardent vers la droite par défaut. Signalez les poses orientées à gauche avec `"leftFacing": ["idle", "draw"]`.
- PNG statiques, 16–1024 px de côté, 2 MiB chacun, 16 MiB et 20 mégapixels au total. Une taille de canevas commune est le plus simple.
- Les liens symboliques sont refusés. Seuls les champs de configuration reconnus et les images sont copiés, et les scripts à l'intérieur d'un pack ne sont jamais exécutés. Retirer un personnage déplace la copie importée dans la Corbeille ; vos fichiers d'origine restent intacts.

</details>

<details>
<summary>Où sont stockées les clés et les données</summary>

- Les clés de modèle sont chiffrées avec AES-GCM de CryptoKit. Le texte chiffré se trouve dans `~/Library/Application Support/MochiDock/ModelKeys/`, et la clé locale générée aléatoirement est placée à part dans `~/Library/Application Support/MochiDock Keys/`. Répertoires en 0700, fichiers en 0600.
- La base de données, les paramètres de connexion et les packs de personnages locaux se trouvent dans `~/Library/Application Support/MochiDock/`. La base de données n'est pas chiffrée davantage, et les dossiers de vie contiennent du texte brut lisible. Ne partagez pas ces répertoires ; un processus qui tourne sous votre utilisateur et qui peut lire les deux endroits peut quand même déchiffrer les clés.

</details>
