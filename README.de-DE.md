# MochiDock

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Français](README.fr-FR.md) · **Deutsch** · [Español](README.es-ES.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru-RU.md)

<img align="right" src="docs/assets/star/draw.png" alt="Patrick Star, der ein Bild malt" width="150">

Ein kleiner Begleiter, der in der Ecke Ihres Macs wohnt. Er liest, zeichnet und träumt vor sich hin, ohne jemals wegzulaufen, und dann und wann sagt er etwas, das Sie innehalten lässt. Doppelklicken Sie ihn an, wenn Sie Lust auf ein Gespräch haben.

Zwei Charaktere sind dabei: **Patrick Star** (派大星) und **Malt** (麦芽), eine orange getigerte Katze. Patrick ist derjenige, dem Sie beim ersten Start begegnen. Jeder behält seine eigenen Erinnerungen, Tagebücher und Bilder, zwischen ihnen wird nichts geteilt. Sie können auch einen eigenen Charakter mitbringen.

**macOS 14+ · Funktioniert völlig ohne Netzwerk · Alles bleibt auf Ihrem Mac**

*Die Oberfläche der App selbst gibt es in allen 10 Sprachen dieser Dokumentation; sie folgt der Sprache Ihres Macs und lässt sich in den Einstellungen ändern.*

## Lassen Sie Ihren Agenten die Einrichtung übernehmen

Senden Sie diese Skill-Datei an Ihren Coding-Agenten oder lassen Sie ihn [skills/mochidock-agent-setup/SKILL.md](skills/mochidock-agent-setup/SKILL.md) im Repository lesen, und lassen Sie MochiDock damit einrichten. Der Agent fragt zuerst, welche Agenten Sie verbinden möchten, lädt dann das Projekt herunter, baut und startet die App, richtet nur die ausgewählten Agenten ein und prüft, ob alles funktioniert.

## Alles, was Sie auf dem Schreibtisch bekommen

Nach dem Start gibt es auf dem Bildschirm genau zwei Dinge: den Charakter in der Ecke und einen kleinen Pfotenabdruck in der Menüleiste. Kein dauerhaftes Fenster, kein Chatfeld, nichts, das auf Ihrem Arbeitsbereich liegt. Panels erscheinen, wenn Sie sie verlangen, und verschwinden, wenn Sie woanders klicken oder Esc drücken.

| Interaktionsmenü | Wie es dem Charakter geht | Spiele |
| :---: | :---: | :---: |
| <img src="docs/screenshots/de-DE/menu.png" alt="Interaktionsmenü: Chat, Füttern, Spiele, Agent-Aufgaben, Status, Erinnerungen, Tagebuch, Charakter wechseln, Einstellungen" width="310"> | <img src="docs/screenshots/de-DE/status.png" alt="Stimmung, Energie, Sättigung, Neugier, Nähe und Langeweile, dazu Schlafen, Tanzen, Lesen und Malen" width="310"> | <img src="docs/screenshots/de-DE/games.png" alt="Schere Stein Papier, Angeln in der Bucht, Gomoku, Münzen fangen, Schreibtisch-Hürdenlauf, Verstecken, Mausjagd, Imbissbude" width="310"> |

Diese Aufnahmen stammen von einem isolierten Test-Build. Auf einem normalen Schreibtisch sehen Sie ausschließlich den Charakter selbst.

## So sprechen Sie mit ihm

| Was Sie tun möchten | Wie |
| --- | --- |
| Ihn begrüßen, wecken oder beim Verstecken finden | Einzelklick |
| Ein paar Worte wechseln | Doppelklick, tippen, Enter drücken. Shift + Enter fügt einen Zeilenumbruch ein, lange Antworten scrollen |
| Ihn woanders hinstellen | Ziehen und loslassen — er landet mit einem kleinen Hüpfen und schaut dann zur Bildschirmmitte |
| Das Menü öffnen | Rechtsklick, oder Control halten und klicken. Die untere Zeile verbirgt oder beendet |
| Ihn nach dem Verstecken zurückholen | Der Pfotenabdruck in der Menüleiste |

