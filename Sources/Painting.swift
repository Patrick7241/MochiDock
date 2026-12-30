import AppKit

struct Painting {
  enum Motif: String {
    case cat = "小猫"
    case fish = "游鱼"
    case bloom = "花园"
    case tree = "森林"
    case hills = "远山"
    case space = "星球"
    case rain = "雨滴"
    case coffee = "热饮"
    case burger = "汉堡"
    case book = "故事书"
    case music = "旋律"
    case game = "游戏机"
    case dream = "梦境"

    var key: String { String(describing: self) }
    var label: String { L10n.t("motif." + key) }

    static func themes(_ text: String) -> [Motif] {
      let words = text.lowercased()
      let vocabulary: [(Motif, [String])] = [
        (
          .cat,
          [
            "猫", "喵", "cat", "kitten", "chat", "katze", "kater", "gato", "gatito", "кошка", "кот",
            "котёнок", "котенок", "고양이", "ねこ", "ネコ",
          ]
        ),
        (
          .fish,
          [
            "鱼", "鲸", "大海", "海底", "海滩", "贝壳", "ocean", "fish", "poisson", "océan", "fisch",
            "meer", "pez", "océano", "oceano", "peixe", "рыба", "море", "океан", "물고기", "바다",
            "さかな", "魚",
          ]
        ),
        (
          .bloom,
          [
            "花", "玫瑰", "向日葵", "春天", "flower", "rose", "fleur", "jardin", "printemps", "blume",
            "garten", "frühling", "flor", "jardín", "primavera", "цветок", "цветы", "сад", "весна",
            "꽃", "정원", "봄", "庭", "春",
          ]
        ),
        (
          .tree,
          [
            "树", "森林", "树林", "forest", "tree", "arbre", "forêt", "baum", "wald", "árbol",
            "bosque", "дерев", "лес", "나무", "숲", "木", "森",
          ]
        ),
        (
          .hills,
          [
            "山", "远足", "徒步", "mountain", "montagne", "colline", "randonnée", "berg", "wandern",
            "hügel", "montaña", "colina", "senderismo", "гора", "горы", "поход", "холм", "산", "등산",
            "やま", "ハイキング",
          ]
        ),
        (
          .space,
          [
            "星空", "宇宙", "太空", "月亮", "星星", "行星", "planet", "moon", "étoile", "lune", "espace",
            "univers", "stern", "mond", "weltall", "estrella", "luna", "espacio", "universo",
            "звезда", "звёзды", "луна", "космос", "вселенная", "планета", "별", "달", "우주", "행성",
            "星", "月", "宇宙",
          ]
        ),
        (
          .rain,
          ["雨", "水滴", "rain", "pluie", "regen", "lluvia", "chuva", "дождь", "비"]
        ),
        (
          .coffee,
          [
            "拿铁", "咖啡", "牛奶", "茶", "可可", "coffee", "latte", "café", "lait", "thé", "kaffee",
            "tee", "milch", "kakao", "leche", "té", "leite", "chá", "кофе", "чай", "молоко", "какао",
            "커피", "라떼", "우유", "차", "コーヒー", "ラテ", "お茶", "ミルク",
          ]
        ),
        (
          .burger,
          ["汉堡", "burger", "hamburger", "hamburguesa", "hambúrguer", "гамбургер", "햄버거", "ハンバーガー"]
        ),
        (
          .book,
          [
            "书", "阅读", "故事", "book", "livre", "lecture", "histoire", "buch", "lesen", "geschichte",
            "libro", "lectura", "historia", "livro", "leitura", "história", "книга", "чтение",
            "история", "책", "독서", "이야기", "本", "読書", "物語",
          ]
        ),
        (
          .music,
          [
            "歌", "琴", "音乐", "旋律", "music", "chanson", "musique", "mélodie", "lied", "musik",
            "melodie", "canción", "música", "melodía", "canção", "melodia", "песня", "музыка",
            "мелодия", "노래", "음악", "멜로디", "音楽", "メロディ",
          ]
        ),
        (
          .game,
          [
            "游戏", "五子棋", "猜拳", "捉迷藏", "game", "jeu", "console", "spiel", "juego", "jogo",
            "игра", "игры", "게임", "놀이", "ゲーム", "遊び",
          ]
        ),
        (
          .dream,
          [
            "梦", "睡", "发呆", "dream", "rêve", "dormir", "traum", "schlaf", "sueño", "sonho",
            "сон", "мечта", "спать", "꿈", "잠", "夢", "眠",
          ]
        ),
      ]
      return vocabulary.compactMap { motif, keys in
        keys.contains(where: words.contains) ? motif : nil
      }
    }
  }

