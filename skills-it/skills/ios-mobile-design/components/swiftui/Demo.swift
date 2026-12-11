import SwiftUI

@main
struct KitDemoApp: App {
    var body: some Scene {
        WindowGroup { KitDemo() }
    }
}

struct KitDemo: View {
    @State private var period = 0
    @State private var progress = 0.64
    @State private var expanded = false
    @State private var reminders = true
    @State private var showSheet = false
    @State private var search = ""
    @State private var kind: IOSPanelKind = .empty

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    Text("Your activity").font(.title2.weight(.semibold))
                    Picker("Period", selection: $period) {
                        Text("Week").tag(0); Text("Month").tag(1); Text("Year").tag(2)
                    }.pickerStyle(.segmented)
                    IOSStateTransition(identity: period) {
                        IOSMetric("Distance", value: ["24.8", "96.2", "812"][period], unit: "km")
                    }
                    VStack(alignment: .leading, spacing: 12) {
                        IOSProgress("Weekly goal", value: progress)
                        IOSAction("Add progress") { progress = min(1, progress + 0.12) }
                    }.padding(16).background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16))
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Preferences").font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                        Toggle("Reminders", isOn: $reminders).frame(minHeight: 44)
                        Divider()
                        IOSDisclosure("Goal details", expanded: $expanded) {
                            Text("Your target is 40 km this week.").foregroundStyle(.secondary)
                        }
                        Divider()
                        IOSRow("Activity options", subtitle: "Choose a view", symbol: "slider.horizontal.3") { showSheet = true }
                    }.padding(16).background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16))
                    IOSControlSurface {
                        Button { showSheet = true } label: {
                            Label("Activity options", systemImage: "slider.horizontal.3").frame(minHeight: 44)
                        }.buttonStyle(.plain)
                    }
                    Text("State examples").font(.headline)
                    ForEach(IOSPanelKind.allCases.filter { search.isEmpty || $0.rawValue.localizedCaseInsensitiveContains(search) }, id: \.self) { state in
                        Button { kind = state } label: {
                            HStack {
                                Text(state.rawValue.capitalized)
                                Spacer()
                                if kind == state { Image(systemName: "checkmark") }
                            }.frame(minHeight: 44)
                        }
                        .accessibilityAddTraits(kind == state ? .isSelected : [])
                    }
                    IOSStateTransition(identity: kind) {
                        IOSStatePanel(kind, title: kind.rawValue.capitalized, message: "A clear message and recovery action belong here.", actionTitle: "Reset") { kind = .empty }
                    }
                }.padding(16)
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("Design kit")
            .searchable(text: $search, prompt: "Find components")
            .toolbar { ToolbarItem(placement: .topBarTrailing) { Button { showSheet = true } label: { Image(systemName: "ellipsis.circle") }.accessibilityLabel("Options") } }
            .confirmationDialog("Activity options", isPresented: $showSheet) {
                Button("Reset progress") { progress = 0 }
                Button("Cancel", role: .cancel) {}
            }
        }
    }
}
