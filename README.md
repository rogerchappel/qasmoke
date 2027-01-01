# qasmoke

qasmoke is a tiny QA smoke harness for catching prompt or model regressions before they get fancy.

Think of it as a pocket-sized fire alarm for fixture-based evals: small, loud, deterministic, and hard to ignore.

> Inspired by the existence of `tiny_qa_benchmark_pp`, but rebuilt here as a local-first TypeScript CLI/library with different scope and implementation.

## Why it exists

When you're iterating on prompts, lightweight agents, or adapter glue, full eval pipelines are often overkill. qasmoke gives you:

- tiny gold fixture packs
- deterministic smoke runs for CI
- JSON reports with case, suite, and baseline regression thresholds
- synthetic pack generation with provenance
- zero hidden network calls

## Install

```bash
npm install
npm run build
npm link
```

Or run locally without linking:

```bash
node dist/cli.js --help
```

Use `-h` or `--help` to print usage successfully. Invoking `qasmoke`
without a command is invalid usage: it exits nonzero and prints a concise
command summary to stderr.

## Quickstart

```bash
npm install
npm run build
node dist/cli.js inspect fixtures/basic
node dist/cli.js run fixtures/basic --provider fixture --output .tmp/report.json
node dist/cli.js run fixtures/basic --provider fixture --format summary
node dist/cli.js run fixtures/basic --provider fixture --format markdown
node dist/cli.js run fixtures/format --provider fixture --baseline .tmp/report.json --max-score-drop 0
node dist/cli.js generate fixtures/prompts.txt --name starter-pack --out .tmp/generated
```

For a fixture-backed demo that verifies the inspect, run, and generate flow:

```bash
bash demo/run-basic-fixture.sh
```

See [Prompt Regression Smoke Demo](docs/tutorials/prompt-regression-smoke.md) for the walkthrough. Promotion drafts live in [docs/promo/video-brief.md](docs/promo/video-brief.md) and [docs/promo/social-hooks.md](docs/promo/social-hooks.md).

To run a disposable fixture gate demo with summary and JSONL outputs:

```bash
bash demo/run-fixture-gate.sh
```

To rehearse a baseline comparison before wiring qasmoke into CI:

```bash
bash demo/baseline-regression-check.sh
```

The baseline walkthrough is documented in
[docs/tutorials/baseline-regression-check.md](docs/tutorials/baseline-regression-check.md).

## CLI

### Inspect a fixture pack

```bash
qasmoke inspect fixtures/basic
```

### Run a deterministic smoke suite

```bash
qasmoke run fixtures/basic --provider fixture --output .tmp/report.json --case-threshold 1 --suite-threshold 1
```

`--case-threshold` controls the score each case must meet to count as passed.
`--suite-threshold` controls the fraction of passed cases the suite must meet; for
example, `--suite-threshold 0.8` permits up to 20% of cases to fail. Baseline
regression checks must also pass when configured.

Thresholds must be finite numbers from `0` through `1`. Invalid fixture values or
CLI usage (including unknown, duplicate, conflicting, or value-less options) are
rejected before a suite or generator runs. Usage errors and failed suites exit
with a nonzero status and print a diagnostic to stderr.

Every fixture pack must define at least one case. Zero-case packs are rejected
before inspection, provider execution, or output report creation, even when
`--suite-threshold 0` is requested.

`--format` accepts `json` (the default), `summary`, `jsonl`, or `markdown`.
Unsupported formats are rejected before the suite runs or an `--output` report
is created.

Compare a run against a previous JSON report:

```bash
qasmoke run fixtures/basic --provider fixture --baseline .tmp/report.json --max-score-drop 0
```

### Generate a synthetic starter pack

```bash
qasmoke generate fixtures/prompts.txt --name starter-pack --out fixtures/generated --source "brainstorm session"
```

The prompts file must contain at least one non-blank prompt. Empty and
whitespace-only files are rejected before the output directory or `pack.json`
is created. Generation writes `pack.json` under `--out` (default:
`fixtures/generated`); `--out .` targets the current directory, so choose a
disposable output directory to avoid writing into a project root.

## Fixture format

Each pack lives in `pack.json`:

```json
{
  "name": "basic-smoke-pack",
  "version": "1.0.0",
  "cases": [
    {
      "id": "capital-france",
      "prompt": "What is the capital of France?",
      "expected": "Paris",
      "matcher": "contains",
      "threshold": 0.9
    }
  ]
}
```