  let subject, companion: Motif
  let joy, energy, curiosity, bond, phase, variation: CGFloat
  let inspiration: String
  private let memories: [String]
  private let experience: Motif?
  private let personality: String
  private let food: Int
  private var sketch: Sketch?

  init(personality: String, life: Object, variation: CGFloat = .random(in: 0..<1)) {
    self.personality = personality
    self.variation = variation
    func level(_ key: String) -> CGFloat {
      min(100, max(0, CGFloat((life[key] as? NSNumber)?.doubleValue ?? 50))) / 100
    }
    joy = level("joy")
    energy = level("energy")
    curiosity = level("curiosity")
    bond = level("bond")
    food = Int(level("food") * 100)
    let memory = Array((life["memory"] as? [String] ?? []).prefix(12))
    memories = memory
    let events = (life["events"] as? [Object] ?? []).suffix(16).reversed()
    let recent = events.compactMap { row -> Motif? in
      guard let text = row["body"] as? String, !text.contains("Artwork/") else { return nil }
      return Motif.themes(text).first
    }.first
    experience = recent
    let remembered = memory.flatMap(Motif.themes)
    let tastes = Motif.themes(personality)
    let impulse: Motif = food < 22 ? .burger : energy < 0.3 ? .dream : joy < 0.4 ? .rain : .bloom
    let focus: Motif
    if !remembered.isEmpty {
      let index = Int(pow(variation, 3) * CGFloat(remembered.count))
      focus = remembered[index]
      inspiration = L10n.t("insp.remembered", ["subject": focus.label])
    } else if !memory.isEmpty {
      focus = .dream
      inspiration = L10n.t("insp.memory")
    } else if let recent {
      focus = recent
      inspiration = L10n.t("insp.recent", ["subject": focus.label])
    } else {
      focus = tastes.isEmpty ? impulse : tastes[Int(variation * CGFloat(tastes.count))]
      inspiration = L10n.t("insp.mood", ["subject": focus.label])
    }
    subject = focus
    let extras = remembered + [recent].compactMap { $0 } + tastes + [impulse]
    companion = extras.first(where: { $0 != focus }) ?? (focus == .space ? .bloom : .space)
    let rhythm = (personality + memory.joined(separator: "·")).utf8.reduce(0) {
      ($0 * 31 + Int($1)) % 65521
    }
    phase = CGFloat(rhythm) / 65521 * 2 * .pi
  }

  var title: String {
    if let sketch { return sketch.title }
    if variation > 0.65 && energy >= 0.3 {
      return L10n.t(
        joy < 0.4 ? "title.miss" : "title.meet",
        ["subject": subject.label, "companion": companion.label])
    }
    let tone = energy < 0.3 ? "title.dreamy" : joy < 0.4 ? "title.blue" : joy < 0.7 ? "title.slow" : "title.dancing"
    return L10n.t(tone, ["subject": subject.label])
  }
  var method: String { L10n.t(sketch == nil ? "paint.method.local" : "paint.method.model") }
  var note: String {
    let feeling =
      energy < 0.3
      ? L10n.t("feeling.tired")
      : joy < 0.4 ? L10n.t("feeling.low") : joy < 0.7 ? L10n.t("feeling.quiet") : L10n.t("feeling.happy")
    return (sketch == nil ? inspiration : "") + feeling
  }

  var messages: [Object] {
    let context: Object = [
      L10n.t("ctx.personality"): personality, L10n.t("ctx.memory"): Array(memories.prefix(3)),
      L10n.t("ctx.recent"): experience?.label ?? "",
      L10n.t("ctx.mood"): Int(joy * 100), L10n.t("ctx.energy"): Int(energy * 100),
      L10n.t("ctx.fullness"): food, L10n.t("ctx.bond"): Int(bond * 100),
      L10n.t("ctx.curiosity"): Int(curiosity * 100),
    ]
    let data = try! JSONSerialization.data(withJSONObject: context)
    return [
      ["role": "system", "content": L10n.t("paint.instructions")],
      ["role": "user", "content": String(decoding: data, as: UTF8.self)],
    ]
  }