Antworten erscheinen über seinem Kopf. Beim Sprechen rührt sich sein Mund nicht; nur Pose und Ausdruck ändern sich.

## Er sucht sich selbst eine Beschäftigung

Er rennt niemals auf Ihrem Schreibtisch herum, während Sie arbeiten. Er bewegt sich nur oder versteckt sich, wenn Sie ein Spiel wie Mausjagd oder Verstecken starten.

| Modus | Tätigkeiten im Ruhezustand | Er meldet sich von sich aus |
| --- | --- | --- |
| Ruhig (Standard) | Beginnt etwa 1–2 Minuten, nachdem Sie zum ersten Mal inaktiv sind, danach ungefähr alle 6–12 Minuten | Mindestens 30 Minuten Abstand |
| Begleitung | Ungefähr alle 3–7 Minuten | Mindestens 15 Minuten Abstand |
| Arbeit | Pausiert die selbstgesteuerten Tätigkeiten | Erinnert Sie nur an Pausen |

Diese spontanen Zeilen werden lokal erzeugt, ohne Modell-Anfrage, und sie werden niemals zu einem langen Gespräch. Falls er zu redselig wird, schalten Sie „Gelegentlich etwas sagen“ (偶尔主动说一句) in den Einstellungen aus.

## Er erinnert sich wirklich an das, was Sie sagen

Sagen Sie im Chat „Merke dir: Ich mag Latte“, und er schreibt diesen Satz in seine eigenen Erinnerungen. Was er danach malt und sagt, wird von diesen Notizen geprägt. Sie können sie auch auf der Seite „Erinnerungen“ hinzufügen oder löschen.

## Er malt Bilder, die wirklich seine eigenen sind

Sagen Sie „Merke dir: Ich mag Gärten“, dann Rechtsklick → Status (状态) → Malen (画画), und öffnen Sie den Lebensordner (生活文件夹) — das frische Bild liegt in `Artwork`. Für das erste Bild des Tages hinterlässt er Ihnen außerdem einen Brief in `Gifts`.

| Erinnert sich an „Gärten, Burger“, bester Laune | Erinnert sich an „Regen, Tagträumerei“, gedrückter Stimmung |
| :---: | :---: |
| <img src="docs/artwork/de-DE/garden.png" alt="Patricks Bild ‚Tanzender Garten‘: warme Hügel mit Blumen und einem Burger" width="360"> | <img src="docs/artwork/de-DE/rainy.png" alt="Patricks Bild ‚Regen vermisst die Träume‘: tiefblaue Regenwolken und kreisende Linien" width="360"> |

Dieselbe Erinnerung in einer anderen Stimmung ergibt ein anderes Motiv, eine andere Palette und einen anderen Strich: die Stimmung verschiebt die Farben ins Warme oder Kalte, die Energie verändert, wie zitternd die Linien sind und wie voll das Bild wird, und eine Erinnerung, die er nicht einordnen kann, wird zu abstrakten Schleifen. Sein Tagebuch notiert den Titel, wie das Bild entstanden ist, und wie er sich in dem Moment fühlte.

Standardmäßig wird alles auf Ihrem Rechner gemalt — ohne Netzwerk, und es ist kein Text-zu-Bild-Modell. Wenn Sie lieber Ihr Chatmodell die Striche entwerfen lassen möchten, schalten Sie „Chatmodell malen lassen“ (让对话模型画画) für den aktuellen Charakter in den Einstellungen (设置) ein. Gesendet werden dann nur das Charakterprofil, sein Zustand, die drei jüngsten expliziten Erinnerungen und die Themen der letzten Tätigkeiten — niemals Chatprotokolle, Bildschirmfotos oder Tagebuchtexte. Das Modell liefert einen Titel plus geometrische Striche zurück, die lokal geprüft und in ein PNG gerastert werden. Ist das Modell nicht verfügbar oder antwortet es in einem ungültigen Format, malt er wieder selbst auf dem Rechner. Das kann Sie Geld kosten, also entscheiden Sie sich bewusst dafür.

