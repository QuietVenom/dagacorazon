// Layer A2: PDFKit text lines per page -> JSON (same schema as A1), origin top-left, PDF points.
// Run: swiftc -O a2_pdfkit.swift -o /tmp/a2_pdfkit && /tmp/a2_pdfkit <pdf> <outdir>
import Foundation
import PDFKit
let args = CommandLine.arguments
guard let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else { fatalError("open") }
let out = args[2]
for i in 0..<doc.pageCount {
    let page = doc.page(at: i)!
    let box = page.bounds(for: .cropBox)
    var lines: [[String: Any]] = []
    if let sel = page.selection(for: box) {
        for l in sel.selectionsByLine() {
            let t = (l.string ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
            if t.isEmpty { continue }
            let b = l.bounds(for: page)
            // PDF origin is bottom-left of cropBox -> convert to top-left
            let yMin = box.maxY - b.maxY, yMax = box.maxY - b.minY
            lines.append(["text": t, "xMin": b.minX - box.minX, "yMin": yMin, "xMax": b.maxX - box.minX, "yMax": yMax])
        }
    }
    let data = try JSONSerialization.data(withJSONObject: lines, options: [.prettyPrinted])
    try data.write(to: URL(fileURLWithPath: String(format: "%@/page-%02d.json", out, i + 1)))
    print(i + 1, lines.count)
}
