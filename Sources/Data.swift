import AppKit
import CryptoKit
import ImageIO
import SQLite3

typealias Object = [String: Any]
let files = FileManager.default
let support = files.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
  .appendingPathComponent("MochiDock")
let packs = support.appendingPathComponent("Pets")
let actions = ["idle", "walk", "talk", "sleep", "eat", "drag", "dance", "read", "draw", "play"]
let builtIns = ["star", "cat"]
func pack(_ directories: [URL], id: String) -> Pack? {
  for directory in directories {
    if let pack = try? Pack(directory, id: id) { return pack }
  }
  return nil
}
func problem(_ message: String) -> NSError {
  NSError(domain: "MochiDock", code: 1, userInfo: [NSLocalizedDescriptionKey: message])
}
struct Pack {
  struct Spec: Codable {
    let version: Int
    let name, personality: String
    let fps: Int?
    let leftFacing: [String]?
  }
  var id: String, spec: Spec, frames: [String: [Data]] = [:]
  init(_ directory: URL, id: String) throws {
    self.id = id
    let err = problem(L10n.t("pack.choose"))
    guard !(try directory.resourceValues(forKeys: [.isSymbolicLinkKey]).isSymbolicLink ?? true)
    else { throw err }
    func file(_ name: String, _ max: Int) throws -> Data {
      let url = directory.appendingPathComponent(name)
      let info = try url.resourceValues(forKeys: [
        .isRegularFileKey, .isSymbolicLinkKey, .fileSizeKey,
      ])
      guard info.isRegularFile == true, info.isSymbolicLink == false,
        (info.fileSize ?? Int.max) <= max
      else { throw err }
      return try Data(contentsOf: url)
    }
    spec = try JSONDecoder().decode(Spec.self, from: file("pet.json", 16384))
    guard spec.version == 1, (1...24).contains(spec.name.count),
      !spec.name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
      spec.personality.count <= 500, (1...20).contains(spec.fps ?? 8)
    else { throw problem(L10n.t("pack.specInvalid")) }
    var total = 0
    var pixels = 0
    for action in actions {
      for index in 1...8 {
        let name = Pack.name(action, index)
        if !files.fileExists(atPath: directory.appendingPathComponent(name).path) { break }
        let data = try file(name, 2 * 1024 * 1024)
        total += data.count
        guard total <= 16 * 1024 * 1024, let src = CGImageSourceCreateWithData(data as CFData, nil),
          CGImageSourceGetType(src) as String? == "public.png", CGImageSourceGetCount(src) == 1,
          let props = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any],
          let w = props[kCGImagePropertyPixelWidth] as? Int,
          let h = props[kCGImagePropertyPixelHeight] as? Int, (16...1024).contains(w),
          (16...1024).contains(h), pixels + w * h <= 20_000_000,
          CGImageSourceCreateImageAtIndex(src, 0, nil) != nil
        else { throw problem(L10n.t("pack.frameInvalid", ["name": name])) }
        pixels += w * h
        frames[action, default: []].append(data)
      }
    }
    guard frames["idle"] != nil else { throw err }
  }
  static func name(_ key: String, _ i: Int) -> String { key + (i == 1 ? "" : "-\(i)") + ".png" }
  func write(_ dir: URL) throws {
    guard !files.fileExists(atPath: dir.path) else { throw problem(L10n.t("pack.exists")) }
    try files.createDirectory(at: dir, withIntermediateDirectories: false)
    do {
      try JSONEncoder().encode(spec).write(to: dir.appendingPathComponent("pet.json"))
      for (key, images) in frames {
        for (j, data) in images.enumerated() {
          try data.write(to: dir.appendingPathComponent(Pack.name(key, j + 1)))
        }
      }
    } catch {
      try? files.removeItem(at: dir)
      throw error
    }
  }
  func info(full: Bool) -> Object {
    var pictures = [String: String]()
    for (key, images) in frames where full || key == "idle" {
      pictures[key] = "data:image/png;base64," + images[0].base64EncodedString()
    }
    return [
      "id": id, "name": spec.name, "personality": spec.personality, "images": pictures,
      "count": frames.values.reduce(0) { $0 + $1.count },
    ]
  }
}
final class Store {
  private var db: OpaquePointer?
  init(_ url: URL) throws {
    guard sqlite3_open(url.path, &db) == SQLITE_OK,
      sqlite3_exec(
        db,
        "PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY, json TEXT NOT NULL)",
        nil, nil, nil) == SQLITE_OK
    else { throw problem(L10n.t("store.openFailed")) }
  }
  deinit { sqlite3_close(db) }
  func load() -> Object {
    var q: OpaquePointer?
    defer { sqlite3_finalize(q) }
    guard sqlite3_prepare_v2(db, "SELECT json FROM state WHERE id=1", -1, &q, nil) == SQLITE_OK,
      sqlite3_step(q) == SQLITE_ROW, let p = sqlite3_column_text(q, 0)
    else { return [:] }
    return (try? JSONSerialization.jsonObject(with: Data(String(cString: p).utf8)) as? Object)
      ?? [:]
  }
  func save(_ state: Object) throws {
    var q: OpaquePointer?
    defer { sqlite3_finalize(q) }
    let data = try JSONSerialization.data(withJSONObject: state)
    guard
      sqlite3_prepare_v2(db, "INSERT OR REPLACE INTO state VALUES (1,?)", -1, &q, nil) == SQLITE_OK,
      sqlite3_bind_text(
        q, 1, String(decoding: data, as: UTF8.self), -1,
        unsafeBitCast(-1, to: sqlite3_destructor_type.self)) == SQLITE_OK,
      sqlite3_step(q) == SQLITE_DONE
    else { throw problem(L10n.t("store.saveFailed")) }
  }
}
struct Connection: Codable {
  static let file = support.appendingPathComponent("connection.json")
  var url = "", model = "", api: API?
  var format: API { api ?? .chat }
  static func load() -> Self {
    (try? JSONDecoder().decode(Self.self, from: Data(contentsOf: file))) ?? Self()
  }
  var local: Bool { ["localhost", "127.0.0.1"].contains(endpoint?.host ?? "") }
  var endpoint: URL? {
    guard let u = URL(string: url), u.host?.isEmpty == false,
      u.scheme == "https"
        || (u.scheme == "http" && ["localhost", "127.0.0.1"].contains(u.host ?? "")), u.user == nil,
      u.password == nil, u.query == nil, u.fragment == nil, !model.isEmpty
    else { return nil }
    switch format {
    case .chat: return u.appendingPathComponent("chat/completions")
    case .responses: return u.appendingPathComponent("responses")
    case .anthropic: return u.appendingPathComponent("messages")
    case .ollama: return u.appendingPathComponent("api/chat")
    case .gemini:
      guard model.range(of: "^[a-zA-Z0-9][-a-zA-Z0-9_.]*$", options: .regularExpression) != nil
      else { return nil }
      return u.appendingPathComponent("models/" + model + ":streamGenerateContent").appending(
        queryItems: [URLQueryItem(name: "alt", value: "sse")])
    }
  }
  fileprivate var account: Data { Data((format.rawValue + "|" + url).utf8) }
}

