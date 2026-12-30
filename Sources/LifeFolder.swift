import AppKit

final class LifeFolder {
  let root: URL
  private var written = [URL: Data]()

  init(root: URL) { self.root = root }

  private func directory(_ url: URL) throws -> URL {
    if !files.fileExists(atPath: url.path) {
      try files.createDirectory(
        at: url, withIntermediateDirectories: false, attributes: [.posixPermissions: 0o700])
    }
    let attrs = try files.attributesOfItem(atPath: url.path)
    guard attrs[.type] as? FileAttributeType == .typeDirectory else {
      throw problem(L10n.t("life.badDirectory"))
    }
    return url
  }

  func home(_ pet: Pack) throws -> URL {
    let name: String
    switch pet.id {
    case "star": name = "Star"
    case "cat": name = "Cat"
    default:
      guard let id = UUID(uuidString: pet.id) else { throw problem(L10n.t("life.unknownPet")) }
      name = "Custom-" + id.uuidString
    }
    return try directory(directory(root).appendingPathComponent(name))
  }

  private func sync(_ data: Data, to url: URL) throws {
    if written[url] == data && files.fileExists(atPath: url.path) { return }
    try data.write(to: url, options: .atomic)
    written[url] = data
  }

  func update(_ pet: Pack, life: Object) throws {
    let folder = try home(pet)
    func section(_ name: String) throws -> URL {
      try directory(folder.appendingPathComponent(name))
    }
    let profile = try section("Profile")
    let encoder = JSONEncoder()
    encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
    try sync(encoder.encode(pet.spec), to: profile.appendingPathComponent("pet.json"))
    var status = life
    let events = status.removeValue(forKey: "events") as? [Object] ?? []
    let memories = status.removeValue(forKey: "memory") as? [String] ?? []
    let history = status.removeValue(forKey: "history") as? [Object] ?? []
    let data = try JSONSerialization.data(
      withJSONObject: status, options: [.prettyPrinted, .sortedKeys])
    try sync(data, to: profile.appendingPathComponent("status.json"))
    let diary = events.map { entry in
      ["d", "h", "body"].compactMap { entry[$0] as? String }.joined(separator: "  ")
    }.joined(separator: "\n")
    let chat = history.map { row in
      let speaker = row["role"] as? String == "user" ? L10n.t("life.speakerMe") : L10n.petName(pet)
      return speaker + "：" + (row["content"] as? String ?? "")
    }.joined(separator: "\n\n")
    try sync(Data(diary.utf8), to: section("Diary").appendingPathComponent("entries.txt"))
    try sync(
      Data(memories.joined(separator: "\n").utf8),
      to: section("Memories").appendingPathComponent("memories.txt"))
    try sync(Data(chat.utf8), to: section("Chats").appendingPathComponent("history.txt"))
    _ = try section("Artwork")
    let gifts = try section("Gifts")
    let welcome = gifts.appendingPathComponent("Welcome.txt")
    if !files.fileExists(atPath: welcome.path) {
      let note = L10n.t("life.welcome", ["name": L10n.petName(pet)])
      try Data(note.utf8).write(to: welcome, options: .withoutOverwriting)
    }
  }

  func draw(_ pet: Pack, painting: Painting, automatic: Bool) throws -> (
    name: String, day: String, created: Bool
  ) {
    let folder = try home(pet)
    let artwork = try directory(folder.appendingPathComponent("Artwork"))
    let gifts = try directory(folder.appendingPathComponent("Gifts"))
    let date = DateFormatter()
    date.locale = Locale(identifier: "en_US_POSIX")
    date.dateFormat = "yyyy-MM-dd"
    let day = date.string(from: Date())
    if automatic {
      for prefix in ["Sketch", "Bay"] {
        let name = "\(prefix)-\(day).png"
        if files.fileExists(atPath: artwork.appendingPathComponent(name).path) {
          return (name, day, false)
        }
      }
    }
    let suffix = automatic ? "" : "-" + UUID().uuidString.prefix(8)
    let name = "Sketch-\(day)\(suffix).png"
    let target = artwork.appendingPathComponent(name)
    try painting.png(author: L10n.petName(pet), day: day).write(
      to: target, options: .withoutOverwriting)
    let letter = gifts.appendingPathComponent("Letter-\(day).txt")
    if !files.fileExists(atPath: letter.path) {
      let text = L10n.t(
        "life.letter",
        [
          "day": day, "title": painting.title, "note": painting.note, "name": name,
          "author": L10n.petName(pet),
        ])
      try Data(text.utf8).write(to: letter, options: .withoutOverwriting)
    }
    return (name, day, true)
  }
}
