// Original macOS-only H.264 encoder using system AVFoundation (no FFmpeg).
// Run: swift encode_frames_macos.swift --frames-dir /absolute/frames --output /absolute/out.mp4 --fps 24
import Foundation
import AVFoundation
import ImageIO
import CoreGraphics
import CoreVideo
import CryptoKit

struct EncodeError: Error, CustomStringConvertible {
    let description: String
    init(_ detail: String) { description = detail }
}

func require(_ condition: @autoclosure () -> Bool, _ reason: String) throws {
    if !condition() { throw EncodeError(reason) }
}

func fingerprint(_ data: Data) -> String {
    SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
}

func parseArguments() throws -> (URL, URL, Int) {
    var args = Array(CommandLine.arguments.dropFirst())
    var values: [String: String] = [:]
    while !args.isEmpty {
        let key = args.removeFirst()
        try require(key.hasPrefix("--") && !args.isEmpty, "invalid argument: \(key)")
        try require(values[key] == nil, "duplicate argument: \(key)")
        values[key] = args.removeFirst()
    }
    try require(Set(values.keys) == Set(["--frames-dir", "--output", "--fps"]),
                "required: --frames-dir ABS --output ABS.mp4 --fps INTEGER")
    guard let source = values["--frames-dir"], let dest = values["--output"],
          let fpsString = values["--fps"], let fps = Int(fpsString) else {
        throw EncodeError("invalid parameters")
    }
    try require(source.hasPrefix("/") && dest.hasPrefix("/"), "paths must be absolute")
    try require((1...120).contains(fps), "fps out of range")
    try require(dest.lowercased().hasSuffix(".mp4"), "destination must end with .mp4")
    let fileManager = FileManager.default
    try require(fileManager.fileExists(atPath: source), "frame directory is missing")
    try require(!fileManager.fileExists(atPath: dest), "refusing to overwrite existing file")
    try require(fileManager.fileExists(atPath: (dest as NSString).deletingLastPathComponent),
                "destination parent does not exist")
    return (URL(fileURLWithPath: source, isDirectory: true), URL(fileURLWithPath: dest), fps)
}

struct FrameManifest: Decodable {
    struct File: Decodable {
        let name: String
        let bytes: Int
        let sha256: String
    }
    let format: String
    let fps: Int
    let range: [Int]
    let resolution: [Int]
    let files: [File]
}

func loadManifest(directory: URL, fps: Int) throws -> (FrameManifest, [URL]) {
    let url = directory.appendingPathComponent("render-manifest.json")
    let manifest = try JSONDecoder().decode(FrameManifest.self, from: Data(contentsOf: url))
    try require(manifest.format == "PNG", "only Blender PNG frame manifests are accepted")
    try require(manifest.fps == fps, "fps must match the verified render manifest")
    try require(manifest.range.count == 2 && manifest.resolution.count == 2, "invalid manifest")
    let start = manifest.range[0], end = manifest.range[1]
    try require(start > 0 && end >= start && end - start + 1 == manifest.files.count,
                "frame range/count mismatch")
    try require(manifest.files.count <= 240, "max 240 verified frames per test encode")
    try require(manifest.resolution[0] > 0 && manifest.resolution[1] > 0, "invalid resolution")
    var paths: [URL] = []
    for (offset, file) in manifest.files.enumerated() {
        let expected = String(format: "frame_%04d.png", start + offset)
        try require(file.name == expected, "unsafe or nonsequential frame name")
        let fileURL = directory.appendingPathComponent(expected)
        let bytes = try Data(contentsOf: fileURL)
        try require(bytes.count == file.bytes, "changed frame size: \(expected)")
        try require(fingerprint(bytes) == file.sha256, "frame SHA256 mismatch: \(expected)")
        paths.append(fileURL)
    }
    return (manifest, paths)
}