struct LocalModelKeys {
  let root: URL
  private var directory: URL { root.appendingPathComponent("ModelKeys") }
  private var keyDirectory: URL {
    root.deletingLastPathComponent().appendingPathComponent(root.lastPathComponent + " Keys")
  }
  private var keyFile: URL { keyDirectory.appendingPathComponent("local.key") }

  private func file(for connection: Connection) -> URL {
    let id = SHA256.hash(data: connection.account).map { String(format: "%02x", $0) }.joined()
    return directory.appendingPathComponent(id + ".sealed")
  }

  private func ensurePrivate(_ folder: URL) throws {
    if !files.fileExists(atPath: folder.path) {
      try files.createDirectory(
        at: folder, withIntermediateDirectories: false, attributes: [.posixPermissions: 0o700])
    }
    let info = try files.attributesOfItem(atPath: folder.path)
    guard info[.type] as? FileAttributeType == .typeDirectory,
      info[.ownerAccountID] as? Int == Int(getuid()), info[.posixPermissions] as? Int == 0o700
    else { throw problem(L10n.t("keys.dirPerm")) }
  }

  private func readPrivate(_ file: URL) throws -> Data {
    let info = try files.attributesOfItem(atPath: file.path)
    guard info[.type] as? FileAttributeType == .typeRegular,
      info[.ownerAccountID] as? Int == Int(getuid()), info[.posixPermissions] as? Int == 0o600
    else { throw problem(L10n.t("keys.filePerm")) }
    return try Data(contentsOf: file)
  }

