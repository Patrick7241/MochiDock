import Foundation

enum API: String, Codable, CaseIterable {
  case chat = "OpenAI · Chat Completions"
  case responses = "OpenAI · Responses"
  case anthropic = "Anthropic · Messages"
  case gemini = "Google · Gemini"
  case ollama = "Ollama · Chat"
  var example: String {
    switch self {
    case .chat, .responses: return "https://api.openai.com/v1"
    case .anthropic: return "https://api.anthropic.com/v1"
    case .gemini: return "https://generativelanguage.googleapis.com/v1beta"
    case .ollama: return "http://127.0.0.1:11434"
    }
  }
}

struct Chat {
  static func request(_ c: Connection, _ token: String, _ messages: [Object], image: String? = nil)
    throws -> URLRequest
  {
    guard let url = c.endpoint, messages.last?["role"] as? String == "user" else {
      throw problem(L10n.t("chat.invalidConfig"))
    }
    var req = URLRequest(url: url, timeoutInterval: 60)
    req.httpMethod = "POST"
    req.setValue("application/json", forHTTPHeaderField: "Content-Type")
    if c.format == .anthropic {
      req.setValue("2023-06-01", forHTTPHeaderField: "anthropic-version")
    }
    if !token.isEmpty {
      switch c.format {
      case .anthropic: req.setValue(token, forHTTPHeaderField: "x-api-key")
      case .gemini: req.setValue(token, forHTTPHeaderField: "x-goog-api-key")
      default: req.setValue("Bearer " + token, forHTTPHeaderField: "Authorization")
      }
    }
    var turns = [Object]()
    var system = ""
    for (i, m) in messages.enumerated() {
      guard let role = m["role"] as? String, let text = m["content"] as? String else {
        throw problem(L10n.t("chat.badMessage"))
      }
      if role == "system" && [.gemini, .anthropic, .responses].contains(c.format) {
        system = text
        continue
      }
      var turn: Object = ["role": role, "content": text]
      let photo = i == messages.count - 1 ? image : nil
      let base64 = String(photo?.dropFirst("data:image/jpeg;base64,".count) ?? "")
      switch c.format {
      case .gemini:
        var parts: [Object] = [["text": text]]
        if photo != nil {
          parts.append(["inlineData": ["mimeType": "image/jpeg", "data": base64]])
        }
        turn = ["role": role == "assistant" ? "model" : "user", "parts": parts]
      case .ollama: if photo != nil { turn["images"] = [base64] }
      case .responses:
        if let photo {
          turn["content"] = [
            ["type": "input_text", "text": text], ["type": "input_image", "image_url": photo],
          ]
        }
      case .anthropic:
        if photo != nil {
          turn["content"] =
            [
              ["type": "text", "text": text],
              [
                "type": "image",
                "source": ["type": "base64", "media_type": "image/jpeg", "data": base64],
              ],
            ] as [Object]
        }
      case .chat:
        if let photo {
          turn["content"] =
            [["type": "text", "text": text], ["type": "image_url", "image_url": ["url": photo]]]
            as [Object]
        }
      }
      turns.append(turn)
    }
    var body: Object = ["stream": true, "model": c.model, "messages": turns]
    switch c.format {
    case .chat: body["max_tokens"] = 1024
    case .responses:
      body = [
        "stream": true, "store": false, "model": c.model, "instructions": system, "input": turns,
        "max_output_tokens": 1024,
      ]
    case .anthropic:
      body["max_tokens"] = 1024
      body["system"] = system
    case .gemini:
      body = [
        "systemInstruction": ["parts": [["text": system]]], "contents": turns,
        "generationConfig": ["maxOutputTokens": 1024],
      ]
    case .ollama: body["options"] = ["num_predict": 1024]
    }
    req.httpBody = try JSONSerialization.data(withJSONObject: body)
    return req
  }
  static func chunk(_ data: String, _ api: API) throws -> String {
    guard let o = try? JSONSerialization.jsonObject(with: Data(data.utf8)) as? Object else {
      throw problem(L10n.t("chat.badJSON"))
    }
    if o["code"] != nil, let message = o["message"] as? String,
      ["unauthorized", "token", "api key", "授权", "认证", "密钥"].contains(
        where: message.lowercased().contains)
    {
      throw problem(L10n.t("chat.authFailed"))
    }
    let type = o["type"] as? String
    if (o["error"] != nil && !(o["error"] is NSNull)) || type == "response.failed"
      || type == "error"
    {
      throw problem(L10n.t("chat.modelError"))
    }
    func parts(_ value: Any?) -> String {
      (value as? [Object] ?? []).compactMap {
        $0["thought"] as? Bool == true ? nil : $0["text"] as? String
      }.joined()
    }
    switch api {
    case .chat:
      let choice = (o["choices"] as? [Object])?.first
      return ((choice?["delta"] ?? choice?["message"]) as? Object)?["content"] as? String ?? ""
    case .responses:
      if type == "response.output_text.delta" { return o["delta"] as? String ?? "" }
      return (o["output"] as? [Object] ?? []).map { parts($0["content"]) }.joined()
    case .anthropic: return (o["delta"] as? Object)?["text"] as? String ?? parts(o["content"])
    case .gemini:
      return parts(((o["candidates"] as? [Object])?.first?["content"] as? Object)?["parts"])
    case .ollama: return (o["message"] as? Object)?["content"] as? String ?? ""
    }
  }
  static func send(
    _ connection: Connection, _ token: String, _ messages: [Object], image: String? = nil,
    onText: @escaping @MainActor (String) -> Void
  ) async throws -> String {
    let req = try request(connection, token, messages, image: image)
    let session = NoRedirect.session()
    defer { session.invalidateAndCancel() }
    let (stream, response) = try await session.bytes(for: req)
    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
    guard status == 200 else {
      let reason = [401: L10n.t("chat.http.401"), 403: L10n.t("chat.http.403"), 404: L10n.t("chat.http.404"), 429: L10n.t("chat.http.429")]
      throw problem("HTTP \(status) · " + (reason[status] ?? L10n.t("chat.http.other")))
    }
    var text = ""
    var json = ""
    var bytes = 0
    var last = Date.distantPast
    for try await line in stream.lines {
      try Task.checkCancellation()
      bytes += line.utf8.count
      guard bytes <= 4_194_304 else { throw problem(L10n.t("chat.tooLong")) }
      let payload: String
      if line.hasPrefix("data:") {
        payload = line.dropFirst(5).trimmingCharacters(in: .whitespaces)
      } else if connection.format == .ollama && response.mimeType != "application/json" {
        payload = line
      } else if response.mimeType == "application/json" {
        json += line
        continue
      } else {
        continue
      }
      if payload == "[DONE]" { break }
      if payload.isEmpty { continue }
      let delta = try chunk(payload, connection.format)
      if delta.isEmpty { continue }
      text += delta
      guard text.utf8.count <= 65536 else { throw problem(L10n.t("chat.tooLong")) }
      if Date().timeIntervalSince(last) > 0.08 {
        last = Date()
        await onText(text)
      }
    }
    if text.isEmpty && !json.isEmpty { text = try chunk(json, connection.format) }
    guard text.utf8.count <= 65536 else { throw problem(L10n.t("chat.tooLong")) }
    guard !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
      throw problem(L10n.t("chat.empty"))
    }
    return text
  }
}
