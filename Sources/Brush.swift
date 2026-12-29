import AppKit

struct Brush {
  let ctx: CGContext
  let colors: [NSColor]
  init(_ ctx: CGContext, joy: CGFloat) {
    self.ctx = ctx
    let cool = [0x162243, 0xfff9ee, 0xf5cc93, 0xc886a5, 0x548895, 0x676fac, 0xaebfd9]
    let warm = [0x252744, 0xfffaed, 0xffba34, 0xfb5946, 0x1c9986, 0x4564ba, 0xffdfb8]
    colors = zip(cool, warm).map { a, b in
      func channel(_ shift: Int) -> CGFloat {
        let x = CGFloat((a >> shift) & 255)
        let y = CGFloat((b >> shift) & 255)
        return (x + (y - x) * joy) / 255
      }
      return NSColor(srgbRed: channel(16), green: channel(8), blue: channel(0), alpha: 1)
    }
  }

  func path(_ c: Int, _ points: [CGFloat], width: CGFloat = 0) {
    ctx.beginPath()
    ctx.move(to: CGPoint(x: points[0], y: points[1]))
    for i in stride(from: 2, to: points.count, by: 2) {
      ctx.addLine(to: CGPoint(x: points[i], y: points[i + 1]))
    }
    if width > 0 {
      ctx.setStrokeColor(colors[c].cgColor)
      ctx.setLineWidth(width)
      ctx.strokePath()
    } else {
      ctx.closePath()
      ctx.setFillColor(colors[c].cgColor)
      ctx.fillPath()
    }
  }
  func oval(_ c: Int, _ x: CGFloat, _ y: CGFloat, _ rx: CGFloat, _ ry: CGFloat) {
    ctx.setFillColor(colors[c].cgColor)
    ctx.fillEllipse(in: CGRect(x: x - rx, y: y - ry, width: 2 * rx, height: 2 * ry))
  }
  func at(_ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ tilt: CGFloat, _ draw: () -> Void) {
    ctx.saveGState()
    ctx.translateBy(x: x, y: y)
    ctx.scaleBy(x: size, y: size)
    ctx.rotate(by: tilt)
    draw()
    ctx.restoreGState()
  }
  func sparkle(_ c: Int) {
    path(c, [0, -1, 0.22, -0.22, 0.8, 0, 0.22, 0.22, 0, 1, -0.22, 0.22, -0.8, 0, -0.22, -0.22])
  }

