import SwiftUI

@main struct MotionDemoApp: App {
    var body: some Scene { WindowGroup { MotionDemo() } }
}
struct MotionDemo: View {
    @State private var selected = false
    @State private var expanded = false
    @State private var detail = false
    @State private var pinned = false
    @State private var haptics = false
    var body: some View {
        NavigationStack {
            List {
                Section("Preferences") { Toggle("Haptic feedback", isOn: $haptics) }
                Section("Spring drag") {
                    IOSSpringToggle(selected: $selected) { iosSelectionFeedback(enabled: haptics) }
                }
                Section("Swipe actions") {
                    Text(pinned ? "Pinned item" : "Swipe left to reveal actions")
                        .swipeActions(edge: .trailing, allowsFullSwipe: false) {
                            Button("Pin") { pinned = true }.tint(.blue)
                        }
                    Button("Pin item") { pinned = true }.disabled(pinned)
                }
                Section("Shape morph") { IOSMorphControl(expanded: $expanded) }
                Section("Shared element") { IOSSharedTile(expanded: $detail) }
                Section("Scroll response") {
                    GeometryReader { proxy in
                        IOSScrollAccent(offset: max(0, 240 - proxy.frame(in: .global).minY)) {
                            Text("Motion follows scrolling").font(.headline)
                        }
                    }.frame(height: 60)
                    ForEach(1...5, id: \.self) { index in Text("Example \(index)").frame(minHeight: 44) }
                }
            }.navigationTitle("Motion lab")
        }
    }
}
