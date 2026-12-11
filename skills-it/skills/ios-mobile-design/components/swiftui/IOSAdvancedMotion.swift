import SwiftUI
import UIKit

public enum IOSAdvancedMotion {
    public static let spring = Animation.interpolatingSpring(mass: 1, stiffness: 240, damping: 26, initialVelocity: 0)
    public static func snap(position: CGFloat, projected: CGFloat) -> Bool {
        projected >= 0.5
    }
}

public struct IOSSpringToggle: View {
    @Binding var selected: Bool
    let feedback: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduced
    @GestureState private var translation: CGFloat = 0
    public init(selected: Binding<Bool>, feedback: @escaping () -> Void = {}) {
        _selected = selected; self.feedback = feedback
    }
    private func commit(_ next: Bool) {
        guard next != selected else { return }
        withAnimation(reduced ? nil : IOSAdvancedMotion.spring) { selected = next }
        feedback()
    }
    public var body: some View {
        VStack(spacing: 8) {
            GeometryReader { geo in
                let travel = max(1, geo.size.width - 64)
                let origin: CGFloat = selected ? 1 : 0
                let fraction = min(1, max(0, origin + translation / travel))
                ZStack(alignment: .leading) {
                    Capsule().fill(Color(uiColor: .systemFill))
                    Circle().fill(Color.accentColor).frame(width: 48, height: 48)
                        .offset(x: 8 + fraction * travel)
                }
                .contentShape(Rectangle())
                .gesture(DragGesture(minimumDistance: 8)
                    .updating($translation) { value, state, transaction in
                        transaction.animation = nil
                        state = value.translation.width
                    }
                    .onEnded { value in
                        let projected = origin + value.predictedEndTranslation.width / travel
                        commit(IOSAdvancedMotion.snap(position: fraction, projected: projected))
                    })
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("Position preview")
                .accessibilityValue(selected ? "Right" : "Left")
                .animation(reduced || translation != 0 ? nil : IOSAdvancedMotion.spring, value: fraction)
            }.frame(height: 64)
            Button(selected ? "Move left" : "Move right") { commit(!selected) }.frame(minHeight: 44)
        }
    }
}

public struct IOSMorphControl: View {
    @Binding var expanded: Bool
    @Environment(\.accessibilityReduceMotion) private var reduced
    @Environment(\.accessibilityReduceTransparency) private var opaque
    @Environment(\.colorSchemeContrast) private var contrast
    @Namespace private var namespace
    public init(expanded: Binding<Bool>) { _expanded = expanded }
    private func toggle() {
        withAnimation(reduced ? nil : IOSAdvancedMotion.spring) { expanded.toggle() }
    }
    private var label: some View {
        Button(action: toggle) {
            Text(expanded ? "Close tools" : "Tools")
                .padding(.horizontal, 12).frame(minWidth: expanded ? 164 : 64, minHeight: 48)
        }.buttonStyle(.plain)
    }
    public var body: some View {
        if #available(iOS 26.0, *), !opaque, contrast != .increased, !reduced {
            GlassEffectContainer(spacing: 16) {
                if expanded {
                    label.glassEffect(.regular.interactive(), in: RoundedRectangle(cornerRadius: 16))
                        .glassEffectID("tools", in: namespace)
                } else {
                    label.glassEffect(.regular.interactive(), in: Capsule())
                        .glassEffectID("tools", in: namespace)
                }
            }
        } else {
            label.background(Color(uiColor: .secondarySystemGroupedBackground),
                             in: RoundedRectangle(cornerRadius: expanded ? 16 : 28))
        }
    }
}

public struct IOSSharedTile: View {
    @Binding var expanded: Bool
    @Namespace private var namespace
    @Environment(\.accessibilityReduceMotion) private var reduced
    public init(expanded: Binding<Bool>) { _expanded = expanded }
    private var tile: some View {
        RoundedRectangle(cornerRadius: 24)
            .fill(Color(uiColor: .secondarySystemGroupedBackground))
            .overlay { Image(systemName: "waveform.path").font(.title).foregroundStyle(Color.accentColor) }
            .frame(width: expanded ? 200 : 80, height: expanded ? 140 : 80)
    }
    public var body: some View {
        Button {
            withAnimation(reduced ? nil : IOSAdvancedMotion.spring) { expanded.toggle() }
        } label: {
            if reduced { tile }
            else if expanded {
                tile.matchedGeometryEffect(id: "tile", in: namespace)
            } else {
                tile.matchedGeometryEffect(id: "tile", in: namespace)
            }
        }.buttonStyle(.plain).accessibilityLabel(expanded ? "Collapse detail" : "Expand detail")
    }
}

public struct IOSScrollAccent<Content: View>: View {
    let offset: CGFloat
    @Environment(\.accessibilityReduceMotion) private var reduced
    @ViewBuilder let content: () -> Content
    public init(offset: CGFloat, @ViewBuilder content: @escaping () -> Content) {
        self.offset = offset; self.content = content
    }
    public var body: some View {
        content().scaleEffect(reduced ? 1 : 1 - 0.08 * min(1, max(0, offset / 160)), anchor: .leading)
    }
}

@MainActor public func iosSelectionFeedback(enabled: Bool) {
    if enabled { UISelectionFeedbackGenerator().selectionChanged() }
}