## Mit deinen Coding-Agenten zusammenarbeiten (optional)

MochiDock sagt dir, wenn Claude Code, Codex, Qoder oder Hermes eine Aufgabe beendet oder auf deine Bestätigung wartet — und du kannst direkt beim Charakter antworten. Öffne das Menü → Einstellungen → Agent-Benachrichtigungen und klicke auf Verbinden, oder führe `mochi-notify setup` in `bin/` aus. Der Agent behält sein eigenes Fenster und seine Oberfläche.

| Agent | Was der Charakter meldet | Antwort vom Charakter |
| --- | --- | --- |
| Claude Code | Beendete Runden und Berechtigungsabfragen | Ja — setzt dieselbe Sitzung fort |
| Codex | Beendete Runden über `notify` | Nein — im Terminal weitermachen |
| Qoder | Beendete Runden und Berechtigungsabfragen über Desktop-Hooks | Nein — in Qoder weitermachen |
| Hermes | Jede abgeschlossene Runde über einen Plugin-Hook | Ja — setzt diese Sitzung fort |

Werden mehrere Agenten gleichzeitig fertig, werden die Meldungen gebündelt, in ruhigem Takt nacheinander gesprochen und auf der Pfote in der Menüleiste gezählt, bis du sie unter Agent-Aufgaben gelesen hast. Antworten laufen über die CLI des jeweiligen Agenten ohne dessen Oberfläche zu öffnen; Aufgaben mit interaktiver Berechtigungsabfrage erledigst du besser im Terminal.

- Alles bleibt lokal: Meldungen landen in `~/Library/Application Support/MochiDock/Inbox/` (0700), werden einmal gelesen und gelöscht und verlassen deinen Mac nie.
- Verbinden trägt MochiDocks Hook in die Konfiguration des Agenten ein (`~/.claude/settings.json`, `~/.codex/config.toml`, `~/.qoder/settings.json`, `~/.hermes/plugins`). Die Dateien von Claude Code, Codex und Qoder werden einmal als `*.bak-mochidock` gesichert; Trennen entfernt nur MochiDocks Einträge.
- Codex braucht einen Build, der `notify` liest; er meldet nur beendete Runden und nimmt noch keine Antworten vom Charakter an.
- Qoder nutzt die Hooks der Qoder-Desktop-App und meldet nur; Antworten vom Charakter werden noch nicht unterstützt.

## Wo er wohnt

Jeder Charakter bekommt einen eigenen Ordner unter `~/MochiDock/`, englisch benannt. Der „Lebensordner“ im Menü öffnet direkt das Verzeichnis des aktuellen Charakters.

| Ordner | Was darin liegt |
| --- | --- |
| `Profile` | Charakterbogen, Zustand, Sammelstücke, Portrait-Protokoll und Spielergebnisse |
| `Memories` | Die Dinge, von denen Sie ihn ausdrücklich haben behalten wollen |
| `Diary` | Sein Tag, der Zeit nach geordnet |
| `Chats` | Der Text der letzten Unterhaltungen |
| `Artwork` | Gemälde, automatische oder auf Anforderung |
| `Gifts` | Der Willkommensbrief, plus ein Brief beim ersten Bild jeden Tages |

Diese Dateien sind seine Notizen an Sie — lesen Sie sie, kopieren Sie sie, behalten Sie sie. Wenn Sie die Daten eines Charakters löschen, werden auch diese Aufzeichnungen gelöscht; Bilder und Geschenke bleiben. Wenn Sie einen importierten Charakter entfernen, wird sein Lebensordner niemals gelöscht.

## Geben Sie ihm mehr zu sagen (optional)

Ohne konfiguriertes Modell funktionieren die lokalen Antworten, das Füttern, die Spiele und das Malen weiterhin. Um ein eigenes Modell anzuschließen: Rechtsklick → Einstellungen → Modell konfigurieren (配置模型), Protokoll wählen, Basis-URL und Modellname eintragen, speichern, dann „Verbindung testen“ (测试连接) — es wird genau eine Testnachricht gesendet.

