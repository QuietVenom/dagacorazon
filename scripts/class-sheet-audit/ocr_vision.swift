// Layer B2: Vision VNRecognizeTextRequest (accurate) on PNG renders -> JSON [{text,bbox:{x,y,w,h},confidence}] in pixels, origin top-left.
// Run: swiftc -O ocr_vision.swift -o /tmp/ocr_vision && /tmp/ocr_vision <png> <out.json>
import Foundation
import Vision
import CoreGraphics
import ImageIO
let a = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil)!
let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let W = Double(img.width), H = Double(img.height)
let req = VNRecognizeTextRequest()
req.recognitionLevel = .accurate
req.usesLanguageCorrection = false
req.recognitionLanguages = ["en-US"]
try VNImageRequestHandler(cgImage: img, options: [:]).perform([req])
var res: [[String: Any]] = []
for o in (req.results ?? []) {
    guard let c = o.topCandidates(1).first else { continue }
    let b = o.boundingBox
    res.append(["text": c.string, "confidence": c.confidence,
                "bbox": ["x": b.minX * W, "y": (1 - b.maxY) * H, "w": b.width * W, "h": b.height * H]])
}
try JSONSerialization.data(withJSONObject: res, options: [.prettyPrinted]).write(to: URL(fileURLWithPath: a[2]))
print(a[1], res.count)