  private struct Sketch: Decodable {
    let title: String
    let marks: [[CGFloat]]
    static func valid(_ row: [CGFloat]) -> Bool {
      guard (6...27).contains(row.count), row.allSatisfy({ $0.isFinite && (0...120).contains($0) }),
        row[1].rounded() == row[1], row[1] <= 6
      else { return false }
      switch row[0] {
      case 0: return row.count == 6 && row[3] <= 72 && row[4] > 0 && row[5] > 0
      case 1: guard row.count >= 8 && row.count.isMultiple(of: 2) else { return false }
      case 2: guard !row.count.isMultiple(of: 2) && (0.2...5).contains(row[2]) else { return false }
      default: return false
      }
      return stride(from: row.count - 1, through: 3, by: -2).allSatisfy { row[$0] <= 72 }
    }
  }

  private static func titleValid(_ title: String) -> Bool {
    let trimmed = title.trimmingCharacters(in: .whitespacesAndNewlines)
    guard trimmed == title, !title.isEmpty else { return false }
    if L10n.lang == "zh-CN" || L10n.lang == "zh-TW" {
      return title.range(of: "^[一-龥]{2,8}$", options: .regularExpression) != nil
    }
    guard title.count <= 48, title.rangeOfCharacter(from: .alphanumerics) != nil else { return false }
    return title.range(of: "^[\\p{L}\\p{M}\\p{N} '’\\-]{2,48}$", options: .regularExpression) != nil
  }

  mutating func useSketch(_ reply: String) {
    guard reply.utf8.count <= 16384, let start = reply.firstIndex(of: "{"),
      let end = reply.lastIndex(of: "}"), start < end,
      let result = try? JSONDecoder().decode(Sketch.self, from: Data(reply[start...end].utf8)),
      Self.titleValid(result.title),
      !memories.contains(where: { $0.contains(result.title) }),
      (6...48).contains(result.marks.count), result.marks.allSatisfy(Sketch.valid),
      Set(result.marks.map { $0[1] }).count >= 3
    else { return }
    sketch = result
  }

  func png(author: String, day: String) throws -> Data {
    guard
      let bitmap = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: 1280, pixelsHigh: 860, bitsPerSample: 8,
        samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
        bytesPerRow: 0, bitsPerPixel: 0),
      let context = NSGraphicsContext(bitmapImageRep: bitmap)
    else { throw problem(L10n.t("paint.canvasFailed")) }
    NSGraphicsContext.saveGraphicsState()
    defer { NSGraphicsContext.restoreGraphicsState() }
    NSGraphicsContext.current = context
    let ctx = context.cgContext
    let brush = Brush(ctx, joy: joy)
    brush.colors[1].setFill()
    NSRect(x: 0, y: 0, width: 1280, height: 860).fill()
    ctx.saveGState()
    ctx.translateBy(x: 40, y: 820)
    ctx.scaleBy(x: 10, y: -10)
    ctx.clip(to: CGRect(x: 0, y: 0, width: 120, height: 72))
    ctx.setLineJoin(.round)
    ctx.setLineCap(.round)
    brush.colors[6].setFill()
    ctx.fill(CGRect(x: 0, y: 0, width: 120, height: 72))
    if let sketch {
      for row in sketch.marks {
        let c = Int(row[1])
        switch row[0] {
        case 0: brush.oval(c, row[2], row[3], row[4], row[5])
        case 1: brush.path(c, Array(row.dropFirst(2)))
        default: brush.path(c, Array(row.dropFirst(3)), width: row[2])
        }
      }
    } else {
      compose(brush)
    }
    ctx.restoreGState()
    let signature = author + "   /   " + day
    let small: [NSAttributedString.Key: Any] = [
      .font: NSFont.monospacedSystemFont(ofSize: 21, weight: .medium),
      .foregroundColor: brush.colors[0],
    ]
    let signatureWidth = signature.size(withAttributes: small).width
    signature.draw(
      at: NSPoint(x: 1238 - signatureWidth, y: 39),
      withAttributes: small)
    let available = max(120, 1238 - 42 - signatureWidth - 28)
    var titleSize: CGFloat = 29
    var titleStyle: [NSAttributedString.Key: Any] = [
      .font: NSFont.systemFont(ofSize: titleSize, weight: .semibold), .foregroundColor: brush.colors[0],
    ]
    while titleSize > 13 && title.size(withAttributes: titleStyle).width > available {
      titleSize -= 1
      titleStyle[.font] = NSFont.systemFont(ofSize: titleSize, weight: .semibold)
    }
    title.draw(at: NSPoint(x: 42, y: 35), withAttributes: titleStyle)
    guard let data = bitmap.representation(using: .png, properties: [:]) else {
      throw problem(L10n.t("paint.saveFailed"))
    }
    return data
  }
}
