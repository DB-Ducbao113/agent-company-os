"""Build the local close-up GLB from the original FP-04 RB in Blender."""

import argparse
import importlib.util
from pathlib import Path
import sys
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prepare-script", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--report", type=Path, required=True)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])

    spec = importlib.util.spec_from_file_location("fp04rb_prepare", args.prepare_script)
    prepare = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(prepare)
    prepare.PIPELINE_VERSION = "f1-detail-2"
    prepare.STAGE_OBJECT_NAMES.add("bee+_logo_grey-01")
    prepare.GROUP_BUDGETS.update(
        cockpit=350_000, wheels=580_000, aero=520_000,
        mechanical=180_000, body=440_000,
    )
    prepare.TRIANGLE_BUDGET = sum(prepare.GROUP_BUDGETS.values())

    args.output = args.output.resolve()
    args.report = args.report.resolve()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.report.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as staging:
        model = Path(staging) / "fp04rb-detail.glb"
        report = Path(staging) / "fp04rb-detail.json"
        sys.argv[sys.argv.index("--") + 1 :] = [
            "--output-glb", str(model), "--report-json", str(report),
        ]
        prepare.main()
        report.replace(args.report)
        model.replace(args.output)


if __name__ == "__main__":
    main()
