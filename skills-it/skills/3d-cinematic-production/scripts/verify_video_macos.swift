// Verify actual playable MP4 metadata and decoded frames using AVFoundation.
// Usage: swift verify_video_macos.swift /absolute/clip.mp4
import Foundation
import AVFoundation
import CoreMedia

struct VideoError: Error, CustomStringConvertible {
    let description: String
    init(_ message: String) { description = message }
}

func verify() async throws {
    guard CommandLine.arguments.count == 2 else {
        throw VideoError("Provide an absolute MP4 path")
    }
    let filename = CommandLine.arguments[1]
    guard filename.hasPrefix("/") && filename.lowercased().hasSuffix(".mp4") else {
        throw VideoError("Expected absolute .mp4 path")
    }
    let url = URL(fileURLWithPath: filename)
    let asset = AVURLAsset(url: url)
    let duration = try await asset.load(.duration)
    let seconds = CMTimeGetSeconds(duration)
    guard seconds.isFinite && seconds > 0 else {
        throw VideoError("No valid video duration")
    }
    let tracks = try await asset.loadTracks(withMediaType: .video)
    guard let track = tracks.first else {
        throw VideoError("MP4 has no video track")
    }
    let size = try await track.load(.naturalSize)
    let rate = try await track.load(.nominalFrameRate)
    guard size.width > 0 && size.height > 0 && rate > 0 else {
        throw VideoError("Video dimensions or sample rate are invalid")
    }
    let formats = try await track.load(.formatDescriptions)
    guard let format = formats.first else {
        throw VideoError("Video has no codec format description")
    }
    let code = CMFormatDescriptionGetMediaSubType(format)
    let codes = [24, 16, 8, 0].map { UInt8((code >> UInt32($0)) & 0xff) }
    let codec = String(bytes: codes, encoding: .ascii) ?? "unknown"
    guard codec == "avc1" else {
        throw VideoError("Unexpected codec; expected H.264 avc1, got " + codec)
    }

    let reader = AVAssetImageGenerator(asset: asset)
    reader.appliesPreferredTrackTransform = true
    reader.requestedTimeToleranceBefore = .zero
    reader.requestedTimeToleranceAfter = CMTime(value: 1, timescale: 600)
    let (_, firstTime) = try await reader.image(at: .zero)
    let middle = CMTime(seconds: seconds * 0.5, preferredTimescale: 600)
    let (_, midTime) = try await reader.image(at: middle)
    let end = CMTime(seconds: max(0, seconds - 1.0 / Double(rate)), preferredTimescale: 600)
    let (_, lastTime) = try await reader.image(at: end)

    let report: [String: Any] = [
        "state": "ACTUAL_MP4_VIDEO_DECODED_METADATA_PASS_VISUAL_REVIEW_PENDING",
        "file": url.path,
        "duration_seconds": seconds,
        "frame_rate": rate,
        "codec_fourcc": codec,
        "width": Int(size.width),
        "height": Int(size.height),
        "video_tracks": tracks.count,
        "decoded_timestamps_seconds": [CMTimeGetSeconds(firstTime),
                                       CMTimeGetSeconds(midTime),
                                       CMTimeGetSeconds(lastTime)],
        "full_playback_review": "NOT_RUN",
        "audio_review": "NOT_RUN",
    ]
    let data = try JSONSerialization.data(withJSONObject: report, options: [.prettyPrinted, .sortedKeys])
    print("VIDEO_VERIFICATION_RESULT=" + String(data: data, encoding: .utf8)!)
}

do {
    try await verify()
} catch {
    fputs("VIDEO_VERIFICATION_ERROR=\(error)\n", stderr)
    exit(2)
}
