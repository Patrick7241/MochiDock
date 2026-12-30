import AppKit
import QuartzCore

final class Avatar: NSView {
  var gear = "" { didSet { needsDisplay = true } }
  var still = true { didSet { needsDisplay = true } }
  var images = [String: [NSImage]](), pose = "idle", fps = 8
  var leftFacing = Set<String>()
  var facesRight = false { didSet { if oldValue != facesRight { needsDisplay = true } } }
  var menuPress = false
  var start = 0.0, moved = false, origin = NSPoint.zero, point = NSPoint.zero
  var event: (String) -> Void = { _ in }
  override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
  var tap: Timer?
  override func mouseDown(with e: NSEvent) {
    tap?.invalidate()
    menuPress = e.modifierFlags.contains(.control)
    if menuPress {
      event("menu")
      return
    }
    point = NSEvent.mouseLocation
    origin = window!.frame.origin
    moved = false
  }
  override func mouseDragged(with e: NSEvent) {
    guard !menuPress else { return }
    let p = NSEvent.mouseLocation
    if !moved && hypot(p.x - point.x, p.y - point.y) < 4 { return }
    if !moved {
      moved = true
      event("drag")
    }
    window?.setFrameOrigin(NSPoint(x: origin.x + p.x - point.x, y: origin.y + p.y - point.y))
  }
  override func mouseUp(with e: NSEvent) {
    if menuPress {
      menuPress = false
      return
    }
    if moved {
      moved = false
      event("drop")
    } else if e.clickCount >= 2 {
      event("chat")
    } else {
      tap = Timer.scheduledTimer(withTimeInterval: NSEvent.doubleClickInterval, repeats: false) {
        [weak self] _ in self?.event("tap")
      }
    }
  }
  override func rightMouseDown(with e: NSEvent) {
    tap?.invalidate()
    event("menu")
  }
  var frozen: Bool { pose == "talk" || (still && (pose == "idle" || pose == "sleep")) }
  var imageKey: String { pose == "talk" || images[pose] == nil ? "idle" : pose }
  var mirrored: Bool { facesRight == leftFacing.contains(imageKey) }
  override func draw(_ rect: NSRect) {
    guard let frames = images[imageKey],
      let ctx = NSGraphicsContext.current?.cgContext
    else { return }
    let time = frozen ? 0 : CACurrentMediaTime() - start
    let w = bounds.width
    let walk = pose == "walk"
    let sleep = pose == "sleep"
    let dance = pose == "dance"
    let resting = pose == "idle" || sleep
    let speed = walk ? 12.0 : resting ? 1.0 : dance ? 9.0 : 3.0
    let wave = sin(speed * time)
    let stretch = 1 + wave * (walk || dance ? 0.032 : resting ? 0.004 : 0.009)
    let hop = walk || dance ? abs(wave) * w * 0.076 : 0
    let angle =
      resting
      ? 0
      : wave
        * (walk
          ? 0.076
          : dance ? 0.18 : pose == "drag" ? 0.15 : pose == "read" || pose == "draw" ? 0.044 : 0.012)
    let clock = Int(time * Double(fps)) % frames.count
    ctx.saveGState()
    ctx.translateBy(x: w / 2, y: w * 0.53 + hop)
    ctx.rotate(by: angle)
    ctx.scaleBy(x: (mirrored ? -1 : 1) / stretch, y: stretch)
    let frame = frames[clock]
    let side = w * 0.91
    let size = frame.size
    let scale = side / max(size.width, size.height)
    let dst = NSRect(
      x: -size.width * scale / 2, y: -side / 2, width: size.width * scale,
      height: size.height * scale)
    ctx.setShadow(
      offset: CGSize(width: 0, height: -2), blur: 3,
      color: NSColor.black.withAlphaComponent(0.18).cgColor)
    frame.draw(in: dst, from: .zero, operation: .sourceOver, fraction: 1)
    ctx.restoreGState()
    if !gear.isEmpty && !sleep,
      let accessory = NSImage(systemSymbolName: gear, accessibilityDescription: nil)
    {
      let r = NSRect(x: w * 0.69, y: w * 0.68, width: w * 0.235, height: w * 0.235)
      NSColor.systemYellow.setFill()
      NSBezierPath(ovalIn: r).fill()
      accessory.draw(in: r.insetBy(dx: w * 0.038, dy: w * 0.038))
    }
  }
}
final class Desktop {
  let panel = NSPanel(), speech = NSPanel(), avatar = Avatar(), caption = NSTextView(),
    scroll = NSScrollView()
  var deadline = 0.0, bubbleUntil = 0.0, paused = false, last = CACurrentMediaTime(), velocity = 0.0
  var quiet = true { didSet { avatar.still = quiet } }
  var falling = false, chase = false, seeking = false
  var available: Bool {
    panel.isVisible && !paused && !speech.isVisible && !avatar.moved && !falling && !seeking
      && !chase && (avatar.pose == "idle" || avatar.pose == "sleep")
  }
  var floor: CGFloat = 0, timer: Timer?, event: (String) -> Void = { _ in }
  var visible: NSRect { (panel.screen ?? NSScreen.main ?? NSScreen.screens[0]).visibleFrame }
  init() {
    for w in [panel, speech] {
      w.styleMask = [.borderless, .nonactivatingPanel]
      w.level = .floating
      w.isOpaque = false
      w.backgroundColor = .clear
      w.hasShadow = false
      w.hidesOnDeactivate = false
      w.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]
      w.isReleasedWhenClosed = false
      w.animationBehavior = .none
    }
    panel.contentView = avatar
    panel.setContentSize(NSSize(width: 146, height: 146))
    let screen = visible
    floor = screen.minY - 8
    panel.setFrameOrigin(NSPoint(x: screen.maxX - 226, y: floor))
    speech.contentView?.wantsLayer = true
    speech.contentView?.layer?.backgroundColor =
      NSColor(calibratedRed: 1, green: 0.98, blue: 0.91, alpha: 0.98).cgColor
    speech.contentView?.layer?.cornerRadius = 14
    speech.hasShadow = true
    caption.font = .systemFont(ofSize: 14, weight: .medium)
    caption.textColor = .init(calibratedWhite: 0.16, alpha: 1)
    caption.isEditable = false
    caption.drawsBackground = false
    caption.isVerticallyResizable = true
    caption.textContainer?.widthTracksTextView = true
    caption.textContainer?.lineFragmentPadding = 0
    scroll.drawsBackground = false
    scroll.hasVerticalScroller = true
    scroll.scrollerStyle = .overlay
    scroll.documentView = caption
    speech.contentView?.addSubview(scroll)
    avatar.event = { [weak self] action in
      guard let self else { return }
      switch action {
      case "drag":
        self.event("drag")
        self.act("drag", duration: 999)
        self.speech.orderOut(nil)
      case "drop":
        self.seeking = false
        self.fall()
        self.act("idle", duration: 3)
        self.event("drop")
      case "tap" where self.seeking:
        self.seeking = false
        self.fall()
        self.event("found")
      default: self.event(action)
      }
    }
    timer = Timer(timeInterval: 1 / 30, repeats: true) { [weak self] _ in self?.step() }
    RunLoop.main.add(timer!, forMode: .common)
  }
  func load(_ p: Pack) {
    seeking = false
    fall()
    speech.orderOut(nil)
    avatar.images = p.frames.mapValues { $0.compactMap { NSImage(data: $0) } }
    avatar.leftFacing = Set(p.spec.leftFacing ?? [])
    faceCenter()
    avatar.fps = p.spec.fps ?? 8
    avatar.needsDisplay = true
    act("idle", duration: 3)
    panel.orderFrontRegardless()
  }
  func resize(_ size: Double) {
    let w = max(80, min(232, size))
    panel.setContentSize(NSSize(width: w, height: w))
    fall()
  }
  func anchor(_ window: NSWindow) {
    let box = visible.insetBy(dx: 5, dy: 5)
    let p = panel.frame
    let w = window.frame.width
    let h = window.frame.height
    var x = p.midX - w / 2
    var y = p.maxY - 3
    if y + h > box.maxY {
      if p.minY - h >= box.minY {
        y = p.minY - h
      } else {
        x = p.midX > box.midX ? p.minX - w : p.maxX
        y = p.midY - h / 2
      }
    }
    window.setFrameOrigin(
      NSPoint(x: max(box.minX, min(box.maxX - w, x)), y: max(box.minY, min(box.maxY - h, y))))
  }
  private func speechColor(_ value: Any?) -> NSColor? {
    guard let hex = value as? String, hex.count == 7, hex.hasPrefix("#"),
      let raw = UInt32(hex.dropFirst(), radix: 16)
    else { return nil }
    return NSColor(
      calibratedRed: CGFloat((raw >> 16) & 0xff) / 255, green: CGFloat((raw >> 8) & 0xff) / 255,
      blue: CGFloat(raw & 0xff) / 255, alpha: 1)
  }
  func say(_ text: String, streaming: Bool = false, marks: [Object] = []) {
    guard !paused, !text.isEmpty, panel.isVisible else { return }
    let width = CGFloat(min(308, max(104, text.count * 16 + 36)))
    let offset = scroll.contentView.bounds.minY
    let continuing = speech.isVisible && bubbleUntil == .infinity && text.hasPrefix(caption.string)
    let baseFont = NSFont.systemFont(ofSize: 14, weight: .medium)
    let baseColor = NSColor(calibratedWhite: 0.16, alpha: 1)
    let styled = NSMutableAttributedString(
      string: text, attributes: [.font: baseFont, .foregroundColor: baseColor])
    for mark in marks {
      guard let at = mark["at"] as? Int, let length = mark["length"] as? Int, length > 0,
        at >= 0, at + length <= styled.length, let color = speechColor(mark["color"])
      else { continue }
      let range = NSRange(location: at, length: length)
      styled.addAttributes(
        [.font: NSFont.systemFont(ofSize: 14, weight: .semibold), .foregroundColor: color],
        range: range)
    }
    caption.textStorage?.setAttributedString(styled)
    let inner = width - 30
    caption.setFrameSize(NSSize(width: inner, height: 20))
    caption.textContainer?.containerSize = NSSize(
      width: inner, height: CGFloat.greatestFiniteMagnitude)
    caption.layoutManager!.ensureLayout(for: caption.textContainer!)
    let full = ceil(caption.layoutManager!.usedRect(for: caption.textContainer!).height) + 3
    let h = min(190, full)
    speech.setContentSize(NSSize(width: width, height: h + 21))
    scroll.frame = NSRect(x: 15, y: 10, width: inner, height: h)
    caption.setFrameSize(NSSize(width: inner, height: full))
    caption.scroll(NSPoint(x: 0, y: continuing ? offset : 0))
    bubbleUntil =
      streaming ? .infinity : CACurrentMediaTime() + min(60, max(6.3, Double(text.count) / 5))
    anchor(speech)
    speech.orderFrontRegardless()
  }
  func fall() {
    floor = visible.minY - panel.frame.height * 0.067
    velocity = 0
    falling = true
  }
  func act(_ action: String, duration: Double = 5) {
    let now = CACurrentMediaTime()
    deadline = action == "idle" ? .infinity : now + duration
    if action == "hide" {
      seeking = true
      falling = false
      let box = visible
      panel.setFrameOrigin(
        NSPoint(
          x: Bool.random() ? box.minX : box.maxX - panel.frame.width,
          y: .random(in: box.minY...max(box.minY, box.maxY - panel.frame.height))))
      speech.orderOut(nil)
    }
    if action == "jump" {
      velocity = 570
      falling = true
    }
    chase = action == "chase"
    let pose =
      action == "chase" ? "walk" : action == "hide" ? "sleep" : action == "jump" ? "talk" : action
    if avatar.pose != pose {
      avatar.needsDisplay = true
      avatar.pose = pose
      avatar.start = now
    }
  }
  func faceCenter() {
    avatar.facesRight = panel.frame.midX < visible.midX
  }
  func step() {
    let now = CACurrentMediaTime()
    let dt = min(0.055, now - last)
    last = now
    guard panel.isVisible else {
      speech.orderOut(nil)
      return
    }
    if !chase { faceCenter() }
    if speech.isVisible {
      if speech.frame.contains(NSEvent.mouseLocation) { bubbleUntil = max(bubbleUntil, now + 4) }
      if now > bubbleUntil { speech.orderOut(nil) } else { anchor(speech) }
    }
    if !avatar.frozen { avatar.needsDisplay = true }
    if avatar.moved || paused { return }
    if seeking {
      if now < deadline { return }
      seeking = false
      fall()
      event("timeout")
    }
    if speech.isVisible && !falling && !chase && avatar.pose == "idle" { return }
    var pos = panel.frame.origin
    let box = visible
    let w = panel.frame.width
    if now > deadline { act("idle") }
    if chase {
      let distance = NSEvent.mouseLocation.x - w / 2 - pos.x
      avatar.facesRight = distance > 0
      pos.x += max(-dt * 258, min(dt * 258, distance))
      if abs(distance) < 17 && !falling {
        velocity = 386
        falling = true
      }
    }
    if falling {
      velocity -= 1550 * dt
      pos.y += velocity * dt
      if pos.y <= floor {
        pos.y = floor
        velocity = -velocity * 0.23
        falling = velocity > 60
      }
    }
    pos.x = max(box.minX, min(box.maxX - w, pos.x))
    pos.y = min(box.maxY - w, max(box.minY - w * 0.067, pos.y))
    if pos != panel.frame.origin { panel.setFrameOrigin(pos) }
  }
}