  private func localKey(create: Bool) throws -> SymmetricKey {
    if create && !files.fileExists(atPath: keyFile.path) {
      let key = SymmetricKey(size: .bits256)
      try key.withUnsafeBytes { try Data($0).write(to: keyFile, options: .withoutOverwriting) }
      try files.setAttributes([.posixPermissions: 0o600], ofItemAtPath: keyFile.path)
    }
    let data = try readPrivate(keyFile)
    guard data.count == 32 else { throw problem(L10n.t("keys.invalid")) }
    return SymmetricKey(data: data)
  }

  func token(for connection: Connection) -> String? {
    let file = file(for: connection)
    guard connection.endpoint != nil, files.fileExists(atPath: file.path) else { return nil }
    do {
      try ensurePrivate(directory)
      try ensurePrivate(keyDirectory)
      let box = try AES.GCM.SealedBox(combined: readPrivate(file))
      let data = try AES.GCM.open(
        box, using: localKey(create: false), authenticating: connection.account)
      return String(data: data, encoding: .utf8)
    } catch { return nil }
  }

  func save(_ connection: Connection, token: String) throws {
    guard connection.endpoint != nil else { throw problem(L10n.t("keys.endpoint")) }
    if !token.isEmpty {
      try ensurePrivate(directory)
      try ensurePrivate(keyDirectory)
      let box = try AES.GCM.seal(
        Data(token.utf8), using: localKey(create: true), authenticating: connection.account)
      guard let data = box.combined else { throw problem(L10n.t("keys.encryptFailed")) }
      let file = file(for: connection)
      try data.write(to: file, options: .atomic)
      try files.setAttributes([.posixPermissions: 0o600], ofItemAtPath: file.path)
    }
    try JSONEncoder().encode(connection).write(
      to: root.appendingPathComponent("connection.json"), options: .atomic)
  }

  func remove(for connection: Connection) throws {
    let file = file(for: connection)
    guard files.fileExists(atPath: file.path) else { return }
    try ensurePrivate(directory)
    guard unlink(file.path) == 0 else { throw problem(L10n.t("keys.removeFailed")) }
  }
}

final class NoRedirect: NSObject, URLSessionTaskDelegate {
  static func session() -> URLSession {
    let config = URLSessionConfiguration.ephemeral
    config.timeoutIntervalForResource = 120
    config.urlCredentialStorage = nil
    config.httpShouldSetCookies = false
    return URLSession(configuration: config, delegate: NoRedirect(), delegateQueue: nil)
  }

  func urlSession(
    _ session: URLSession, didReceive challenge: URLAuthenticationChallenge,
    completionHandler: @escaping (URLSession.AuthChallengeDisposition, URLCredential?) -> Void
  ) {
    let method = challenge.protectionSpace.authenticationMethod
    completionHandler(
      method == NSURLAuthenticationMethodServerTrust
        ? .performDefaultHandling : .cancelAuthenticationChallenge, nil)
  }

  func urlSession(
    _ session: URLSession, task: URLSessionTask,
    willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest,
    completionHandler: @escaping (URLRequest?) -> Void
  ) { completionHandler(nil) }
}