  func motif(_ motif: Painting.Motif, phase: CGFloat, energy: CGFloat) {
    func line(_ c: Int, _ xy: [CGFloat], _ width: CGFloat = 0.65) { path(c, xy, width: width) }
    switch motif {
    case .cat:
      path(0, [-10, 0, -9, -10, -3, -6, 3, -6, 9, -10, 10, 1])
      oval(0, 0, 1, 10, 8)
      for s: CGFloat in [-1, 1] {
        path(3, [s * 8, -7, s * 7.8, -4, s * 5, -5])
        oval(1, s * 4, -0.5, 2.35, 2.55)
        oval(0, s * 4 + cos(phase) * 0.7, -0.6, 1.1, 2)
        oval(3, s * 6, 3, 1.55, 0.8)
        line(1, [0, 2, s, 3, s * 2, 2.6], 0.36)
        for y: CGFloat in [1, 3] { line(0, [s * 8, y, s * 12, y * 1.7 - 2.2], 0.38) }
      }
      path(2, [-1, 1, 1, 1, 0, 2.3])
      path(3, [0, 8, -4, 6, -4, 10, 0, 8, 4, 6, 4, 10])
      oval(2, 0, 8, 1, 1)
    case .fish:
      path(3, [-6, 0, -13, -6, -12, 0, -13, 6])
      path(3, [-5, -3, 0, -8, 3, -3])
      oval(0, 1, 0, 10, 6)
      oval(3, 1, -0.45, 9.7, 5.4)
      for x: CGFloat in [-4, -1, 2] { line(2, [x, -4, x - 1, -1, x, 3.6], 1.3) }
      oval(1, 6, -1, 2.2, 2.2)
      oval(0, 6.5, -1, 1.1, 1.2)
      path(2, [-2, 1, 2, 1, -1, 5])
    case .bloom:
      let petals = 6 + Int(phase * 0.8)
      for i in 0..<petals {
        let angle = 2 * CGFloat.pi * CGFloat(i) / CGFloat(petals)
        at(0, 0, 1, angle) { oval(i % 3 == 0 ? 2 : 3, 0, -5.5, 2.8, 4.8 + sin(phase + angle)) }
      }
      oval(0, 0, 0, 4.5, 4.5)
      oval(2, 0, 0, 3.9, 3.9)
      for i in 0..<12 {
        let t = CGFloat(i) * 2.4
        let r = sqrt(CGFloat(i))
        oval(0, r * cos(t), r * sin(t), 0.22, 0.22)
      }
    case .tree:
      for i in -1...1 {
        let x = CGFloat(i) * 7
        let y = abs(x) * 0.65
        line(0, [x, 9, x, -3], 0.9)
        for j in 0..<3 {
          let z = y + CGFloat(j) * 4
          path(i == 0 ? 4 : 0, [x, -11 + z, x - 5, -4 + z, x + 5, -4 + z])
        }
        path(1, [x, -11 + y, x - 2, -8 + y, x, -9 + y, x + 1, -8 + y])
      }
    case .hills:
      oval(2, 6, -6, 5, 5)
      path(0, [-14, 7, -3, -10, 7, 7])
      path(5, [-4, 7, 5, -6, 14, 7])
      path(4, [-15, 7, -9, -2, 0, 7])
      path(1, [-7, -4, -3, -10, 1, -3, -3, -5, -4, -4, -5, -6])
      path(1, [2, -2, 5, -6, 8, -2, 5, -3])
    case .space:
      oval(0, 0, 0, 8.8, 8.8)
      oval(2, 0, -0.4, 8.5, 8)
      for y: CGFloat in [-4, -2, 4] { line(3, [-6, y - 1, 1, y + 1, 6, y], 1) }
      line(1, [-9, -2, -13, 0, -9, 2, 0, 3, 9, 2, 13, 0, 9, -2], 1.5)
      oval(1, -4, -5, 1.2, 0.75)
    case .rain:
      for i in -1...1 {
        at(CGFloat(i) * 7, CGFloat(i * i) * 2, i == 0 ? 1 : 0.58, 0.2) {
          path(5, [-5, 3, 0, -9, 5, 3])
          oval(5, 0, 3, 5, 5)
          oval(1, -2, 3, 0.7, 1.8)
        }
      }
    case .coffee:
      oval(0, 0, 7, 11, 2)
      oval(3, 0, 6.5, 10, 1.6)
      oval(0, 7, 1, 4, 4)
      oval(6, 7, 1, 2.5, 2.5)
      path(1, [-8, -3, -7, 4, -4, 7, 3, 7, 6, 4, 7, -3])
      oval(1, -0.5, -3, 7.5, 2.5)
      oval(0, -0.5, -3, 6.6, 1.9)
      oval(2, -1, -3, 3, 0.8)
      line(3, [-6, 0, -1, 1, 5, 0], 1)
      for i: CGFloat in [-3, 1] { line(1, [i, -6, i + 1, -8, i, -10, i + 1, -12], 0.85) }
    case .burger:
      oval(2, 0, 4.5, 9.7, 3.6)
      line(0, [-9, 3, 9, 3], 3.5)
      path(2, [-10, 1, 10, 0, 3, 4])
      line(3, [-9, 0, 9, 0], 2)
      line(4, [-10, -1, -6, -2, -3, -1, 1, -2, 6, -1, 10, -2], 1.8)
      oval(2, 0, -4, 10, 5)
      line(2, [-9, -3, 9, -3], 2)
      for i in -2...2 {
        let x = CGFloat(i) * 3
        line(1, [x, -6 + sin(x), x + 0.6, -6.5 + sin(x)], 0.45)
      }
    case .book:
      for s: CGFloat in [-1, 1] {
        path(0, [0, -4, s * 11, -7, s * 11, 6, 0, 9])
        path(1, [0, -4, s * 4, -7, s * 10, -8, s * 10, 5, s * 4, 6, 0, 8])
        for y: CGFloat in [-3, -1, 1, 3] {
          line(5, [s * 2, y, s * 5, y - 1, s * 8, y - 1.6], 0.45)
        }
      }
      path(3, [4, -7, 6, -7.5, 6, 1, 5, 0, 4, 2])
      line(0, [0, -4, 0, 8], 0.3)
    case .music:
      line(4, [-5, 5, -5, -6, 7, -9, 7, 3], 1.5)
      line(4, [-5, -4, 7, -7], 2)
      oval(3, -7, 5, 4, 3)
      oval(2, 5, 3, 4, 3)
      at(0, 0, 2.4, phase) { sparkle(1) }
    case .game:
      line(0, [-8, 4, -6, -3, 6, -3, 8, 4], 8)
      line(5, [-8, 3, -6, -3, 6, -3, 8, 3], 7)
      line(1, [-8, -2, -4, -2], 1.3)
      line(1, [-6, -4, -6, 0], 1.3)
      oval(3, 4, -1, 1.3, 1.3)
      oval(2, 7, -3, 1.3, 1.3)
    case .dream:
      for i in 0..<Int(energy * 6) + 4 {
        var points = [CGFloat]()
        for j in 0...160 {
          let angle = CGFloat(j) * CGFloat.pi / 80
          let r =
            3 + CGFloat(i) * 0.8 + 1.8
            * sin(angle * CGFloat(3 + Int(phase)) + phase + CGFloat(i) * 0.36)
          points += [r * cos(angle), r * sin(angle)]
        }
        line([2, 3, 5, 1][i % 4], points, 0.55)
      }
      at(0, 0, 2.3, phase) { sparkle(2) }
    }
  }
}