Unterstützt: OpenAI Chat Completions und kompatible Dienste, OpenAI Responses, Anthropic Messages, Google Gemini und Ollama. Sie geben nur die Basis-URL ein; der Anfragepfad wird für Sie ergänzt, aus `https://api.openai.com/v1` wird also `/chat/completions`. Entfernte Dienste erfordern HTTPS; `localhost` und `127.0.0.1` dürfen HTTP ohne Schlüssel verwenden.

Schlüssel bleiben auf diesem Mac, getrennt nach Protokoll und Host gespeichert. Ein leeres Feld übernimmt den Schlüssel derselben Verbindung. **Die App liest und schreibt niemals im macOS-Schlüsselbund, daher gibt es keine Autorisierungsabfragen.** Wenn Sie von einem älteren Build aufgestiegen sind, tragen Sie Ihren Schlüssel einmal unter Einstellungen → Modell konfigurieren ein; alte Schlüsselbundeinträge werden nicht gelesen, migriert oder gelöscht — entfernen Sie sie bei Bedarf selbst in der Schlüsselbundverwaltung.

## Privatsphäre

- **Aufzeichnungen bleiben lokal.** Unterhaltungen, Erinnerungen und Zustand existieren nur auf Ihrem Mac. Nichts wird hochgeladen, überwacht oder synchronisiert.
- **Er schaut nicht auf Ihren Bildschirm.** Das Bildschirmfoto-Werkzeug des Systems läuft nur, wenn Sie im Eingabefeld „Aufnahme“ (选区) wählen; Sie betrachten die Vorschau, bevor das Bild gesendet wird, und das Schließen des Eingabefelds verwirft es. Bilder werden niemals in den Chat-Verlauf geschrieben. „Porträt“ (留影) notiert nur die Pose des Charakters und die Zeit — es erfasst Ihren Schreibtisch nicht.
- **Was an das Modell geht.** Charakterprofil und Zustand, die Uhrzeit, bis zu den letzten 5 Gesprächsrunden, 12 explizite Erinnerungen und jedes Bild, das Sie selbst anhängen. Das Modell kann auf Ihrem Rechner nichts ausführen. Sie können die Unterhaltung leeren und die Erinnerungen getrennt löschen, bevor Sie den Anbieter wechseln.
- **Standardmäßig aus.** Das Erfassen des vorderen App-Namens, des Akkus und des Wetters ist alles aus, außer Sie schalten es ein. Bei eingeschaltetem Wetter werden die von Ihnen eingegebenen Längen- und Breitengrade einmal pro Stunde an Open-Meteo gesendet. Diktat nutzt die Systemerkennung für die aktuelle Oberflächensprache und braucht Ihre Berechtigung.

## Charakter wechseln, oder einen eigenen mitbringen

Mit „Charakter wechseln“ (换角色) können Sie zwischen den eingebauten Charakteren hin- und hergehen, ein Beispiel-Paket exportieren oder ein eigenes importieren. Nutzen Sie „Beispiel exportieren“ (导出示例), um einen Ordner zu erhalten, den Sie kopieren können: ein transparentes `idle.png` und ein `pet.json` genügen für den Anfang.

```json
{
  "version": 1,
  "name": "麦芽",
  "personality": "系蓝蝴蝶结的橘猫，外冷内热，喜欢晒太阳、读书，善于用一句俏皮话安慰人。",
  "fps": 8
}
```

Ersetzen Sie die Bilder und die Persönlichkeitszeile, wählen Sie „Importieren“ (导入), Vorschau ansehen und bestätigen Sie. Verwenden Sie nur Bilder, an denen Sie die Rechte haben. Patrick Star stammt aus einer animierten Serie eines Drittanbieters; die Dateien in diesem Repository dienen nur der Demonstration, also setzen Sie vor dem Veröffentlichen oder Verkaufen Ihren eigenen Charakter ein.

