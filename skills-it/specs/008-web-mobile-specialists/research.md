# Research and design decisions

## Separate web and mobile evidence

Browser traces, service load, app build modes, physical-device resource use, and
native assistive technologies need different protocols. The packages therefore
use platform-specific workflows and checklists rather than a renamed common file.
Responsive websites remain web targets; native applications use the repository's
declared Android/iOS framework and actual implementation owner.

## Reuse established ownership

QA/mobile QA retain acceptance. Specialist performance and accessibility evidence
informs that decision. Automation owns harness reliability rather than defining
business expectations; incident specialists coordinate evidence and authorized
mitigation rather than acquiring release rights. Generic OS development remains
an explicit fallback for native code when no narrower role is installed.

## Verify primary sources in each checklist

Web authors reviewed official Chrome/web.dev performance documentation, Google
SRE incident/postmortem guidance, W3C WAI/APG evaluation guidance, and Playwright
automation/trace guidance. Mobile authors reviewed official Flutter, Android,
and Apple performance, incident diagnostics, accessibility, instrumentation,
XCTest, and Flutter integration-test documentation.

Each package's `references/checklist.md` retains the relevant official URLs and
requires checking installed tool/platform versions before choosing commands.
In particular, native assistive-technology verification is distinct from
simulator audits or framework semantics inspection.

## Evidence limits

This task authors skills and evaluation scenarios. No application load study,
device audit, incident mitigation, compliance assessment, paid device farm,
toolchain installation, or behavioral evaluation benchmark is performed.
Mechanical package validation and independent content review are reported as such.
