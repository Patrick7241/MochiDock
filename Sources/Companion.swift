import AVFoundation
import AppKit
import IOKit.ps
import ServiceManagement
import Speech
import WebKit

final class Voice {
  let synth = AVSpeechSynthesizer(), engine = AVAudioEngine()
  var recognition: SFSpeechRecognitionTask?, active = false, timeout: Timer?
  func say(_ s: String) {
    synth.stopSpeaking(at: .immediate)
    let u = AVSpeechUtterance(string: s)
    u.voice = AVSpeechSynthesisVoice(language: L10n.voiceLocale())
    u.rate = 0.5
    synth.speak(u)
  }
  var session = UUID()
  func stop() {
    session = UUID()
    timeout?.invalidate()
    if active {
      active = false
      engine.stop()
      engine.inputNode.removeTap(onBus: 0)
    }
    recognition?.cancel()
    recognition = nil
  }
  func dictate(_ reply: @escaping (String, Bool) -> Void) {
    if active {
      stop()
      reply("", true)
      return
    }
    let id = UUID()
    session = id
    SFSpeechRecognizer.requestAuthorization { status in
      guard status == .authorized else {
        DispatchQueue.main.async { reply(L10n.t("voice.auth"), true) }
        return
      }
      AVCaptureDevice.requestAccess(for: .audio) { ok in
        DispatchQueue.main.async {
          guard self.session == id else { return }
          guard ok, let recognizer = SFSpeechRecognizer(locale: Locale(identifier: L10n.voiceLocale())),
            recognizer.supportsOnDeviceRecognition, recognizer.isAvailable
          else {
            reply(L10n.t("voice.resources"), true)
            return
          }
          let req = SFSpeechAudioBufferRecognitionRequest()
          req.requiresOnDeviceRecognition = true
          let node = self.engine.inputNode
          let format = node.outputFormat(forBus: 0)
          guard format.sampleRate > 0 && format.channelCount > 0 else {
            reply(L10n.t("voice.noMic"), true)
            return
          }
          node.installTap(onBus: 0, bufferSize: 1024, format: format) { b, _ in req.append(b) }
          self.active = true
          do { try self.engine.start() } catch {
            self.stop()
            reply(L10n.t("voice.micFailed"), true)
            return
          }
          self.recognition = recognizer.recognitionTask(with: req) { res, error in
            DispatchQueue.main.async {
              guard self.session == id, self.active else { return }
              if let r = res { reply(r.bestTranscription.formattedString, false) }
              if error != nil || res?.isFinal == true {
                self.stop()
                reply("", true)
              }
            }
          }
          self.timeout = Timer.scheduledTimer(withTimeInterval: 25, repeats: false) { _ in
            self.stop()
            reply("", true)
          }
        }
      }
    }
  }
}
final class PetPanel: NSPanel {
  override var canBecomeKey: Bool { true }
}
final class Companion: NSObject, NSApplicationDelegate, WKScriptMessageHandler,
  WKNavigationDelegate, NSWindowDelegate
{
  let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength),
    desktop = Desktop(), voice = Voice()
  let window = PetPanel(
    contentRect: NSRect(x: 0, y: 0, width: 336, height: 202), styleMask: [.borderless],
    backing: .buffered, defer: false)
  var modal = false
  let webRoot = Bundle.main.resourceURL!.appendingPathComponent("docs")
  var web: WKWebView!, db: Store!, connection = Connection(), pets = [Pack](),
    current = "cat", pending: Pack?, stream: Task<Void, Never>?, chatID = UUID(),
    screenData: String?, pulse: Timer?, ready = false
  var inbox: AgentInbox?, agentBacklog: [Object] = [], agentInfo: Object = ["agents": []]
  let notifyScript = Bundle.main.resourceURL!.appendingPathComponent("bin/mochi-notify")
  var selected: Pack { pets.first { $0.id == current } ?? pets[0] }
  let smoke = CommandLine.arguments.contains("--smoke")
  lazy var modelKeys = LocalModelKeys(root: smoke ? library.root : support)
  var artTask: Task<Void, Never>?
  lazy var library = LifeFolder(
    root: smoke
      ? files.temporaryDirectory.appendingPathComponent(UUID().uuidString)
      : files.homeDirectoryForCurrentUser.appendingPathComponent("MochiDock"))
  var folderError = false
  func applicationDidFinishLaunching(_ n: Notification) {
    do {
      if smoke {
        db = try Store(files.temporaryDirectory.appendingPathComponent(UUID().uuidString))
        let cat = try Pack(webRoot.appendingPathComponent("assets/cat"), id: "cat")
        var second = cat
        second.id = UUID().uuidString
        pets = [cat, second]
      } else {
        connection = Connection.load()
        try files.createDirectory(
          at: packs, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
        db = try Store(support.appendingPathComponent("life.sqlite"))
        for id in builtIns {
          if let pack = pack(
            [packs.appendingPathComponent(id), webRoot.appendingPathComponent("assets/" + id)],
            id: id)
          { pets.append(pack) }
        }
        guard !pets.isEmpty else { throw problem(L10n.t("app.missingAssets")) }
        let local = try files.contentsOfDirectory(at: packs, includingPropertiesForKeys: nil).sorted
        {
          $0.lastPathComponent < $1.lastPathComponent
        }
        for folder in local where UUID(uuidString: folder.lastPathComponent) != nil {
          if let p = try? Pack(folder, id: folder.lastPathComponent) { pets.append(p) }
        }
        let saved = db.load()["active"] as? String
        current = pets.first(where: { $0.id == saved })?.id ?? pets[0].id
      }
    } catch {
      NSAlert(error: error).runModal()
      NSApp.terminate(nil)
      return
    }
    resolveLaunchLanguage()
    if !smoke {
      refreshWindowSense()
      NotificationCenter.default.addObserver(
        self, selector: #selector(appActivated), name: NSApplication.didBecomeActiveNotification,
        object: nil)
    }
    refreshMenus()
    item.button?.image = NSImage(
      systemSymbolName: "pawprint.fill", accessibilityDescription: "MochiDock")
    let cfg = WKWebViewConfiguration()
    cfg.websiteDataStore = .nonPersistent()
    cfg.userContentController.add(self, name: "mochi")
    web = WKWebView(frame: window.contentLayoutRect, configuration: cfg)
    web.navigationDelegate = self
    window.contentView = web
    window.isReleasedWhenClosed = false
    window.delegate = self
    window.level = .floating
    window.hidesOnDeactivate = false
    window.backgroundColor = .clear
    window.isOpaque = false
    window.hasShadow = true
    window.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]
    web.wantsLayer = true
    web.layer?.cornerRadius = 19
    web.layer?.masksToBounds = true
    web.loadFileURL(webRoot.appendingPathComponent("app.html"), allowingReadAccessTo: webRoot)
    desktop.event = { [weak self] action in
      guard let self else { return }
      switch action {
      case "chat", "menu": self.open(action)
      case "drag": self.dismiss()
      case "tap" where self.window.isVisible: self.dismiss()
      default: self.emit("event", ["value": action])
      }
    }
    desktop.load(selected)
    let inboxRoot =
      smoke
      ? library.root.appendingPathComponent("Inbox")
      : support.appendingPathComponent("Inbox")
    inbox = AgentInbox(root: inboxRoot)
    inbox?.onEvents = { [weak self] events in
      guard let self else { return }
      if self.ready {
        self.emit("agents", ["events": events])
      } else {
        self.agentBacklog += events
      }
    }
    inbox?.start()
    pulse = Timer.scheduledTimer(withTimeInterval: 30, repeats: true) { [weak self] _ in
      guard let self else { return }
      self.emit("tick", ["available": self.desktop.available && self.stream == nil && !self.modal])
    }
    if smoke { DispatchQueue.main.asyncAfter(deadline: .now() + 15) { exit(3) } }
  }
  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    decisionHandler(
      action.request.url?.standardizedFileURL.path
        == webRoot.appendingPathComponent("app.html").standardizedFileURL.path
        && action.targetFrame?.isMainFrame == true ? .allow : .cancel)
  }
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
    ready = false
    dismiss()
    cancelRequest()
    webView.reload()
  }
  func windowDidResignKey(_ notification: Notification) { if !modal && !smoke { dismiss() } }
  func applicationWillTerminate(_ note: Notification) {
    voice.stop()
    stream?.cancel()
    artTask?.cancel()
    inbox?.stop()
    if smoke { try? files.removeItem(at: library.root) }
  }
  func resolveLaunchLanguage() {
    if smoke {
      L10n.lang = "zh-CN"
      return
    }
    let args = CommandLine.arguments
    if let i = args.firstIndex(of: "--lang"), i + 1 < args.count {
      L10n.lang = L10n.normalize(args[i + 1])
      return
    }
    let prefs = db.load()["prefs"] as? Object
    L10n.lang = L10n.resolve(prefs?["lang"] as? String ?? "system")
  }
  func refreshMenus() {
    let mainMenu = NSMenu()
    let edit = NSMenu(title: L10n.t("menu.edit"))
    for (key, equiv, action) in [
      ("menu.cut", "x", "cut:"), ("menu.copy", "c", "copy:"), ("menu.paste", "v", "paste:"),
      ("menu.selectAll", "a", "selectAll:"), ("menu.undo", "z", "undo:"),
    ] { edit.addItem(withTitle: L10n.t(key), action: Selector(action), keyEquivalent: equiv) }
    mainMenu.addItem(withTitle: L10n.t("menu.edit"), action: nil, keyEquivalent: "").submenu = edit
    NSApp.mainMenu = mainMenu
    item.menu = menu()
  }
  func menu() -> NSMenu {
    let menu = NSMenu()
    for (key, action) in [
      ("menu.interaction", "menu"), ("menu.chat", "chat"), ("menu.feed", "feed"),
      ("menu.games", "games"), ("menu.tasks", "tasks"), ("menu.pets", "pets"),
      ("menu.folder", "folder"), ("menu.settings", "settings"), ("menu.toggle", "toggle"),
      ("menu.quit", "quit"),
    ] {
      let i = menu.addItem(
        withTitle: L10n.t(key), action: #selector(command(_:)), keyEquivalent: action == "quit" ? "q" : "")
      i.representedObject = action
      i.target = self
    }
    return menu
  }
  @objc func command(_ sender: NSMenuItem) {
    let key = sender.representedObject as! String
    switch key {
    case "quit": NSApp.terminate(nil)
    case "folder": showFolder()
    case "toggle":
      if desktop.panel.isVisible {
        hidePet()
      } else {
        desktop.panel.orderFrontRegardless()
        emit("shown")
      }
    default: open(key)
    }
  }
  func showFolder() {
    do {
      let url = try library.home(selected)
      dismiss()
      if !NSWorkspace.shared.open(url) { notice(L10n.t("folder.openFailed")) }
    } catch { notice(error.localizedDescription) }
  }
  func syncLife(_ state: Object, all: Bool = false) {
    let lives = state["lives"] as? [String: Object] ?? [:]
    do {
      for pet in all ? pets : [selected] {
        try library.update(pet, life: lives[pet.id] ?? [:])
      }
      folderError = false
    } catch {
      if !folderError { notice(L10n.t("folder.syncFailed")) }
      folderError = true
    }
  }
  func hidePet() {
    dismiss()
    desktop.panel.orderOut(nil)
    desktop.speech.orderOut(nil)
    voice.synth.stopSpeaking(at: .immediate)
    emit("hidden")
  }
  func dismiss() {
    guard desktop.paused else { return }
    desktop.paused = false
    voice.stop()
    screenData = nil
    pending = nil
    window.orderOut(nil)
    emit("closed")
  }
  func layout(_ page: String, photo: Bool = false) {
    let sizes: [String: (CGFloat, CGFloat)] = [
      "chat": (366, photo ? 180 : 102), "menu": (344, 334), "feed": (310, 186),
      "status": (345, 312), "games": (370, 520), "memory": (374, 350),
      "tasks": (388, 470),
    ]
    let (w, h) = sizes[page] ?? (384, 430)
    window.setContentSize(
      NSSize(width: min(w, desktop.visible.width - 10), height: min(h, desktop.visible.height - 10))
    )
    desktop.anchor(window)
  }
  func open(_ page: String) {
    guard ready else { return }
    if desktop.seeking {
      desktop.seeking = false
      desktop.fall()
      desktop.act("idle")
    }
    desktop.paused = true
    desktop.speech.orderOut(nil)
    desktop.panel.orderFrontRegardless()
    layout(page, photo: screenData != nil)
    NSApp.activate(ignoringOtherApps: true)
    window.makeKeyAndOrderFront(nil)
    window.makeFirstResponder(web)
    emit("go", ["page": page])
  }
  func cancelRequest() {
    chatID = UUID()
    stream?.cancel()
    stream = nil
    voice.synth.stopSpeaking(at: .immediate)
  }
  func emit(_ kind: String, _ data: Object = [:]) {
    guard ready else { return }
    web.callAsyncJavaScript(
      "window.nativeEvent(kind,data)", arguments: ["kind": kind, "data": data], in: nil, in: .page
    ) { result in
      if case let .failure(err) = result {
        if self.smoke {
          print(err.localizedDescription)
          exit(2)
        }
      }
    }
  }
  func notice(_ text: String) {
    if desktop.paused { emit("notice", ["text": text]) } else { desktop.say(text) }
  }
  func runTool(
    _ path: String, _ args: [String], cwd: URL? = nil, timeout: Double,
    completion: @escaping (Int32?, String, String, Bool) -> Void
  ) {
    let proc = Process()
    proc.executableURL = URL(fileURLWithPath: path)
    proc.arguments = args
    if let cwd { proc.currentDirectoryURL = cwd }
    var env = ProcessInfo.processInfo.environment
    env["MOCHI_NOTIFY_SILENT"] = "1"
    proc.environment = env
    proc.standardInput = FileHandle.nullDevice
    let outPipe = Pipe(), errPipe = Pipe()
    proc.standardOutput = outPipe
    proc.standardError = errPipe
    let lock = NSLock()
    var output = Data(), errors = Data(), timedOut = false
    let group = DispatchGroup()
    group.enter()
    DispatchQueue.global(qos: .userInitiated).async {
      let data = outPipe.fileHandleForReading.readDataToEndOfFile()
      lock.lock()
      output = data
      lock.unlock()
      group.leave()
    }
    group.enter()
    DispatchQueue.global(qos: .userInitiated).async {
      let data = errPipe.fileHandleForReading.readDataToEndOfFile()
      lock.lock()
      errors = data
      lock.unlock()
      group.leave()
    }
    let timer = DispatchSource.makeTimerSource(queue: .global())
    timer.schedule(deadline: .now() + timeout)
    timer.setEventHandler {
      guard proc.isRunning else { return }
      lock.lock()
      timedOut = true
      lock.unlock()
      proc.terminate()
      DispatchQueue.global().asyncAfter(deadline: .now() + 3) {
        if proc.isRunning { kill(proc.processIdentifier, SIGKILL) }
      }
    }
    timer.resume()
    proc.terminationHandler = { process in
      timer.cancel()
      group.notify(queue: .main) {
        lock.lock()
        let out = output, err = errors, late = timedOut
        lock.unlock()
        completion(
          process.terminationStatus, String(decoding: out, as: UTF8.self),
          String(decoding: err, as: UTF8.self), late)
      }
    }
    do {
      try proc.run()
      try? outPipe.fileHandleForWriting.close()
      try? errPipe.fileHandleForWriting.close()
    } catch {
      timer.cancel()
      completion(nil, "", error.localizedDescription, false)
    }
  }
  func loadAgents(silent: Bool = false) {
    guard files.fileExists(atPath: notifyScript.path) else {
      if !silent { notice(L10n.t("agent.missingScript")) }
      return
    }
    runTool("/usr/bin/python3", [notifyScript.path, "status", "--json"], timeout: 15) {
      [weak self] code, out, err, _ in
      guard let self else { return }
      guard code == 0, let data = out.data(using: .utf8),
        let parsed = try? JSONSerialization.jsonObject(with: data) as? Object,
        parsed["agents"] is [Object]
      else {
        if !silent { self.notice(L10n.t("agent.statusFailed")) }
        return
      }
      self.agentInfo = parsed
      self.emit("agentStatus", parsed)
    }
  }
  func setupAgent(_ obj: Object) {
    let agent = obj["agent"] as? String ?? ""
    let on = obj["on"] as? Bool == true
    guard ["claude", "codex", "qoder", "siada", "hermes", "all"].contains(agent),
      files.fileExists(atPath: notifyScript.path)
    else {
      notice(L10n.t("agent.missingScript"))
      return
    }
    runTool(
      "/usr/bin/python3", [notifyScript.path, on ? "setup" : "unsetup", agent], timeout: 20
    ) { [weak self] code, out, err, _ in
      guard let self else { return }
      if code == 0 {
        self.loadAgents(silent: true)
        self.emit("agentSetupDone", ["agent": agent, "on": on])
        self.notice(L10n.t(on ? "agent.connected" : "agent.disconnected", ["agent": agent]))
      } else {
        let detail = (err.isEmpty ? out : err).trimmingCharacters(in: .whitespacesAndNewlines)
        self.notice(String((detail.isEmpty ? L10n.t("agent.failed") : detail).prefix(160)))
        self.emit("agentSetupDone", ["agent": agent, "on": on])
      }
    }
  }
  func testAgent() {
    guard files.fileExists(atPath: notifyScript.path) else { return }
    runTool("/usr/bin/python3", [notifyScript.path, "test"], timeout: 10) {
      [weak self] code, out, err, _ in
      guard let self, code != 0 else { return }
      self.notice(String((err.isEmpty ? out : err).trimmingCharacters(in: .whitespaces).prefix(160)))
    }
  }
  func toolPath(_ agent: String) -> String? {
    let names = ["claude": "claude", "siada": "siada-cli", "hermes": "hermes"]
    guard let name = names[agent] else { return nil }
    let home = files.homeDirectoryForCurrentUser
    var candidates = [
      home.appendingPathComponent(".local/bin/" + name).path,
      "/opt/homebrew/bin/" + name, "/usr/local/bin/" + name,
      home.appendingPathComponent("miniconda3/bin/" + name).path,
      home.appendingPathComponent("anaconda3/bin/" + name).path,
      home.appendingPathComponent(".cargo/bin/" + name).path,
      home.appendingPathComponent(".bun/bin/" + name).path,
    ]
    if let path = ProcessInfo.processInfo.environment["PATH"] {
      candidates += path.split(separator: ":").map { "\($0)/\(name)" }
    }
    return candidates.first { files.isExecutableFile(atPath: $0) }
  }
  func parseClaudeOutput(_ raw: String) -> String? {
    let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
    var candidates = [text]
    candidates += text.split(whereSeparator: \.isNewline).reversed().map(String.init).filter {
      $0.hasPrefix("{")
    }
    for candidate in candidates {
      guard let data = candidate.data(using: .utf8),
        let dict = try? JSONSerialization.jsonObject(with: data) as? Object
      else { continue }
      if let result = dict["result"] as? String,
        !result.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
      {
        return result
      }
    }
    return nil
  }
  func cleanToolOutput(_ raw: String) -> String {
    let plain = raw.replacingOccurrences(
      of: "\u{1B}\\[[0-9;?]*[ -/]*[@-~]", with: "", options: .regularExpression)
    let noise = [
      "Warning: Input is not a terminal", "Resumed session", "↻", "session_id:", "🚀", "🤖", "🏁",
      "🕐", "Workflow:", "Trace ID:", "Started:", "Duration:", "Model Calls:", "Tool Calls:",
      "Handoffs:", "Tokens:", "Session history:", "To continue this session", "Model:",
    ]
    return plain.split(whereSeparator: \.isNewline).map {
      $0.trimmingCharacters(in: .whitespaces)
    }.filter { line in
      !line.isEmpty && !line.allSatisfy { $0 == "=" } && !noise.contains(where: { line.hasPrefix($0) })
    }.joined(separator: "\n")
  }
  func replyToAgent(_ obj: Object) {
    let key = obj["id"] as? String ?? ""
    let agent = obj["agent"] as? String ?? ""
    let session = obj["session"] as? String ?? ""
    let text = (obj["text"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    func fail(_ message: String) {
      emit("agentReply", ["id": key, "agent": agent, "ok": false, "text": message])
    }
    guard !text.isEmpty, text.count <= 2000 else { return fail(L10n.t("reply.empty")) }
    guard ["claude", "siada", "hermes"].contains(agent) else {
      return fail(L10n.t("reply.unsupported", ["agent": agent]))
    }
    guard let tool = toolPath(agent) else {
      return fail(L10n.t("reply.noCommand", ["agent": agent]))
    }
    let validSession =
      session.range(of: "^[A-Za-z0-9][A-Za-z0-9._:@-]{0,127}$", options: .regularExpression) != nil
    var args: [String]
    switch agent {
    case "claude":
      guard validSession else { return fail(L10n.t("reply.noSession")) }
      args = ["--resume", session, "-p", text, "--output-format", "json"]
    case "hermes":
      guard validSession else { return fail(L10n.t("reply.noSession")) }
      args = ["chat", "-q", text, "-Q", "--resume", session]
    default:
      args = validSession
        ? ["--resume", session, "-p", text, "--no-ui"]
        : ["--resume", "-p", text, "--no-ui"]
    }
    var cwd: URL?
    if let raw = obj["cwd"] as? String, raw.hasPrefix("/"), raw.count <= 512 {
      var isDir: ObjCBool = false
      if files.fileExists(atPath: raw, isDirectory: &isDir), isDir.boolValue {
        cwd = URL(fileURLWithPath: raw, isDirectory: true)
      }
    }
    runTool(tool, args, cwd: cwd, timeout: 180) { [weak self] code, out, err, late in
      guard let self else { return }
      if late { return fail(L10n.t("reply.timeout")) }
      var answer: String
      if agent == "claude" {
        answer = self.parseClaudeOutput(out) ?? ""
      } else {
        answer = self.cleanToolOutput(out)
        if answer == "(empty)" { answer = "" }
      }
      guard code == 0, !answer.isEmpty else {
        let detail = self.cleanToolOutput(out + "\n" + err)
        let hint = detail.isEmpty ? L10n.t("reply.none") : String(detail.replacingOccurrences(of: "\n", with: " · ").prefix(120))
        return fail(L10n.t("reply.failed", ["agent": agent, "detail": hint]))
      }
      if answer.count > 1500 { answer = String(answer.prefix(1500)) + "…" }
      self.emit(
        "agentReply",
        [
          "id": key, "agent": agent, "ok": true, "text": answer,
          "session": session.isEmpty ? (obj["session"] as? String ?? "") : session,
        ])
    }
  }
  func roster() {
    emit("roster", ["pets": pets.map { $0.info(full: $0.id == current) }, "id": current])
  }
  func settings() {
    let needsKey =
      connection.endpoint != nil && !connection.local && modelKeys.token(for: connection) == nil
    emit(
      "config",
      [
        "protocol": connection.format.rawValue, "model": connection.model, "needsKey": needsKey,
        "host": connection.endpoint?.host ?? "", "launch": SMAppService.mainApp.status == .enabled,
        "agents": agentInfo["agents"] ?? [], "inbox": agentInfo["inbox"] ?? "",
        "windowAccess": WindowSense.allowed, "windowsActive": desktop.windowSense,
      ])
  }
  func requestWindowAccess() {
    guard !smoke else { return }
    if WindowSense.allowed {
      desktop.setWindowSense(true)
      settings()
      notice(L10n.t("windows.enabled"))
      return
    }
    let granted = WindowSense.request()
    desktop.setWindowSense(granted)
    settings()
    notice(L10n.t(granted ? "windows.enabled" : "windows.needPermission"))
  }
  func refreshWindowSense(announce: Bool = false) {
    guard !smoke else { return }
    let wants = (db.load()["prefs"] as? Object)?["windows"] as? Bool == true
    let before = desktop.windowSense
    desktop.setWindowSense(wants)
    if before != desktop.windowSense || announce {
      settings()
      notice(L10n.t(desktop.windowSense ? "windows.enabled" : "windows.needPermission"))
    }
  }
  @objc func appActivated() { refreshWindowSense() }
  @objc func changeAPI(_ picker: NSPopUpButton) {
    let api = API.allCases[picker.indexOfSelectedItem]
    guard let field = picker.superview?.viewWithTag(11) as? NSTextField else { return }
    (picker.superview?.viewWithTag(12) as? NSSecureTextField)?.stringValue = ""
    field.placeholderString = api.example
    field.stringValue = api == connection.format ? connection.url : api.example
  }
  func configure(testAfterSave: Bool = false) {
    modal = true
    defer {
      modal = false
      window.makeKeyAndOrderFront(nil)
    }
    let alert = NSAlert()
    alert.messageText = L10n.t("configure.title")
    alert.informativeText = L10n.t("configure.info")
    let view = NSView(frame: NSRect(x: 0, y: 0, width: 355, height: 146))
    let picker = NSPopUpButton(frame: NSRect(x: 0, y: 116, width: 355, height: 28))
    picker.addItems(withTitles: API.allCases.map(\.rawValue))
    picker.selectItem(withTitle: connection.format.rawValue)
    picker.target = self
    picker.action = #selector(changeAPI(_:))
    view.addSubview(picker)
    let url = NSTextField(string: connection.url)
    let model = NSTextField(string: connection.model)
    let secret = NSSecureTextField()
    url.tag = 11
    secret.tag = 12
    for (i, field) in [url, model, secret].enumerated() {
      field.frame = NSRect(x: 0, y: CGFloat(78 - i * 37), width: 355, height: 28)
      field.placeholderString = [connection.format.example, "Model ID", "API Token"][i]
      view.addSubview(field)
    }
    alert.accessoryView = view
    alert.window.initialFirstResponder = connection.endpoint == nil ? url : secret
    alert.addButton(withTitle: L10n.t(testAfterSave ? "configure.saveTest" : "configure.save"))
    alert.addButton(withTitle: L10n.t("configure.cancel"))
    alert.addButton(withTitle: L10n.t("configure.removeKey"))
    alert.window.setFrameOrigin(window.frame.origin)
    desktop.anchor(alert.window)
    let result = alert.runModal()
    do {
      if result == .alertFirstButtonReturn {
        let c = Connection(
          url: url.stringValue.trimmingCharacters(in: .whitespacesAndNewlines),
          model: model.stringValue.trimmingCharacters(in: .whitespacesAndNewlines),
          api: API.allCases[picker.indexOfSelectedItem])
        let token = secret.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        try modelKeys.save(c, token: token)
        connection = c
        settings()
        if !c.local && modelKeys.token(for: c) == nil {
          notice(L10n.t("configure.savedNeedKey"))
        } else if testAfterSave {
          send([:], testing: true)
        } else {
          notice(L10n.t("configure.saved"))
        }
      }
      if result == .alertThirdButtonReturn {
        try modelKeys.remove(for: connection)
        settings()
        notice(L10n.t("configure.keyRemoved"))
      }
    } catch { notice(error.localizedDescription) }
  }
  func draw(_ obj: Object) {
    let state = db.load()
    guard let lives = state["lives"] as? [String: Object], let life = lives[current] else { return }
    let pet = selected
    let c = connection
    let automatic = obj["automatic"] as? Bool == true
    let speak = obj["speak"] as? Bool == true
    artTask?.cancel()
    artTask = Task { @MainActor in
      var painting = Painting(personality: L10n.petPersonality(pet), life: life)
      if life["modelArt"] as? Bool == true, c.endpoint != nil, !Task.isCancelled,
        let token = self.modelKeys.token(for: c) ?? (c.local ? "" : nil),
        let answer = try? await Chat.send(c, token, painting.messages, onText: { _ in })
      {
        painting.useSketch(answer)
      }
      guard !Task.isCancelled, pet.id == self.current else { return }
      self.artTask = nil
      do {
        let work = try self.library.draw(pet, painting: painting, automatic: automatic)
        var data: Object = [
          "id": pet.id, "name": work.name, "day": work.day,
          "speak": speak && self.desktop.panel.isVisible && self.stream == nil,
        ]
        if work.created {
          data["title"] = painting.title
          data["method"] = painting.method
          data["note"] = painting.note
        }
        self.emit("artwork", data)
      } catch {
        if !automatic { self.notice(L10n.t("draw.saveFailed")) }
      }
    }
  }

  func send(_ obj: Object, testing: Bool = false) {
    let messages = testing ? [["role": "user", "content": L10n.t("chat.replyOK")]] : obj["messages"] as? [Object]
    guard connection.endpoint != nil, let messages, messages.count <= 20 else {
      emit("error", ["text": L10n.t("chat.notConfigured")])
      return
    }
    let image = obj["image"] as? Bool == true ? screenData : nil
    if obj["image"] as? Bool == true && image == nil {
      emit("error", ["text": L10n.t("chat.reshoot")])
      return
    }
    let c = connection
    let token = modelKeys.token(for: c) ?? ""
    if token.isEmpty && !c.local {
      if testing { notice(L10n.t("chat.needKeyFirst")) } else { emit("error", ["text": L10n.t("chat.needKeySettings")]) }
      return
    }
    cancelRequest()
    let id = chatID
    if !testing {
      dismiss()
      desktop.act("talk", duration: 5)
      desktop.say(L10n.t("chat.thinking"), streaming: true)
    } else {
      notice(L10n.t("chat.testing"))
    }
    stream = Task { @MainActor in
      do {
        let answer = try await Chat.send(c, token, messages, image: image) { text in
          if self.chatID == id && !testing { self.desktop.say(text, streaming: true) }
        }
        guard self.chatID == id else { return }
        self.stream = nil
        if testing { self.notice(L10n.t("chat.testOK")) } else { self.emit("done", ["text": answer]) }
      } catch {
        guard self.chatID == id else { return }
        self.stream = nil
        let message = error.localizedDescription
        if testing { self.notice(message) } else { self.emit("error", ["text": message]) }
      }
    }
  }
  func capture() {
    let url = files.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".png")
    let proc = Process()
    proc.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture")
    proc.arguments = ["-i", "-s", "-x", url.path]
    modal = true
    voice.stop()
    emit("mic", ["done": true])
    window.orderOut(nil)
    desktop.panel.orderOut(nil)
    desktop.speech.orderOut(nil)
    defer {
      try? files.removeItem(at: url)
      open("chat")
      modal = false
    }
    do {
      try proc.run()
      proc.waitUntilExit()
    } catch {
      notice(L10n.t("capture.startFailed"))
      return
    }
    let opts =
      [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceThumbnailMaxPixelSize: 1280,
      ] as CFDictionary
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
      let image = CGImageSourceCreateThumbnailAtIndex(src, 0, opts),
      let jpg = NSBitmapImageRep(cgImage: image).representation(
        using: .jpeg, properties: [.compressionFactor: 0.83])
    else {
      notice(L10n.t("capture.none"))
      return
    }
    screenData = "data:image/jpeg;base64," + jpg.base64EncodedString()
    emit("shot", ["src": screenData!])
  }
  func runSmoke() {
    guard !window.isVisible, desktop.panel.isVisible else { exit(2) }
    guard desktop.quiet, desktop.avatar.still else {
      print("not quiet")
      exit(2)
    }
    desktop.deadline = 0
    desktop.step()
    guard !desktop.chase, desktop.avatar.pose == "idle" else { exit(2) }
    let origin = desktop.panel.frame.origin
    let frame = desktop.visible
    desktop.panel.setFrameOrigin(NSPoint(x: frame.minX, y: origin.y))
    desktop.step()
    let left = desktop.avatar.mirrored
    guard desktop.avatar.facesRight else { exit(2) }
    desktop.panel.setFrameOrigin(NSPoint(x: frame.maxX - desktop.panel.frame.width, y: origin.y))
    desktop.step()
    guard !desktop.avatar.facesRight, desktop.avatar.mirrored != left else { exit(2) }
    desktop.panel.setFrameOrigin(origin)
    let avatar = desktop.avatar
    let panelNumber = desktop.panel.windowNumber
    func click(_ type: NSEvent.EventType) -> NSEvent {
      NSEvent.mouseEvent(
        with: type, location: NSPoint(x: 73, y: 73),
        modifierFlags: type == .rightMouseDown ? [] : [.control],
        timestamp: ProcessInfo.processInfo.systemUptime,
        windowNumber: panelNumber, context: nil, eventNumber: 1, clickCount: 1,
        pressure: 1)!
    }
    desktop.panel.sendEvent(click(.leftMouseDown))
    desktop.panel.sendEvent(click(.leftMouseUp))
    guard window.isVisible, avatar.tap?.isValid != true else { exit(2) }
    web.evaluateJavaScript("document.querySelectorAll('.tiles button').length") { count, error in
      guard count as? Int == 9 else {
        print("menu failed", count ?? 0)
        exit(2)
      }
      self.web.takeSnapshot(with: nil) { image, error in
        guard let img = image, let tiff = img.tiffRepresentation,
          let png = NSBitmapImageRep(data: tiff)?.representation(using: .png, properties: [:])
        else { exit(2) }
        try? png.write(to: URL(fileURLWithPath: ".build/menu-check.png"))
        self.desktop.avatar.event("chat")
        self.web.evaluateJavaScript(
          """
          if (document.activeElement !== document.querySelector('#input')) throw Error('focus');
          const input = document.querySelector('#input');
          input.value='记住：测试';input.dispatchEvent(new Event('input',{bubbles:true}));
          document.querySelector('[data-action="send"]').click();true
          """
        ) { _, error in
          if let error {
            print(error)
            exit(2)
          }
          DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
            guard !self.window.isVisible, self.desktop.speech.isVisible,
              self.desktop.avatar.pose == "talk", self.desktop.avatar.frozen,
              self.db.load()["active"] as? String == "cat"
            else {
              print("send failed")
              exit(2)
            }
            self.desktop.say(String(repeating: "测试长回复。", count: 120))
            guard self.desktop.caption.frame.height > self.desktop.scroll.frame.height else {
              print("bubble failed")
              exit(2)
            }
            self.desktop.panel.sendEvent(click(.rightMouseDown))
            self.web.evaluateJavaScript(
              """
              document.querySelector('[data-action="pets"]').click();
              document.querySelector('[data-action^="choose:"]').click();true
              """
            ) { _, _ in
              DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
                guard self.current == self.pets[1].id, !self.window.isVisible else { exit(2) }
                guard let lives = self.db.load()["lives"] as? [String: Object],
                  lives["cat"]?["memory"] as? [String] == ["测试"],
                  lives[self.current]?["memory"] as? [String] == []
                else {
                  print("memory failed")
                  exit(2)
                }
                self.open("menu")
                self.web.evaluateJavaScript(
                  """
                  (()=>{
                    const click = key => document.querySelector(`[data-action="${key}"]`).click();
                    click('games');document.querySelector('[data-game="five"]').click();
                    if (!document.querySelector('canvas')) throw Error('board');
                    go('memory');click('add');document.querySelector('#memo').value='猫';document.querySelector('#confirm').click();
                    if(p.memory[0]!=='猫') throw Error('memo');
                    go('settings');if(!document.querySelector('[data-action="configure"]')||!main.textContent.includes('密钥在本机加密保存'))throw Error('settings');
                    const art=document.querySelector('#modelArt');if(art.checked)throw Error('art default');
                    art.click();if(!p.modelArt)throw Error('art opt-in');art.click();if(p.modelArt)throw Error('art off');
                    go('feed');click('snack:fish');return p.food===100;
                  })()
                  """
                ) { result, error in
                  guard result as? Bool == true else {
                    print(error?.localizedDescription ?? "feed failed")
                    exit(2)
                  }
                  self.checkLife()
                }
              }
            }
          }
        }
      }
    }
  }
  func checkLife() {
    dismiss()
    desktop.act("idle")
    let origin = desktop.panel.frame.origin
    web.evaluateJavaScript(
      """
      (()=>{
        lastActivity=0;autoAt=0;
        pulse(false);if(p.lastMoment)throw Error('hidden');
        mode='工作';lastActivity=Date.now()-90000;pulse();if(p.lastMoment)throw Error('work');
        mode='安静';pulse();return p.lastMoment==='draw' && autoAt>Date.now();
      })()
      """
    ) { result, error in
      guard result as? Bool == true else {
        print(error?.localizedDescription ?? "activity failed")
        exit(2)
      }
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
        do {
          let second = try self.library.home(self.selected)
          let first = try self.library.home(self.pets[0])
          let art = try files.contentsOfDirectory(
            at: second.appendingPathComponent("Artwork"), includingPropertiesForKeys: nil)
          let gifts = try files.contentsOfDirectory(
            atPath: second.appendingPathComponent("Gifts").path)
          let memories = try String(
            contentsOf: second.appendingPathComponent("Memories/memories.txt"), encoding: .utf8)
          let previous = try String(
            contentsOf: first.appendingPathComponent("Memories/memories.txt"), encoding: .utf8)
          guard self.desktop.avatar.pose == "draw", self.desktop.panel.frame.origin == origin,
            self.desktop.caption.string.count <= 20, self.desktop.speech.isVisible,
            memories == "猫", previous == "测试", gifts.count == 2, art.count == 1,
            NSImage(contentsOf: art[0]) != nil
          else {
            print("life folder or pose failed")
            exit(2)
          }
          try Data(contentsOf: art[0]).write(to: URL(fileURLWithPath: ".build/art-check.png"))
          let life = (self.db.load()["lives"] as? [String: Object])?[self.current] ?? [:]
          let painting = Painting(personality: L10n.petPersonality(self.selected), life: life)
          let again = try self.library.draw(self.selected, painting: painting, automatic: true)
          let letter = try String(
            contentsOf: second.appendingPathComponent("Gifts/Letter-\(again.day).txt"),
            encoding: .utf8)
          guard !again.created, again.name == art[0].lastPathComponent,
            letter.contains("小猫"), letter.contains(again.name),
            (life["shelf"] as? [String])?.contains(where: {
              $0.hasPrefix("art:") && $0.contains("小猫") && letter.contains(String($0.dropFirst(4)))
            }) == true,
            painting.subject == .cat, painting.companion == .fish
          else { exit(2) }
          self.open("status")
          self.web.evaluateJavaScript("document.querySelector('[data-action=draw]').click()") {
            _, error in
            guard error == nil else { exit(2) }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
              let names = try? files.contentsOfDirectory(
                atPath: second.appendingPathComponent("Artwork").path)
              let state = self.db.load()["lives"] as? [String: Object]
              let events = state?[self.current]?["events"] as? [Object] ?? []
              guard names?.count == 2, let body = events.last?["body"] as? String,
                body.contains("小猫"), body.contains("Artwork/"), !body.contains(again.name)
              else {
                print("manual drawing failed")
                exit(2)
              }
              print(
                "OK: stationary activity, short remark, isolated folders, automatic and manual art, diary, letter"
              )
              self.checkControls()
            }
          }
        } catch {
          print(error)
          exit(2)
        }
      }
    }
  }
  func checkControls() {
    open("menu")
    web.evaluateJavaScript(
      """
      (()=>{
        const control = name => document.querySelector(`[data-action="${name}"]`);
        if(!control('quitPet') || !control('folder') || control('pets').textContent!=='换角色' || document.querySelector('main').scrollHeight > innerHeight)throw Error('quit hidden');
        control('quiet').click();if(mode!=='陪伴')throw Error('resume');
        control('quiet').click();if(mode!=='安静')throw Error('quiet');
        control('hidePet').click();return true;
      })()
      """
    ) { result, error in
      guard result as? Bool == true else {
        print(error?.localizedDescription ?? "control failure")
        exit(2)
      }
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) {
        guard !self.window.isVisible, !self.desktop.panel.isVisible, self.desktop.quiet else {
          exit(2)
        }
        self.open("menu")
        self.checkAgents()
      }
    }
  }
  func checkAgents() {
    let pending = library.root.appendingPathComponent("Inbox/pending")
    let good = pending.appendingPathComponent("900000000000-claude-test.json")
    let bad = pending.appendingPathComponent("900000000001-bad.json")
    do {
      try files.createDirectory(at: pending, withIntermediateDirectories: true)
      let now = Date().timeIntervalSince1970
      let payload: Object = [
        "v": 1, "agent": "claude", "event": "done", "session": "abc-123",
        "title": "", "message": "测试完成", "cwd": "/tmp", "at": now,
      ]
      try JSONSerialization.data(withJSONObject: payload).write(to: good)
      try Data("{not json".utf8).write(to: bad)
    } catch {
      print("inbox write failed")
      exit(2)
    }
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
      self.web.evaluateJavaScript(
        """
        (()=>{
          const list = agentTasks();
          if(list.length !== 1) throw Error('tasks '+list.length);
          const t = list[0];
          if(t.agent !== 'claude' || t.message !== '测试完成' || t.session !== 'abc-123') throw Error('event');
          return agentUnseen() === 1;
        })()
        """
      ) { result, error in
        guard result as? Bool == true else {
          print("agent inbox failed", error?.localizedDescription ?? "")
          exit(2)
        }
        self.web.evaluateJavaScript(
          """
          (()=>{
            go('tasks');
            const t = agentTasks()[0];
            if(!t.seen || agentUnseen() !== 0) throw Error('seen');
            if(!document.querySelector('[data-action^="reply:"]')) throw Error('reply');
            if(!main.textContent.includes('Claude Code') || !main.textContent.includes('测试完成')) throw Error('view');
            go('menu');
            document.querySelector('[data-action="hidePet"]').click();
            return true;
          })()
          """
        ) { result, error in
          guard result as? Bool == true else {
            print("agent tasks failed", error?.localizedDescription ?? "")
            exit(2)
          }
          DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) {
            self.open("menu")
            print(
              "OK: facing, control-click, menu, input, bubble, switch, memory, game, settings, feed, quiet, hide, agent inbox; requesting quit"
            )
            self.web.evaluateJavaScript("document.querySelector('[data-action=\"quitPet\"]').click()")
          }
        }
      }
    }
  }
  func sense(_ obj: Object) {
    var result = Object()
    if obj["apps"] as? Bool == true {
      result["app"] = NSWorkspace.shared.frontmostApplication?.localizedName ?? ""
    }
    if obj["battery"] as? Bool == true, let info = IOPSCopyPowerSourcesInfo()?.takeRetainedValue(),
      let list = IOPSCopyPowerSourcesList(info)?.takeRetainedValue() as? [CFTypeRef]
    {
      for s in list {
        if let d = IOPSGetPowerSourceDescription(info, s)?.takeUnretainedValue() as? Object,
          let n = d["Current Capacity"] as? Int
        {
          result["battery"] = n
          break
        }
      }
    }
    emit("sense", result)
  }
  func weather(_ obj: Object) {
    guard let lat = obj["lat"] as? Double, let lon = obj["lon"] as? Double, abs(lat) <= 90,
      abs(lon) <= 180,
      let u = URL(
        string:
          "https://api.open-meteo.com/v1/forecast?latitude=\(lat)&longitude=\(lon)&current=temperature_2m,weather_code"
      )
    else { return }
    let session = NoRedirect.session()
    session.dataTask(with: u) { data, _, _ in
      defer { session.finishTasksAndInvalidate() }
      DispatchQueue.main.async {
        guard let data, let obj = try? JSONSerialization.jsonObject(with: data) as? Object,
          let current = obj["current"] as? Object
        else {
          self.notice(L10n.t("weather.unavailable"))
          return
        }
        self.emit("weather", current)
      }
    }.resume()
  }
  func userContentController(
    _ controller: WKUserContentController, didReceive message: WKScriptMessage
  ) {

    guard message.frameInfo.isMainFrame, message.webView === web,
      web.url?.standardizedFileURL.path
        == webRoot.appendingPathComponent("app.html").standardizedFileURL.path,
      let obj = message.body as? Object, let kind = obj["kind"] as? String
    else { return }
    let text = obj["text"] as? String ?? ""
    do {
      switch kind {
      case "ready":
        ready = true
        let saved = db.load()
        syncLife(saved, all: true)
        emit(
          "boot",
          ["state": saved, "pets": pets.map { $0.info(full: $0.id == current) }, "id": current, "lang": L10n.lang])
        settings()
        if !agentBacklog.isEmpty {
          emit("agents", ["events": agentBacklog])
          agentBacklog = []
        }
        loadAgents(silent: true)
        if !smoke && CommandLine.arguments.contains("--configure-model") {
          DispatchQueue.main.async {
            self.open("settings")
            self.configure(testAfterSave: true)
          }
        }
      case "smoke" where smoke: runSmoke()
      case "save":
        if let state = obj["state"] as? Object {
          try db.save(state)
          syncLife(state)
        }
      case "folder": showFolder()
      case "draw": draw(obj)
      case "stopArt": artTask?.cancel()
      case "configure": configure()
      case "chat": send(obj)
      case "test": send([:], testing: true)
      case "stop":
        cancelRequest()
        desktop.speech.orderOut(nil)
      case "speak": if !smoke && desktop.panel.isVisible { voice.say(String(text.prefix(450))) }
      case "mic": voice.dictate { value, done in self.emit("mic", ["text": value, "done": done]) }
      case "capture": capture()
      case "unshot":
        screenData = nil
        emit("shot")
      case "act":
        if !desktop.avatar.moved { desktop.act(text, duration: obj["seconds"] as? Double ?? 5) }
      case "bubble": desktop.say(text, marks: obj["marks"] as? [Object] ?? [])
      case "minimize": dismiss()
      case "hidePet": hidePet()
      case "quitPet": NSApp.terminate(nil)
      case "layout" where desktop.paused: layout(text, photo: screenData != nil)
      case "endMic": voice.stop()
      case "windowAccess": requestWindowAccess()
      case "windowCheck": refreshWindowSense(announce: true)
      case "screenSettings":
        if let url = URL(
          string: "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture")
        {
          NSWorkspace.shared.open(url)
        }
      case "prefs":
        if let wants = obj["windows"] as? Bool, !smoke {
          let before = desktop.windowSense
          desktop.setWindowSense(wants)
          if before != desktop.windowSense { settings() }
        }
        desktop.quiet = obj["quiet"] as? Bool == true
        if let w = obj["size"] as? Double, abs(w - desktop.panel.frame.width) > 0.5 {
          desktop.resize(w)
          if desktop.paused { desktop.anchor(window) }
        }
        if !smoke {
          let lang = obj["resolvedLang"] as? String ?? (obj["lang"] as? String).map(L10n.resolve)
          if let lang {
            let normalized = L10n.normalize(lang)
            if normalized != L10n.lang {
              L10n.lang = normalized
              refreshMenus()
            }
          }
        }
      case "launch":
        if obj["value"] as? Bool == true {
          try SMAppService.mainApp.register()
        } else {
          try SMAppService.mainApp.unregister()
        }
        settings()
        if SMAppService.mainApp.status == .requiresApproval { notice(L10n.t("launch.approve")) }
      case "sense": sense(obj)
      case "gear":
        desktop.avatar.gear =
          ["umbrella.fill", "scarf.fill", "sunglasses.fill"].contains(text) ? text : ""
      case "weather": weather(obj)
      case "agentScan": loadAgents()
      case "agentSetup": setupAgent(obj)
      case "agentTest": testAgent()
      case "agentReply": replyToAgent(obj)
      case "select":
        if pets.contains(where: { $0.id == text }) {
          cancelRequest()
          artTask?.cancel()
          current = text
          desktop.load(selected)
          roster()
        }
      case "import":
        modal = true
        defer {
          modal = false
          window.makeKeyAndOrderFront(nil)
        }
        let panel = NSOpenPanel()
        panel.canChooseDirectories = true
        panel.canChooseFiles = false
        panel.allowsMultipleSelection = false
        panel.prompt = L10n.t("panel.preview")
        pending = nil
        if panel.runModal() == .OK, let folder = panel.url {
          let p = try Pack(folder, id: UUID().uuidString)
          pending = p
          emit("preview", p.info(full: true))
        }
      case "accept":
        if let p = pending {
          try p.write(packs.appendingPathComponent(p.id))
          cancelRequest()
          artTask?.cancel()
          pending = nil
          pets.append(p)
          current = p.id
          desktop.load(p)
          roster()
        }
      case "discard": pending = nil
      case "remove":
        if let i = pets.firstIndex(where: { $0.id == text }), text != current,
          UUID(uuidString: text) != nil
        {
          try files.trashItem(at: packs.appendingPathComponent(text), resultingItemURL: nil)
          pets.remove(at: i)
          roster()
        }
      case "example":
        modal = true
        defer {
          modal = false
          window.makeKeyAndOrderFront(nil)
        }
        let panel = NSOpenPanel()
        panel.canChooseDirectories = true
        panel.canChooseFiles = false
        panel.prompt = L10n.t("panel.exportExample")
        if panel.runModal() == .OK, let folder = panel.url {
          let url = folder.appendingPathComponent(
            "Mochi-Example-" + String(UUID().uuidString.prefix(5)))
          try Pack(webRoot.appendingPathComponent("assets/cat"), id: "cat").write(url)
          NSWorkspace.shared.activateFileViewerSelecting([url])
        }
      default: break
      }
    } catch {
      settings()
      notice(error.localizedDescription)
    }
  }
}
