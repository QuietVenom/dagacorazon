// Renders pages with PDFKit/CoreGraphics at 300 dpi (white background) to PNG.
// Run: swiftc -O render_pdfkit.swift -o /tmp/render_pdfkit && /tmp/render_pdfkit <pdf> <outdir> <dpi> <page,page,...>
import Foundation
import PDFKit
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
let a = CommandLine.arguments
let doc = PDFDocument(url: URL(fileURLWithPath: a[1]))!
let dpi = CGFloat(Double(a[3])!)
for p in a[4].split(separator: ",").map({ Int($0)! }) {
    let page = doc.page(at: p - 1)!
    let box = page.bounds(for: .cropBox)
    let s = dpi / 72
    let w = Int((box.width * s).rounded()), h = Int((box.height * s).rounded())
    let cs = CGColorSpaceCreateDeviceRGB()
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: cs,
                        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
    ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
    ctx.scaleBy(x: s, y: s)
    ctx.translateBy(x: -box.minX, y: -box.minY)
    page.draw(with: .cropBox, to: ctx)
    let img = ctx.makeImage()!
    let url = URL(fileURLWithPath: String(format: "%@/page-%02d.png", a[2], p)) as CFURL
    let d = CGImageDestinationCreateWithURL(url, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(d, img, nil); CGImageDestinationFinalize(d)
    print(p, w, h)
}
