import Foundation

enum AgentEvent {
  static let kinds = ["done", "needs-input", "error", "info"]

  private static func clean(_ value: Any?, _ limit: Int) -> String {
    guard let text = value as? String else { return "" }
    let collapsed = text.split(whereSeparator: { $0.isWhitespace || $0.isNewline }).joined(separator: " ")
    let safe = String(
      collapsed.unicodeScalars.filter { $0.value >= 0x20 && $0.value != 0x7f }.prefix(limit))
    return safe.trimmingCharacters(in: .whitespaces)
  }

  private static func match(_ text: String, _ pattern: String) -> Bool {
    text.range(of: pattern, options: .regularExpression) != nil
  }

  /// Validates one inbox file. Unknown fields are ignored and every string is bounded.
  static func parse(_ data: Data, id: String = UUID().uuidString, now: Double = Date().timeIntervalSince1970)
    -> Object?
  {
    guard data.count <= 16384, let raw = try? JSONSerialization.jsonObject(with: data) as? Object,
      let version = raw["v"] as? Int, version == 1,
      let agent = raw["agent"] as? String, match(agent, "^[a-z0-9][a-z0-9-]{0,23}$"),
      let event = raw["event"] as? String, kinds.contains(event)
    else { return nil }
    let session = clean(raw["session"], 128)
    let cwd = clean(raw["cwd"], 512)
    var at = (raw["at"] as? NSNumber)?.doubleValue ?? now
    if !at.isFinite || at < 1_000_000_000 || at > now + 86400 { at = now }
    return [
      "id": id,
      "agent": agent,
      "event": event,
      "session": match(session, "^[A-Za-z0-9][A-Za-z0-9._:@-]{0,127}$") ? session : "",
      "title": clean(raw["title"], 80),
      "message": clean(raw["message"], 300),
      "cwd": cwd.hasPrefix("/") ? cwd : "",
      "at": at,
    ]
  }
}

final class AgentInbox {
  let root: URL
  var pending: URL { root.appendingPathComponent("pending") }
  var onEvents: ([Object]) -> Void = { _ in }
  private var source: DispatchSourceFileSystemObject?
  private var fd: Int32 = -1

  init(root: URL) { self.root = root }
  deinit { stop() }

  private func ensureDirs() -> Bool {
    for url in [root, pending] {
      var isDir: ObjCBool = false
      if files.fileExists(atPath: url.path, isDirectory: &isDir) {
        guard isDir.boolValue,
          (try? url.resourceValues(forKeys: [.isSymbolicLinkKey]).isSymbolicLink) == false
        else { return false }
      } else {
        do {
          try files.createDirectory(
            at: url, withIntermediateDirectories: url == root,
            attributes: [.posixPermissions: 0o700])
        } catch { return false }
      }
      try? files.setAttributes([.posixPermissions: 0o700], ofItemAtPath: url.path)
    }
    return true
  }

  func start() {
    guard ensureDirs() else { return }
    scan()
    watch()
  }

  func stop() {
    source?.cancel()
    source = nil
    fd = -1
  }

  private func watch() {
    let descriptor = open(pending.path, O_EVTONLY)
    guard descriptor >= 0 else { return }
    fd = descriptor
    let source = DispatchSource.makeFileSystemObjectSource(
      fileDescriptor: descriptor, eventMask: [.write, .delete, .rename, .revoke], queue: .main)
    source.setEventHandler { [weak self, weak source] in
      guard let self else { return }
      let flags = source?.data ?? []
      if !flags.isDisjoint(with: [.delete, .rename, .revoke]) {
        self.stop()
        guard self.ensureDirs() else { return }
        self.watch()
      }
      self.scan()
    }
    source.setCancelHandler { close(descriptor) }
    self.source = source
    source.resume()
  }

  /// Drains the pending directory. Every queued file is removed after one read attempt.
  func scan() {
    guard let names = try? files.contentsOfDirectory(atPath: pending.path) else { return }
    var events: [Object] = []
    for name in names.sorted() where !name.hasPrefix(".") {
      let url = pending.appendingPathComponent(name)
      guard let attrs = try? files.attributesOfItem(atPath: url.path),
        attrs[.type] as? FileAttributeType == .typeRegular,
        attrs[.ownerAccountID] as? Int == Int(getuid()),
        let size = attrs[.size] as? Int, size <= 16384
      else { continue }
      let data = try? Data(contentsOf: url)
      try? files.removeItem(at: url)
      if let data, let event = AgentEvent.parse(data, id: name) { events.append(event) }
    }
    if !events.isEmpty { onEvents(events) }
  }
}
