# qasmoke Tasks

## MVP Complete
- [x] Define fixture pack schema and deterministic scoring.
- [x] Implement `run` command with JSON report output.
- [x] Implement `inspect` command for quick pack summaries.
- [x] Implement `generate` command with provenance-aware synthetic output.
- [x] Add suite and baseline regression threshold reporting.
- [x] Add fixture-backed unit tests and CLI smoke script.
- [x] Add compact summary and JSONL output formats.
- [x] Add duplicate ID and matcher validation.
- [x] Add negative fixture smoke coverage for failed regressions.
- [x] Add README, SECURITY, CONTRIBUTING, and package metadata.
- [x] Verify with check/build/test/smoke/validate.

## Post-MVP Candidates
- [ ] Add real provider adapters beyond fixture provider.
- [ ] Add richer scoring strategies and tolerance plugins.
- [x] Add markdown report output for PR comments.
- [ ] Add trend snapshots across report files.

### Trend snapshot acceptance criteria
- Input: an explicitly supplied directory of existing qasmoke JSON reports; never scan a user's workspace implicitly.
- Output: a deterministic, chronological snapshot containing each report's suite name, generation timestamp, score, pass/fail totals, and provider. Preserve source report values and identify malformed reports with their path.
- Ordering: sort by generation timestamp, with a stable tie-break for identical timestamps; do not rewrite source reports.
- Tests: cover multiple reports, stable ordering, empty input, malformed JSON/missing required fields, and unchanged source files. Keep this as a separate opt-in command so existing `run` behavior is unchanged.
