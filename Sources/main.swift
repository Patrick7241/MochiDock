import AppKit
let app=NSApplication.shared
app.setActivationPolicy(.accessory)
let owner=Companion()
app.delegate=owner
app.run()
