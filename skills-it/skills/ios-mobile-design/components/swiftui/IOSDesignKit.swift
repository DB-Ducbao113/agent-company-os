import SwiftUI
import UIKit

// Reference components. Keep product-owned colors, strings and state external.
public enum IOSKitMotion {
    public static let quick = Animation.easeOut(duration: 0.16)
    public static let standard = Animation.easeOut(duration: 0.24)
    public static func selected(_ reduced: Bool, _ animation: Animation = standard) -> Animation? {
        reduced ? nil : animation
    }
}

public struct IOSAction: View {
    public let title: String
    public var busy = false
    public var enabled = true
    public var action: () -> Void
    public init(_ title: String, busy: Bool = false, enabled: Bool = true, action: @escaping () -> Void) {
        self.title = title; self.busy = busy; self.enabled = enabled; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            HStack {
                if busy { Image(systemName: "hourglass").accessibilityHidden(true) }
                Text(title).multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity, minHeight: 44)
        }
        .buttonStyle(.borderedProminent)
        .disabled(busy || !enabled)
    }
}

public struct IOSMetric: View {
    public let label: String
    public let value: String
    public let unit: String?
    public init(_ label: String, value: String, unit: String? = nil) {
        self.label = label; self.value = value; self.unit = unit
    }
    public var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(label).font(.subheadline).foregroundStyle(.secondary)
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .firstTextBaseline, spacing: 6) {
                    Text(value).font(.largeTitle.weight(.semibold)).monospacedDigit()
                    if let unit { Text(unit).foregroundStyle(.secondary) }
                }
                VStack(alignment: .leading) {
                    Text(value).font(.largeTitle.weight(.semibold)).monospacedDigit()
                    if let unit { Text(unit).foregroundStyle(.secondary) }
                }
            }
        }
        .padding(20).frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text([label, value, unit].compactMap { $0 }.joined(separator: " ")))
    }
}

public struct IOSRow: View {
    public let title: String
    public let subtitle: String?
    public let symbol: String?
    public let action: (() -> Void)?
    public init(_ title: String, subtitle: String? = nil, symbol: String? = nil, action: (() -> Void)? = nil) {
        self.title = title; self.subtitle = subtitle; self.symbol = symbol; self.action = action
    }
    private var content: some View {
        HStack(spacing: 12) {
            if let symbol { Image(systemName: symbol).accessibilityHidden(true) }
            VStack(alignment: .leading, spacing: 4) {
                Text(title).foregroundStyle(.primary)
                if let subtitle { Text(subtitle).font(.subheadline).foregroundStyle(.secondary) }
            }
            Spacer(minLength: 8)
            if action != nil { Image(systemName: "chevron.forward").font(.footnote).foregroundStyle(.secondary).accessibilityHidden(true) }
        }
        .frame(minHeight: 44).contentShape(Rectangle())
    }
    public var body: some View {
        if let action { Button(action: action) { content }.buttonStyle(.plain) }
        else { content }
    }
}

public struct IOSProgress: View {
    public let label: String
    public let value: Double
    @Environment(\.accessibilityReduceMotion) private var reduced
    public init(_ label: String, value: Double) { self.label = label; self.value = value }
    private var fraction: Double { value.isFinite ? min(max(value, 0), 1) : 0 }
    public var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            ViewThatFits(in: .horizontal) {
                HStack { Text(label); Spacer(); Text(fraction, format: .percent.precision(.fractionLength(0))) }
                VStack(alignment: .leading) { Text(label); Text(fraction, format: .percent.precision(.fractionLength(0))) }
            }
            ProgressView(value: fraction)
                .animation(IOSKitMotion.selected(reduced), value: fraction)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(label))
        .accessibilityValue(Text(fraction, format: .percent.precision(.fractionLength(0))))
    }
}

public enum IOSPanelKind: String, CaseIterable {
    case loading, empty, error, success, offline
    var symbol: String {
        switch self {
        case .loading: "hourglass"
        case .empty: "tray"
        case .error: "exclamationmark.circle"
        case .success: "checkmark.circle"
        case .offline: "wifi.slash"
        }
    }
}

public struct IOSStatePanel: View {
    public let kind: IOSPanelKind
    public let title: String
    public let message: String
    public let actionTitle: String?
    public let action: (() -> Void)?
    public init(_ kind: IOSPanelKind, title: String, message: String, actionTitle: String? = nil, action: (() -> Void)? = nil) {
        self.kind = kind; self.title = title; self.message = message
        self.actionTitle = actionTitle; self.action = action
    }
    public var body: some View {
        VStack(spacing: 10) {
            Image(systemName: kind.symbol).font(.title).foregroundStyle(.secondary).accessibilityHidden(true)
            Text(title).font(.headline)
            Text(message).foregroundStyle(.secondary)
            if let actionTitle, let action { Button(actionTitle, action: action).frame(minHeight: 44) }
        }
        .multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(20)
    }
}

public struct IOSDisclosure<Content: View>: View {
    public let title: String
    @Binding public var expanded: Bool
    @Environment(\.accessibilityReduceMotion) private var reduced
    @ViewBuilder public var content: () -> Content
    public init(_ title: String, expanded: Binding<Bool>, @ViewBuilder content: @escaping () -> Content) {
        self.title = title; self._expanded = expanded; self.content = content
    }
    public var body: some View {
        DisclosureGroup(isExpanded: Binding(get: { expanded }, set: { next in
            withAnimation(IOSKitMotion.selected(reduced)) { expanded = next }
        })) { content() } label: { Text(title).frame(minHeight: 44) }
    }
}

public struct IOSControlSurface<Content: View>: View {
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.colorSchemeContrast) private var contrast
    @ViewBuilder public var content: () -> Content
    public init(@ViewBuilder content: @escaping () -> Content) { self.content = content }
    public var body: some View {
        if reduceTransparency || contrast == .increased {
            content().padding(8).background(Color(uiColor: .secondarySystemGroupedBackground), in: Capsule())
        } else if #available(iOS 26.0, *) {
            content().padding(8).glassEffect(.regular, in: .capsule)
        } else {
            content().padding(8).background(.regularMaterial, in: Capsule())
        }
    }
}

public struct IOSStateTransition<Content: View, ID: Hashable>: View {
    public let identity: ID
    @Environment(\.accessibilityReduceMotion) private var reduced
    @ViewBuilder public var content: () -> Content
    public init(identity: ID, @ViewBuilder content: @escaping () -> Content) {
        self.identity = identity; self.content = content
    }
    public var body: some View {
        content().id(identity)
            .transition(reduced ? .identity : .opacity)
            .animation(IOSKitMotion.selected(reduced, IOSKitMotion.quick), value: identity)
    }
}