extension Painting {
  func compose(_ b: Brush) {
    let angle = variation * 2 * CGFloat.pi
    let offset = phase + angle
    let tilt = sin(offset) * (0.1 + 0.3 * energy)
    let side: CGFloat = cos(offset) < 0 ? -1 : 1
    let stillLife = [.coffee, .book, .burger].contains(subject)
    let orbit = [.space, .dream, .game].contains(subject)
    let garden = [.tree, .bloom, .hills].contains(subject)
    let underwater = subject == .fish || subject == .rain
    let spread = 17 - bond * 6 + 8 * sin(angle * 2)
    let x = 60 + side * (stillLife ? 19 : spread)
    let y = stillLife ? 39 : 36 + (0.5 - joy) * 10 + 3 * cos(angle)
    if stillLife {
      let horizon = 46 + 4 * sin(offset)
      b.path(4, [0, horizon, 120, horizon, 120, 72, 0, 72])
      for i in 0...15 {
        let u = CGFloat(i) * 9
        b.path(6, [u, horizon, u + (u - 60) * 0.3, 72], width: 0.3)
      }
      for v: CGFloat in [5, 12, 21] { b.path(6, [0, horizon + v, 120, horizon + v], width: 0.3) }
      b.oval(0, x, 55, 27, 5)
      b.oval(1, x, 54, 26, 4.5)
      b.oval(5, x, 54, 21, 3.1)
    } else if subject == .music {
      for i in 0...4 {
        var staff = [CGFloat]()
        for j in 0...120 {
          let u = CGFloat(j)
          let h = 27 + CGFloat(i) * 4 + 17 * sin(u / 24 + offset)
          staff += [u, h]
        }
        b.path(5, staff, width: 0.38)
      }
    } else if underwater {
      b.colors[subject == .fish ? 5 : 0].setFill()
      b.ctx.fill(CGRect(x: 0, y: 0, width: 120, height: 72))
      for i in 0...7 {
        let u = CGFloat(i) * 18 + 4 * sin(offset + CGFloat(i))
        if subject == .fish {
          b.path(4, [u - 8, 74, u + 3, 68, u, 55 + 10 * cos(u), u + 8, 68, u + 7, 74])
          let h = 15 + 12 * cos(u)
          b.oval(1, u, h, 1.3, 1.3)
          b.oval(5, u, h, 1.05, 1.05)
        } else {
          b.oval(5, u, -2, 14, 10 + 5 * sin(u))
          b.oval(5, u, 73, 14, 8 + 4 * cos(u))
        }
      }
    } else if orbit {
      b.colors[0].setFill()
      b.ctx.fill(CGRect(x: 0, y: 0, width: 120, height: 72))
      for i in 0..<5 {
        var curve = [CGFloat]()
        for j in 0...160 {
          let a = CGFloat(j) * CGFloat.pi / 80
          let r = 28 + CGFloat(i) * 6 + energy * 3 * sin(3 * a + offset)
          curve += [x + r * 1.45 * cos(a), y + r * sin(a) + tilt * 30 * cos(a)]
        }
        b.path(i == 1 ? 3 : 5, curve, width: i == 1 ? 0.4 : 0.18)
      }
    } else {
      let radius = 19 + 5 * cos(offset)
      b.oval(joy > 0.6 ? 2 : 5, x + 18 * cos(phase), y - 6, radius, radius)
      for i in 0..<3 {
        var band: [CGFloat] = [0, 72]
        for j in 0...120 {
          let u = CGFloat(j)
          let a = u / (garden ? 18 : 10) + offset + CGFloat(i) * 2
          let h = (garden ? 34.0 : 44.0) + CGFloat(i) * 10 + (2 + energy * 7) * sin(a)
          band += [u, h + 2 * sin(a * 2 + phase)]
        }
        b.path([5, 4, 0][i], band + [120, 72])
      }
    }
    for i in 0..<Int(energy * 42 + curiosity * 23) + 12 {
      let t = CGFloat(i) * 2.39996 + offset
      let u = 60 + 58 * cos(t)
      let v = 36 + 34 * sin(t * 1.37)
      if subject == .rain {
        b.path(1, [u, v, u - 1, v + 3], width: 0.35)
      } else if i % 4 == 0 {
        b.at(u, v, 1.1 + energy * cos(t * 3), t / 10) { b.sparkle(i % 8 == 0 ? 1 : 3) }
      } else {
        b.oval(i % 3 == 0 ? 2 : 1, u, v, 0.32, 0.32)
      }
    }
    if garden {
      for i in 0...12 {
        let u = CGFloat(i) * 10
        let h = 61 + 8 * cos(u + offset)
        b.path(4, [u + 2, 74, u - 2, h + 5, u, h], width: 0.5)
        b.at(u, h, 0.22 + 0.18 * energy, cos(u)) { b.motif(.bloom, phase: u, energy: energy) }
      }
    }
    let size = 1.85 + 0.35 * energy
    b.at(x, y, size, stillLife ? tilt * 0.2 : tilt) {
      b.motif(subject, phase: phase, energy: energy)
    }
    let distance = min(47, 38 + 6 * (1 - bond) + 3 * sin(phase))
    let otherX = x - side * distance
    let otherY = stillLife ? 24 : y + (sin(angle) > 0 ? 11 : -11)
    b.at(otherX, otherY, 0.8 + 0.4 * bond, -tilt) {
      if orbit || underwater { b.oval(6, 0, 0, 14, 14) }
      b.motif(companion, phase: offset, energy: energy)
    }
    if subject == .fish || subject == .rain || subject == .music || subject == .bloom {
      for i in 0..<Int(curiosity * 3) + 1 {
        let u = otherX + side * (CGFloat(i) * 10 - 8)
        let v = y + (otherY > y ? -17 : 17) + sin(u) * 4
        b.at(u, v, 0.26 + 0.08 * CGFloat(i), -tilt) { b.motif(subject, phase: u, energy: energy) }
      }
    }
  }
}
