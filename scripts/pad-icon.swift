import AppKit

let canvas = 1024
let insetSize = 819
let srcPath = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "public/assets/icon-source.png"
let outPaths = CommandLine.arguments.count > 2
  ? Array(CommandLine.arguments[2...])
  : ["build/icon.png", "public/assets/icon.png"]

guard let original = NSImage(contentsOfFile: srcPath) else {
  fputs("failed to load \(srcPath)\n", stderr)
  exit(1)
}

// Scale original to insetSize × insetSize
let scaled = NSImage(size: NSSize(width: insetSize, height: insetSize))
scaled.lockFocus()
NSGraphicsContext.current?.imageInterpolation = .high
original.draw(
  in: NSRect(x: 0, y: 0, width: insetSize, height: insetSize),
  from: NSRect(origin: .zero, size: original.size),
  operation: .copy,
  fraction: 1.0
)
scaled.unlockFocus()

let rep = NSBitmapImageRep(
  bitmapDataPlanes: nil,
  pixelsWide: canvas,
  pixelsHigh: canvas,
  bitsPerSample: 8,
  samplesPerPixel: 4,
  hasAlpha: true,
  isPlanar: false,
  colorSpaceName: .deviceRGB,
  bytesPerRow: 0,
  bitsPerPixel: 0
)!

guard let ctx = NSGraphicsContext(bitmapImageRep: rep) else {
  fputs("failed to create graphics context\n", stderr)
  exit(1)
}

NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = ctx
NSColor.clear.setFill()
NSBezierPath.fill(NSRect(x: 0, y: 0, width: canvas, height: canvas))

let origin = CGFloat(canvas - insetSize) / 2.0
let box = CGFloat(insetSize)
scaled.draw(
  in: NSRect(x: origin, y: origin, width: box, height: box),
  from: NSRect(x: 0, y: 0, width: box, height: box),
  operation: .sourceOver,
  fraction: 1.0
)
NSGraphicsContext.restoreGraphicsState()

guard let data = rep.representation(using: .png, properties: [:]) else {
  fputs("failed to encode png\n", stderr)
  exit(1)
}

for out in outPaths {
  try data.write(to: URL(fileURLWithPath: out))
  print("wrote \(out) (\(data.count) bytes)")
}
