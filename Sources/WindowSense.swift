import AppKit

struct WindowEdge {
  let number: Int
  let rect: NSRect
}

enum WindowSense {
  static var allowed: Bool { CGPreflightScreenCaptureAccess() }
  static func request() -> Bool { CGRequestScreenCaptureAccess() }

  private static let ignored: Set<String> = [
    "Window Server", "Dock", "SystemUIServer", "Control Center", "Notification Center",
  ]
  private static let mainHeight: CGFloat =
    NSScreen.screens.first { $0.frame.origin == .zero }?.frame.maxY
    ?? NSScreen.screens.first?.frame.maxY ?? 0

  private static func parse(_ info: [String: Any]) -> WindowEdge? {
    guard let layer = (info[kCGWindowLayer as String] as? NSNumber)?.intValue, layer == 0,
      let pid = (info[kCGWindowOwnerPID as String] as? NSNumber)?.int32Value,
      pid != ProcessInfo.processInfo.processIdentifier,
      let number = (info[kCGWindowNumber as String] as? NSNumber)?.intValue,
      let bounds = info[kCGWindowBounds as String] as? [String: Any],
      let cg = CGRect(dictionaryRepresentation: bounds as CFDictionary),
      let owner = info[kCGWindowOwnerName as String] as? String,
      !ignored.contains(owner)
    else { return nil }
    if let alpha = (info[kCGWindowAlpha as String] as? NSNumber)?.doubleValue, alpha < 0.05 {
      return nil
    }
    let rect = NSRect(
      x: cg.minX, y: mainHeight - cg.maxY, width: cg.width, height: cg.height)
    return WindowEdge(number: number, rect: rect)
  }

  static func edges() -> [WindowEdge] {
    guard allowed,
      let list = CGWindowListCopyWindowInfo(
        [.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]]
    else { return [] }
    return list.compactMap(parse).filter { $0.rect.width >= 160 && $0.rect.height >= 120 }
  }

  static func rect(number: Int) -> NSRect? {
    guard allowed,
      let list = CGWindowListCopyWindowInfo(
        [.optionOnScreenOnly, .optionIncludingWindow], CGWindowID(number)) as? [[String: Any]]
    else { return nil }
    return list.compactMap(parse).first { $0.number == number }?.rect
  }

  static func perchEdge(screen: NSRect, size: CGFloat, near x: CGFloat) -> WindowEdge? {
    let list = edges().filter { edge in
      let r = edge.rect
      guard min(r.maxX, screen.maxX) - max(r.minX, screen.minX) >= max(120, size / 2) else {
        return false
      }
      let top = r.maxY
      return top >= screen.minY + size * 0.4 && top <= screen.maxY - size * 0.95
    }
    guard !list.isEmpty else { return nil }
    let ranked = list.sorted { abs($0.rect.midX - x) < abs($1.rect.midX - x) }
    return ranked[Int.random(in: 0..<min(3, ranked.count))]
  }

  static func landingEdge(at origin: NSPoint, size: CGFloat, screen: NSRect) -> WindowEdge? {
    let centerX = origin.x + size / 2
    let base = screen.minY - size * 0.067
    for edge in edges() where edge.rect.minX <= centerX && edge.rect.maxX >= centerX {
      let top = edge.rect.maxY
      let target = top - size * 0.067
      guard top <= screen.maxY - size * 0.95, target >= base - 0.5,
        origin.y >= target - 1.5
      else { continue }
      return edge
    }
    return nil
  }
}
