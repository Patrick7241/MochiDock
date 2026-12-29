import Foundation

@main struct Checks {
  static func main() async throws {
    let base = CommandLine.arguments[1]
    let c = try JSONDecoder().decode(
      Connection.self, from: Data(#"{"url":"https://example.invalid/v1","model":"demo"}"#.utf8))
    precondition(c.endpoint?.path == "/v1/chat/completions")
    let session = NoRedirect.session()
    precondition(session.configuration.urlCredentialStorage == nil)
    session.invalidateAndCancel()
    try checkModelKeys(c)
    for url in [
      "http://example.invalid", "https://user@example.invalid", "https://example.invalid?key=a",
      "file:///tmp", "https://example.invalid#hash",
    ] {
      precondition(Connection(url: url, model: "demo").endpoint == nil)
    }
    precondition(Connection(url: base, model: "../x", api: .gemini).endpoint == nil)
    let messages: [Object] = [
      ["role": "system", "content": "SYS"], ["role": "user", "content": "Hi"],
      ["role": "assistant", "content": "Hello"], ["role": "user", "content": "TEST"],
    ]
    do {
      _ = try Chat.chunk(#"{"code":401,"message":"token required","data":null}"#, .chat)
      fatalError()
    } catch { precondition(error.localizedDescription.contains("认证失败")) }
    for api in API.allCases {
      for mode in ["stream", "json"] {
        let connection = Connection(url: base + "/" + mode, model: "demo", api: api)
        let text = try await Chat.send(
          connection, api == .ollama ? "" : "fixture", messages,
          image: "data:image/jpeg;base64,YQ=="
        ) { _ in }
        precondition(text == "你好")
      }
      do {
        _ = try Chat.chunk(#"{"error":{"message":"private"}}"#, api)
        fatalError()
      } catch { precondition(!error.localizedDescription.contains("private")) }
      print(api.rawValue, "OK")
    }
    for (route, code) in [("denied", "401"), ("redirect", "302")] {
      do {
        _ = try await Chat.send(
          Connection(url: base + "/" + route, model: "demo"), "fixture", messages
        ) { _ in }
        fatalError()
      } catch { precondition(error.localizedDescription.contains(code)) }
    }
    let folder = files.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    try files.createDirectory(at: folder, withIntermediateDirectories: false)
    defer { try? files.removeItem(at: folder) }
    let pack = try Pack(URL(fileURLWithPath: "docs/assets/cat"), id: "cat")
    for id in builtIns {
      let builtin = try Pack(URL(fileURLWithPath: "docs/assets/" + id), id: id)
      precondition(builtin.frames["idle"]?.count == 1, "\(id) needs one idle frame")
      precondition(builtin.spec.leftFacing?.allSatisfy { builtin.frames[$0] != nil } ?? true)
      precondition(builtin.frames.values.allSatisfy { $0.count >= 1 && $0.count <= 8 })
    }
    print("Built-in packs: \(builtIns.joined(separator: ", ")) OK")
    try await checkPainting(pack, folder: folder, base: base)
    let dest = folder.appendingPathComponent("copy")
    try pack.write(dest)
    let copy = try Pack(dest, id: "other")
    precondition(copy.frames == pack.frames)
    try files.createSymbolicLink(
      at: dest.appendingPathComponent("walk-2.png"),
      withDestinationURL: dest.appendingPathComponent("idle.png"))
    precondition((try? Pack(dest, id: "linked")) == nil)
    let db = try Store(folder.appendingPathComponent("test.sqlite"))
    try db.save(["active": "other"])
    precondition(db.load()["active"] as? String == "other")
    let now = 1_800_000_000.0
    let valid: Object = [
      "v": 1, "agent": "claude", "event": "done", "session": "abc-123", "title": "重构\n 项目",
      "message": "  完成\t了  ", "cwd": "/Users/x/proj", "at": now - 1,
    ]
    let parsed = AgentEvent.parse(try JSONSerialization.data(withJSONObject: valid), id: "f1", now: now)
    precondition(parsed?["id"] as? String == "f1")
    precondition(parsed?["agent"] as? String == "claude" && parsed?["event"] as? String == "done")
    precondition(parsed?["session"] as? String == "abc-123")
    precondition(parsed?["title"] as? String == "重构 项目" && parsed?["message"] as? String == "完成 了")
    precondition(parsed?["cwd"] as? String == "/Users/x/proj" && parsed?["at"] as? Double == now - 1)
    for bad in [
      Data(repeating: 0x20, count: 16385), Data("nope".utf8), Data("[]".utf8),
      try JSONSerialization.data(withJSONObject: ["v": 2, "agent": "claude", "event": "done"]),
      try JSONSerialization.data(withJSONObject: ["v": 1, "agent": "Claude", "event": "done"]),
      try JSONSerialization.data(withJSONObject: ["v": 1, "agent": "claude", "event": "finished"]),
      try JSONSerialization.data(withJSONObject: ["v": 1, "agent": "claude"]),
    ] {
      precondition(AgentEvent.parse(bad, now: now) == nil)
    }
    var odd = valid
    odd["session"] = "bad session/"
    odd["cwd"] = "relative"
    odd["at"] = 5
    odd["message"] = String(repeating: "字", count: 500)
    let clamped = AgentEvent.parse(try JSONSerialization.data(withJSONObject: odd), now: now)
    precondition(clamped?["session"] as? String == "" && clamped?["cwd"] as? String == "")
    precondition(clamped?["at"] as? Double == now)
    precondition((clamped?["message"] as? String)?.count == 300)
    print("Agent inbox event validation OK")
    print("URL policy, redirect, HTTP error, pack, SQLite OK")
  }

  static func checkModelKeys(_ c: Connection) throws {
    let tmp = files.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    let root = tmp.appendingPathComponent("MochiDock")
    try files.createDirectory(at: root, withIntermediateDirectories: true)
    defer { try? files.removeItem(at: tmp) }
    let keys = LocalModelKeys(root: root)
    let other = Connection(url: c.url, model: c.model, api: .responses)
    let elsewhere = Connection(url: "https://other.invalid", model: c.model)
    let first = UUID().uuidString
    let second = UUID().uuidString
    precondition(keys.token(for: c) == nil)
    try keys.save(c, token: first)
    let reopened = LocalModelKeys(root: root)
    precondition(reopened.token(for: c) == first)
    precondition(keys.token(for: other) == nil && keys.token(for: elsewhere) == nil)
    let dir = root.appendingPathComponent("ModelKeys")
    let keyDir = tmp.appendingPathComponent("MochiDock Keys")
    let sealed = try files.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)[0]
    for url in [dir, keyDir, sealed, keyDir.appendingPathComponent("local.key")] {
      let attrs = try files.attributesOfItem(atPath: url.path)
      let folder = attrs[.type] as? FileAttributeType == .typeDirectory
      precondition(attrs[.posixPermissions] as? Int == (folder ? 0o700 : 0o600))
    }
    for url in [sealed, root.appendingPathComponent("connection.json")] {
      let bytes = try Data(contentsOf: url)
      precondition(bytes.range(of: Data(first.utf8)) == nil)
    }
    try keys.save(c, token: "")
    precondition(keys.token(for: c) == first)
    try keys.save(c, token: second)
    try keys.save(other, token: first)
    precondition(reopened.token(for: c) == second && reopened.token(for: other) == first)
    try Data("damaged".utf8).write(to: sealed)
    precondition(keys.token(for: c) == nil && keys.token(for: other) == first)
    try keys.save(c, token: second)
    precondition(reopened.token(for: c) == second)
    try keys.remove(for: c)
    try keys.remove(for: c)
    precondition(keys.token(for: c) == nil && keys.token(for: other) == first)
    print(
      "Local model keys: restart, permissions, isolation, replacement, damaged file, removal OK")
  }

  @MainActor static func checkPainting(_ pet: Pack, folder: URL, base: String) async throws {
    func paint(_ memory: String, _ joy: Double = 90, _ energy: Double = 82) -> Painting {
      Painting(
        personality: pet.spec.personality,
        life: ["memory": [memory], "joy": joy, "energy": energy, "events": [["body": "一起玩了游戏。"]]],
        variation: 0.42)
    }
    let flowers = paint("喜欢花园")
    let moon = paint("喜欢星空")
    let quiet = paint("喜欢花园", 16)
    precondition(flowers.subject == .bloom && flowers.companion == .game && moon.subject == .space)
    precondition(quiet.subject == flowers.subject && quiet.title != flowers.title)
    precondition(paint("一个秘密约定").subject == .dream)
    precondition(Painting(personality: "喜欢咖啡", life: [:]).subject == .coffee)
    precondition(Painting(personality: "", life: ["events": [["body": "读了几页书"]]]).subject == .book)
    func render(_ painting: Painting) throws -> Data {
      try painting.png(author: pet.spec.name, day: "2026-01-01")
    }
    let image = try render(flowers)
    for variant in [moon, quiet, paint("喜欢花园", 90, 10), paint("喜欢花园和小猫")] {
      let other = try render(variant)
      precondition(other != image)
    }
    let repeated = try render(paint("喜欢花园"))
    precondition(repeated == image)
    var picture = Painting(
      personality: pet.spec.personality,
      life: [
        "memory": ["喜欢花园", "喜欢雨", "喜欢音乐", "not-sent"], "history": [["content": "not-sent"]],
        "events": [["body": "玩了游戏 not-sent"]],
      ])
    let answer = try await Chat.send(
      Connection(url: base + "/art", model: "demo"), "", picture.messages
    ) { _ in }
    for bad in [
      "{}", answer.replacingOccurrences(of: "春天来信", with: "喜欢花园"),
      answer.replacingOccurrences(of: "[0,2,60", with: "[0,7,60"),
      answer.replacingOccurrences(of: "[0,2,60", with: "[0,2,999"),
      answer.replacingOccurrences(of: "[0,2,60", with: "[0,2"),
      answer.replacingOccurrences(of: "春天来信", with: "<script>"),
    ] {
      picture.useSketch(bad)
      precondition(picture.method == "本机绘制")
    }
    picture.useSketch(answer)
    precondition(picture.title == "春天来信" && picture.method == "模型构图")
    let library = LifeFolder(root: folder)
    let work = try library.draw(pet, painting: picture, automatic: true)
    let home = try library.home(pet)
    let letter = home.appendingPathComponent("Gifts/Letter-\(work.day).txt")
    let content = try String(contentsOf: letter, encoding: .utf8)
    precondition(
      content.contains(work.name) && content.contains(picture.title)
        && !content.contains("not-sent"))
    let again = try library.draw(pet, painting: moon, automatic: true)
    let next = try library.draw(pet, painting: moon, automatic: false)
    let kept = try String(contentsOf: letter, encoding: .utf8)
    precondition(!again.created && next.name != work.name && kept == content)
    try files.moveItem(
      at: home.appendingPathComponent("Artwork/" + work.name),
      to: home.appendingPathComponent("Artwork/Bay-\(work.day).png"))
    let old = try library.draw(pet, painting: moon, automatic: true)
    precondition(!old.created && old.name.hasPrefix("Bay-"))
    print(
      "Painting: memory, mood, energy, offline, model, privacy, invalid marks, daily gifts and legacy art OK"
    )
  }
}
