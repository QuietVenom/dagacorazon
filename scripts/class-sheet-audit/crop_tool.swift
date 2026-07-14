// Crops PNGs per a jobs JSON: [{src,dst,x,y,w,h,scale}] in source pixels (origin top-left); scale = integer/real upsample factor.
// Run: swiftc -O crop_tool.swift -o /tmp/crop_tool && /tmp/crop_tool jobs.json
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
let jobs = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))) as! [[String: Any]]
var cache: [String: CGImage] = [:]
for j in jobs {
    let src = j["src"] as! String
    if cache[src] == nil { cache[src] = CGImageSourceCreateImageAtIndex(CGImageSourceCreateWithURL(URL(fileURLWithPath: src) as CFURL, nil)!, 0, nil)! }
    let img = cache[src]!
    let x = max(0, Int(j["x"] as! Double)), y = max(0, Int(j["y"] as! Double))
    let w = min(img.width - x, Int(j["w"] as! Double)), h = min(img.height - y, Int(j["h"] as! Double))
    let sc = j["scale"] as! Double
    let c = img.cropping(to: CGRect(x: x, y: y, width: w, height: h))!
    let ow = Int(Double(w) * sc), oh = Int(Double(h) * sc)
    let ctx = CGContext(data: nil, width: ow, height: oh, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.interpolationQuality = .high
    ctx.draw(c, in: CGRect(x: 0, y: 0, width: ow, height: oh))
    let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: j["dst"] as! String) as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(d, ctx.makeImage()!, nil); CGImageDestinationFinalize(d)
}
print("cropped", jobs.count)