func makePixelBuffer(_ image: CGImage, width: Int, height: Int,
                     pool: CVPixelBufferPool) throws -> CVPixelBuffer {
    var buffer: CVPixelBuffer?
    let status = CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, pool, &buffer)
    guard status == kCVReturnSuccess, let pixelBuffer = buffer else {
        throw EncodeError("cannot allocate video pixel buffer: \(status)")
    }
    CVPixelBufferLockBaseAddress(pixelBuffer, [])
    defer { CVPixelBufferUnlockBaseAddress(pixelBuffer, []) }
    guard let ptr = CVPixelBufferGetBaseAddress(pixelBuffer) else {
        throw EncodeError("pixel buffer has no base address")
    }
    let rgb = CGColorSpaceCreateDeviceRGB()
    let info = CGBitmapInfo.byteOrder32Big.rawValue | CGImageAlphaInfo.noneSkipFirst.rawValue
    guard let context = CGContext(data: ptr, width: width, height: height,
                                  bitsPerComponent: 8,
                                  bytesPerRow: CVPixelBufferGetBytesPerRow(pixelBuffer),
                                  space: rgb, bitmapInfo: info) else {
        throw EncodeError("cannot draw into AVFoundation pixel buffer")
    }
    context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
    return pixelBuffer
}

func render(_ source: URL, _ destination: URL, _ fps: Int,
            _ manifest: FrameManifest, _ frames: [URL]) throws {
    let width = manifest.resolution[0], height = manifest.resolution[1]
    let writer = try AVAssetWriter(outputURL: destination, fileType: .mp4)
    let settings: [String: Any] = [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: width,
        AVVideoHeightKey: height,
        AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: max(800_000, width * height * 6)]
    ]
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
    input.expectsMediaDataInRealTime = false
    let attributes: [String: Any] = [
        kCVPixelBufferPixelFormatTypeKey as String: Int(kCVPixelFormatType_32ARGB),
        kCVPixelBufferWidthKey as String: width,
        kCVPixelBufferHeightKey as String: height,
        kCVPixelBufferCGImageCompatibilityKey as String: true,
        kCVPixelBufferCGBitmapContextCompatibilityKey as String: true,
    ]
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input,
                                                       sourcePixelBufferAttributes: attributes)
    try require(writer.canAdd(input), "AVAssetWriter rejects H.264 input")
    writer.add(input)
    try require(writer.startWriting(), "AVAssetWriter failed to start: \(String(describing: writer.error))")
    writer.startSession(atSourceTime: .zero)
    guard let pool = adaptor.pixelBufferPool else {
        throw EncodeError("AVFoundation did not allocate a pixel buffer pool")
    }
    for (i, frameURL) in frames.enumerated() {
        guard let source = CGImageSourceCreateWithURL(frameURL as CFURL, nil),
              let frame = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
            throw EncodeError("could not decode frame PNG: \(frameURL.lastPathComponent)")
        }
        try require(frame.width == width && frame.height == height,
                    "PNG dimension mismatch: \(frameURL.lastPathComponent)")
        while !input.isReadyForMoreMediaData {
            try require(writer.status == .writing, "writer exited while awaiting frame")
            Thread.sleep(forTimeInterval: 0.002)
        }
        let pixel = try makePixelBuffer(frame, width: width, height: height, pool: pool)
        let timestamp = CMTime(value: CMTimeValue(i), timescale: CMTimeScale(fps))
        try require(adaptor.append(pixel, withPresentationTime: timestamp),
                    "writer rejected frame \(i): \(String(describing: writer.error))")
    }
    input.markAsFinished()
    let signal = DispatchSemaphore(value: 0)
    writer.finishWriting { signal.signal() }
    let wait = signal.wait(timeout: .now() + 120)
    try require(wait == .success, "AVFoundation did not finish encoding")
    try require(writer.status == .completed, "AVFoundation failed: \(String(describing: writer.error))")
    let data = try Data(contentsOf: destination)
    try require(data.count > 4096 && String(data: data[4..<8], encoding: .ascii) == "ftyp",
                "invalid or missing MP4 container")
    let manifestReport: [String: Any] = [
        "state": "ENCODED_REQUIRES_INDEPENDENT_PLAYBACK_REVIEW",
        "source_folder": source.path,
        "output": destination.path,
        "sha256": fingerprint(data),
        "fps": fps,
        "frames": frames.count,
        "expected_duration_seconds": Double(frames.count) / Double(fps),
        "width": width, "height": height,
        "container": "MP4", "codec_requested": "H.264",
    ]
    let serialized = try JSONSerialization.data(withJSONObject: manifestReport, options: [.prettyPrinted, .sortedKeys])
    print("MACOS_ENCODE_RESULT=" + String(data: serialized, encoding: .utf8)!)
}

do {
    let (source, destination, fps) = try parseArguments()
    let (manifest, frames) = try loadManifest(directory: source, fps: fps)
    try render(source, destination, fps, manifest, frames)
} catch {
    fputs("MACOS_ENCODE_ERROR=\(error)\n", stderr)
    exit(2)
}