## Matchers

- `contains` (default): full credit for exact normalized output, 0.9 for containing the expected answer
- `exact`: normalized output must equal the expected answer
- `regex`: expected value is evaluated as a case-insensitive JavaScript regular expression

Use the deterministic `fixture` provider in CI when you want to verify fixture wiring and report behavior without any model or network dependency.

V1 ships two deterministic packs:

- `fixtures/basic` covers short factual/control examples.
- `fixtures/format` covers strict formatting examples.

Case-level thresholds use a `0..1` score. Exact normalized matches score `1`, contains matches score `0.9`, and misses score `0`.

## Reports

`qasmoke run` emits a JSON report with:

- suite summary: `total`, `passed`, `failed`, `score`, `pass`
- threshold settings: `caseThreshold`, `suiteThreshold`
- per-case outputs and matched expected values
- optional `regression` block when `--baseline` is supplied
- fixture provenance copied from the pack

A baseline must be a JSON report whose `score` is a finite number from `0` through `1`, inclusive. Invalid or out-of-range baseline scores stop the run with a baseline-specific diagnostic and a nonzero exit status.

Use `--format markdown` when an agent needs a paste-ready PR comment or release-candidate evidence block.

## Release Verification

```bash
npm run check
npm run build
npm test
npm run smoke
npm run package:smoke
npm run version:smoke
npm run release:check
```

The package tarball includes `dist`, `fixtures`, `docs`, and maintainer policy
files. Before npm publication, clone/source installs and `npm pack` tarballs can
run the quickstart and library examples; the bare `npm install qasmoke` and
`import ... from 'qasmoke'` paths require the version to exist in npm.

## Library use

```ts
import { runSuite, createFixtureProvider } from 'qasmoke';

const report = await runSuite({
  fixturePath: 'fixtures/basic',
  provider: createFixtureProvider()
});

console.log(report.pass);
```

## Safety

- local-first only
- no telemetry
- no hidden network calls
- no credential scraping
- generated packs are drafts until you review expected answers

## Attribution

qasmoke was inspired by the public existence and activity signal of [`tiny_qa_benchmark_pp`](https://github.com/vincentkoc/tiny_qa_benchmark_pp). This project intentionally uses a different name, implementation, TypeScript CLI/library shape, fixture format, and local-first V1 scope.

## Verification

```bash
npm test
npm run check
npm run build
npm run smoke
bash demo/run-basic-fixture.sh
npm run package:smoke
npm run release:check
bash scripts/validate.sh
```

## Roadmap after MVP

- explicit provider adapters for real model backends
- richer matchers beyond exact/contains
- threshold presets and trend snapshots

## GitHub description

Tiny fixture-driven QA smoke tests for LLM and prompt regressions.

## Suggested topics

`llm`, `qa`, `smoke-test`, `regression-testing`, `fixtures`, `cli`, `typescript`, `evals`

## Release readiness

Run the same checks that CI uses before opening a release PR:

```sh
npm run release:readiness
npm run release:check
npm run registry:availability
```

`release:readiness` validates repository metadata, the package files allowlist, package smoke coverage, and CI placeholder cleanup. `release:check` runs that readiness validator plus the project build, test, smoke, and package dry-run checks. `registry:availability` performs a read-only npm lookup and prints `available` or `absent`; authentication, network, and malformed-response failures stop the check instead of being mistaken for an unpublished version.

### Publishing a release

`package.json` is the single source of truth for the release version, including
the value reported by `qasmoke --version`. Set its `version` to the intended
release before creating and pushing the matching `vX.Y.Z` tag. The Release
workflow verifies that the immutable tag checkout and package version agree,
runs `npm run release:check`, publishes to npm with provenance and public access,
and creates the GitHub release.

If npm publication failed after a GitHub release was created, run the Release
workflow manually with that existing tag (for example `v0.1.0`). Recovery checks
out and verifies the tag, requires its GitHub release to exist, publishes only
when that exact npm version is confirmed absent, and never creates a second
release. Registry errors fail the workflow before publication. This recovery is
a maintainer-authorized action because it uses npm trusted publishing; the
readiness and availability commands themselves never publish or create a release.
After recovery succeeds, verify the public result with
`npm view qasmoke@0.1.0 version`; it must print `0.1.0` before treating the bare
npm install and library import examples as registry-backed paths.