## Fragen

**Warum ist Patrick der erste Charakter?** Er steht in der Liste der eingebauten Charaktere an erster Stelle. Sobald Sie zu Malt wechseln, merkt sich die App Ihre Wahl.

**Teilen die beiden Charaktere ihre Erinnerungen?** Nein. Jeder hat eigene Erinnerungen, ein eigenes Tagebuch, eigene Bilder und eigene Einstellungen, einschließlich der Frage, ob das Modell malen darf.

**Verliere ich etwas, wenn ich die App beende?** Nein. Alles wird lokal gespeichert. Sichern Sie `~/Library/Application Support/MochiDock/` und `~/MochiDock/`, bevor Sie macOS neu installieren.

**Stört er?** Er sitzt in der Ecke und nimmt keinen Tastaturfokus, außer Sie öffnen selbst ein Panel. Er folgt dem aktuellen Space, und „Verbergen“ (隐藏) lässt ihn völlig verschwinden, bis Sie auf den Pfotenabdruck klicken.

<details>
<summary>Auf Ihrem Mac ausführen</summary>

Installieren Sie die Xcode Command Line Tools, Swift 5.9 oder neuer, und führen Sie im Projektstamm aus:

```sh
bash build.sh
open .build/MochiDock.app
```

Von da an genügt der zweite Befehl; beenden Sie die laufende Version, bevor Sie neu bauen. Das Skript kompiliert für Ihre eigene Architektur und signiert ad-hoc — es gibt keine Developer-ID-Signatur und keine Notarisierung. Wenn Sie die App verschieben oder neu signieren, kann macOS die Autorisierung für den Autostart erneut verlangen.

</details>

<details>
<summary>Format und Grenzen von Charakterpaketen</summary>

- Name 1–24 Zeichen, Persönlichkeit bis zu 500 Zeichen. `fps` ist 1–20, Standard 8. Die Konfigurationsdatei muss unter 16 KiB bleiben.
- Optionale Aktionen: `walk`, `talk`, `sleep`, `eat`, `drag`, `dance`, `read`, `draw`, `play`. Bis zu 8 Frames pro Aktion, benannt `walk.png`, `walk-2.png` … `walk-8.png`, ohne Lücken. Fehlende Aktionen fallen auf das Idle-Bild zurück; zum Sprechen wird immer der erste Idle-Frame verwendet.
- Die Bilder schauen standardmäßig nach rechts. Markieren Sie nach links blickende Posen mit `"leftFacing": ["idle", "draw"]`.
- Statische PNGs, 16–1024 px pro Seite, 2 MiB pro Bild, insgesamt 16 MiB und 20 Megapixel. Eine gemeinsame Canvas-Größe ist am einfachsten.
- Symbolische Links werden abgelehnt. Kopiert werden nur erkannte Konfigurationsfelder und Bilder, und Skripte in einem Paket werden niemals ausgeführt. Wenn Sie einen Charakter entfernen, wandert die importierte Kopie in den Papierkorb; Ihre Originaldateien bleiben unberührt.

</details>

<details>
<summary>Wo Schlüssel und Daten gespeichert werden</summary>

- Modellschlüssel werden mit AES-GCM aus CryptoKit verschlüsselt. Der Chiffretext liegt in `~/Library/Application Support/MochiDock/ModelKeys/`, und der zufällig erzeugte lokale Schlüssel liegt getrennt davon in `~/Library/Application Support/MochiDock Keys/`. Verzeichnisse sind 0700, Dateien 0600.
- Die Datenbank, die Verbindungseinstellungen und die lokalen Charakterpakete liegen in `~/Library/Application Support/MochiDock/`. Die Datenbank ist nicht zusätzlich verschlüsselt, und in den Lebensordnern steht lesbarer Klartext. Teilen Sie diese Verzeichnisse nicht; ein Prozess, der als Ihr Benutzer läuft und beide Orte lesen kann, kann die Schlüssel trotzdem entschlüsseln.

</details>
