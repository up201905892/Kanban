# Daily log

Summary of each `/daily` run, most recent first.

<!--
Template:

## YYYY-MM-DD

- **Decisions for João:** none | list (what needs deciding and how to answer in approvals.md)
- **Done:** KB-00X, …
- **Tested:** KB-00Y (Passed), KB-00Z (Failed: short reason)
- **Developed:** KB-00W (Ready for test)
- **Proposals awaiting approval:** KB-0AA, …
- **Rule violations found:** none | description
- **Next step:** …
-->

## 2027-01-01

- **Decisions for João:** unchanged since 2026-12-31; nothing new in `approvals.md` (last line is 2026-12-25).
  - **KB-027 (`Planned`) is still blocked:** `curl` to `github.com` still needs approval in the autonomous run, so the tarballs cannot be downloaded. Allow `github.com` and `objects.githubusercontent.com` for the daily run, or run `/daily` interactively.
  - **KB-032 (`Failed`, report 1):** the GIF needs `ffmpeg` and the clean-clone check needs Docker and network. Add `Change | KB-032 | ...` to `approvals.md` to move those two items to a follow-up task for you, or do them yourself. The `board.png` alt text is also wrong (trivial fix).
  - **Render deploy (carried over):** deploy a commit with e5e7b40 or later and remove the Docker Command override. Yours, not agent work: KB-044 and KB-045.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (KB-027 blocked by network; KB-032 waits on your decision)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** your decisions on KB-027 (network) and KB-032 (follow-up split).

## 2026-12-31

- **Decisions for João:** unchanged since 2026-12-30; nothing new in `approvals.md` (last line is 2026-12-25).
  - **KB-027 (`Planned`) is still blocked:** the run still has no network (`curl` to `github.com` needs approval). Allow `github.com` and `objects.githubusercontent.com` for the daily run, or run `/daily` interactively.
  - **KB-032 (`Failed`, report 1):** the GIF needs `ffmpeg` and the clean-clone check needs Docker and network. Add `Change | KB-032 | ...` to `approvals.md` to move those two items to a follow-up task for you, or do them yourself. The `board.png` alt text is also wrong (trivial fix).
  - **Render deploy (carried over):** deploy a commit with e5e7b40 or later and remove the Docker Command override. Yours, not agent work: KB-044 and KB-045.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (KB-027 blocked by network; KB-032 waits on your decision)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** your decisions on KB-027 (network) and KB-032 (follow-up split).

## 2026-12-30

- **Decisions for João:** unchanged since 2026-12-29; nothing new in `approvals.md` (last line is 2026-12-25).
  - **KB-027 (`Planned`) is still blocked:** the run has no network access (`curl` to `github.com` needs approval, which an autonomous run cannot get). Allow `github.com` and `objects.githubusercontent.com` for the daily run, or run `/daily` interactively.
  - **KB-032 (`Failed`, report 1):** the GIF needs `ffmpeg`, which is not installed here. The clean-clone check needs Docker and network. Add `Change | KB-032 | ...` to `approvals.md` to move those two items to a follow-up task for you, or do them yourself. The `board.png` alt text ("two browsers") is also wrong, and is a trivial fix once the other items are settled.
  - **Render deploy (carried over):** deploy a commit with e5e7b40 or later and remove the Docker Command override. Yours, not agent work: KB-044 and KB-045.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (KB-027 blocked by network; KB-032 waits on your decision)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** your decisions on KB-027 (network) and KB-032 (follow-up split).

## 2026-12-29

- **Decisions for João:**
  - **KB-027 is blocked (the autonomous run has no network):** it must download the `@up201905892/ui` and `@up201905892/icons` tarballs from `github.com` (and `objects.githubusercontent.com`) so `pnpm install` can write the lockfile hashes. Either allow those hosts for the daily run, or run `/daily` interactively. KB-027 stays `Planned`. The spec also has two identical "no duplicate implementations" criteria; the planner can remove one.
  - **KB-032 is `Failed` (report 1); two open criteria cannot be met by agents here:** (1) the two-browser GIF needs `ffmpeg` (`scripts/capture-readme-media.mjs` records the WebM; its header has the ffmpeg command); (2) the clean-clone check of `pnpm db:up`/`db:down`, `test:e2e:setup` and `cp .env.example .env` needs Docker and network. Options: add `Change | KB-032` to `approvals.md` to move these two items to a follow-up task for you, or do them yourself. A third failure is trivial: the alt text of `board.png` says "two browsers" but the image is a single-browser shot. I did not retry the developer because the other two failures cannot be fixed in this environment.
  - **Render deploy (carried over):** deploy a commit with e5e7b40 or later and remove the Docker Command override (KB-045 drill). Yours, not agent work: KB-044 and KB-045.
- **Done:** KB-031 (after report 3 `Passed`)
- **Tested:** KB-031 (Passed; the finisher had sent it back because web code changed since the last test), KB-032 (Failed: GIF missing, README commands not verified on a clean clone, misleading alt text)
- **Developed:** KB-032 (Ready for test, then Failed); KB-027 not started (no network)
- **Proposals awaiting approval:** none
- **Rule violations found:** none. João's 2026-12-25 approval of KB-027 was applied (`Proposed` → `Planned`). The `railway` entry is gone from `.claude/settings.json`, which unblocked KB-031.
- **Next step:** your decisions on KB-027 (network access) and KB-032 (follow-up split).

## 2026-12-25

- **Decisions for João:** unchanged since 2026-12-24; nothing new in `approvals.md` (last line is 2026-12-16).
  - **KB-031 is still `Passed` but not closed:** remove `"Bash(railway *)"` from `.claude/settings.json` (line 34), or add `Unblock | KB-031 | accept the exception` to `approvals.md`. KB-032 waits on it.
  - **Render deploy:** deploy a commit with e5e7b40 or later and remove the Docker Command override. The `P1001` from your machine blocks the KB-045 backup drill.
  - **Yours, not agent work:** KB-044 and KB-045.
  - **Not checked:** whether `@up201905892/ui` is on npm. KB-027 stays paused until it is.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (no `Planned` task has its dependencies `Done`)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** nothing for agents until you decide on KB-031 or `@up201905892/ui` is published.

## 2026-12-24

- **Decisions for João:** unchanged since 2026-12-23; nothing new in `approvals.md` (last line is 2026-12-16).
  - **KB-031 is still `Passed` but not closed:** remove `"Bash(railway *)"` from `.claude/settings.json` (line 34), or add `Unblock | KB-031 | accept the exception` to `approvals.md`. KB-032 waits on it.
  - **Render deploy:** deploy a commit with e5e7b40 or later and remove the Docker Command override. The `P1001` from your machine blocks the KB-045 backup drill.
  - **Yours, not agent work:** KB-044 and KB-045.
  - **Not checked:** whether `@up201905892/ui` is on npm. KB-027 stays paused until it is.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (no `Planned` task has its dependencies `Done`)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** nothing for agents until you decide on KB-031 or `@up201905892/ui` is published.

## 2026-12-23

- **Decisions for João:** unchanged since 2026-12-22; nothing new in `approvals.md` (last line is 2026-12-16).
  - **KB-031 is still `Passed` but not closed:** remove `"Bash(railway *)"` from `.claude/settings.json`, or add `Unblock | KB-031 | accept the exception` to `approvals.md`. KB-032 waits on it.
  - **Render deploy:** deploy a commit with e5e7b40 or later and remove the Docker Command override. The `P1001` from your machine blocks the KB-045 backup drill.
  - **Yours, not agent work:** KB-044 and KB-045.
  - **Not checked:** whether `@up201905892/ui` is on npm (`npm view` needs approval in the sandbox and was not worked around). KB-027 stays paused until it is.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (no `Planned` task has its dependencies `Done`)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** nothing for agents until you decide on KB-031 or `@up201905892/ui` is published.

## 2026-12-22

- **Decisions for João:** unchanged since 2026-12-21; nothing new in `approvals.md` (last line is 2026-12-16).
  - **KB-031 is still `Passed` but not closed:** remove `"Bash(railway *)"` from `.claude/settings.json` (line 34), or add `Unblock | KB-031 | accept the exception` to `approvals.md`. KB-032 waits on it.
  - **Render deploy:** deploy a commit with e5e7b40 or later and remove the Docker Command override. The `P1001` from your machine blocks the KB-045 backup drill.
  - **Yours, not agent work:** KB-044 and KB-045.
  - **Not checked:** whether `@up201905892/ui` is on npm (`npm view` needs approval in the sandbox). KB-027 stays paused until it is.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (no `Planned` task has its dependencies `Done`)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** nothing for agents until you decide on KB-031 or `@up201905892/ui` is published.

## 2026-12-21

- **Decisions for João:** unchanged since 2026-12-18; nothing new in `approvals.md` (last line is 2026-12-16).
  - **KB-031 is still `Passed` but not closed:** remove `"Bash(railway *)"` from `.claude/settings.json`, or add `Unblock | KB-031 | accept the exception` to `approvals.md`. KB-032 waits on it.
  - **Render deploy:** deploy a commit with e5e7b40 or later and remove the Docker Command override. The `P1001` from your machine blocks the KB-045 backup drill.
  - **Yours, not agent work:** KB-044 and KB-045.
  - **Not checked:** whether `@up201905892/ui` is on npm. KB-027 stays paused until it is.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (no `Planned` task has its dependencies `Done`: KB-027 waits on the npm package, KB-032 on KB-031, KB-044 and KB-045 are yours)
- **Proposals awaiting approval:** none (the MVP backlog is exhausted; the planner was not run)
- **Rule violations found:** none. The working tree was clean.
- **Next step:** nothing for agents until you decide on KB-031 or `@up201905892/ui` is published.

## 2026-12-18

- **Decisions for João:** the same open items as 2026-12-17; nothing new has arrived in `approvals.md`.
  - **KB-031 is still `Passed` but not closed:** remove `"Bash(railway *)"` from `.claude/settings.json`, or add `Unblock | KB-031 | accept the exception` to `approvals.md`. KB-032 waits on it.
  - **Render deploy:** deploy a commit with e5e7b40 or later and remove the Docker Command override. The `P1001` from your machine blocks the KB-045 backup drill.
  - **Yours, not agent work:** KB-044 and KB-045.
  - **Not checked:** whether `@up201905892/ui` is on npm (the sandbox refused `npm view` again). KB-027 stays paused until it is.
- **Done:** none
- **Tested:** none (nothing was `Ready for test`)
- **Developed:** none (no `Planned` task has its dependencies `Done`: KB-027 waits on the npm package, KB-032 on KB-031, KB-044 and KB-045 are yours)
- **Proposals awaiting approval:** none (the planner was not run again; it found no new work on 2026-12-17 and nothing has changed)
- **Rule violations found:** none
- **Next step:** nothing for agents until you decide on KB-031 or `@up201905892/ui` is published.

## 2026-12-17

- **Decisions for João:**
  - **KB-031 is still `Passed` but not closed (unchanged since 2026-12-15):** remove `"Bash(railway *)"` from `.claude/settings.json` line 34, or add `Unblock | KB-031 | accept the exception` to `approvals.md`. KB-032 waits on it.
  - **Render deploy:** which commit did Render deploy? Deploy a commit with e5e7b40 or later and remove the Docker Command override. The `P1001` from your machine (check `kanban-db` inbound IP rules and add `sslmode=require`) blocks the KB-045 backup drill.
  - **Optional:** add `Change | KB-027 | tighten the target-size re-run (column menu items, Add column)` if you want the KB-047 follow-up folded into KB-027.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
  - **Not checked:** whether `@up201905892/ui` is on npm (the sandbox refused `npm view`). KB-027 stays paused until it is.
- **Done:** KB-048, KB-049
- **Tested:** KB-048 (Passed), KB-049 (Passed; the tester added an E2E for Home/End after moving to another column)
- **Developed:** KB-048 (jump to column links and Left/Right arrows between columns), KB-049 (Home/End on a picked-up card moves it to the top or bottom of its column)
- **Proposals awaiting approval:** none (the planner found nothing worth proposing; the MVP backlog is exhausted)
- **Rule violations found:** none. The finisher's git commands were refused in the sandbox, so the orchestrator made the KB-049 close commit (`4b22022`) with the files the finisher had edited.
- **Next step:** nothing left for agents until you decide on KB-031, KB-027 can be developed, or you report KB-044/KB-045. Board phase is complete.

## 2026-12-16 (second run, supersedes the entry below)

- **Decisions for João:**
  - **KB-031 is still `Passed` but not closed:** remove `"Bash(railway *)"` from `.claude/settings.json` line 34, or add `Unblock | KB-031 | accept the exception` to `approvals.md`.
  - **Render deploy (your 2026-12-16 answer):** the repo's start entry (`dist/start.js`) already runs `prisma migrate deploy`, so your Docker Command override suggests Render deployed a commit older than e5e7b40. Deploy a newer commit and remove the override. Also check that the override is quoted (`sh -c "node ... && exec node dist/server.js"`). The `P1001` from your machine blocks the backup drill in KB-045: check the inbound IP rules of `kanban-db` and add `sslmode=require`.
  - **Yours, not agent work:** KB-044 and KB-045.
  - The tester and PostgreSQL problems from the entry below are gone: the tester and E2E ran fine this time.
- **Done:** KB-046, KB-047
- **Tested:** KB-046 (Failed: flaky E2E spec, then Passed after the fix), KB-047 (Passed)
- **Developed:** KB-046 fix (the spec waits for dnd-kit announcements; no production change), KB-047 (target-size E2E check plus a CSS fix)
- **Proposals awaiting approval:** none
- **Rule violations found:** none
- **Next step:** KB-048 and KB-049 are Planned. KB-032 waits on KB-031 being Done. KB-027 waits on `@up201905892/ui` on npm; when it is developed, extend the target-size spec to assert the column menu is present and measure its items.

## 2026-12-16

- **Decisions for João:**
  - **The tester could not run today.** Its shell refused git and environment commands ("requires approval"), so KB-046 was not tested. The developer also had no PostgreSQL, so the new E2E spec `e2e/move-deleted-card.spec.ts` has never run. Check the tester's permissions in `.claude/settings.json` and that PostgreSQL and `DATABASE_URL` are available in the workflow. Nothing was worked around.
  - **KB-031 is still `Passed` but not closed** (see 2026-12-15): remove `"Bash(railway *)"` from `.claude/settings.json` line 34, or add `Unblock | KB-031 | accept the exception` to `approvals.md`.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (KB-046 attempted, blocked, status unchanged)
- **Developed:** KB-046 (Ready for test; unit tests, build, lint and typecheck pass; E2E not run)
- **Proposals awaiting approval:** none
- **Rule violations found:** none
- **Next step:** test KB-046 once the tester can run. I did not start KB-047, to avoid piling up untested work.

## 2026-12-15

- **Decisions for João:**
  - **KB-031 is `Passed` but not closed.** The criterion "no Railway leftovers" fails to the letter: `.claude/settings.json` line 34 still has `"Bash(railway *)"`, and that file is yours. The orchestrator wrongly told the tester to treat it as an exception, so the finisher was not run. Either remove that line yourself, or add `Unblock | KB-031 | accept the exception` to `approvals.md`; then the finisher can close it.
  - **To confirm on the first Render Blueprint apply (KB-045):** `autoDeployTrigger: checksPass`, the free-plan sleep and database expiry figures, and `TRUST_PROXY=1` (raise to 2 if the logs show a Render address).
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image, app check and backup drill).
- **Done:** KB-030
- **Tested:** KB-030 (Passed), KB-031 (Passed, see decision above)
- **Developed:** KB-030 (docs only, automated criteria), KB-031 (Render Blueprint, start-up migrations, runbook)
- **Proposals awaiting approval:** none. Your 2026-12-14 approvals were applied (KB-027, KB-030, KB-031, KB-044 to KB-049 are now `Planned`).
- **Rule violations found:** none. One process slip by the orchestrator, described above (KB-031 exception).
- **Next step:** KB-046, KB-047, KB-048 and KB-049 can be developed next. KB-032 waits on KB-031. KB-027 waits on `@up201905892/ui` being published on npm.

## 2026-12-12

- **Decisions for João:**
  - **The plan is still stalled until you approve.** `approvals.md` has had no new lines since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-12-11

- **Decisions for João:**
  - **The plan is still stalled until you approve.** `approvals.md` has had no new lines since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-12-10

- **Decisions for João:**
  - **The plan is still stalled until you approve.** `approvals.md` has had no new lines since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-12-08

- **Decisions for João:**
  - **The plan is still stalled until you approve.** `approvals.md` has had no new lines since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-12-07

- **Decisions for João:**
  - **The plan is still stalled until you approve.** `approvals.md` has had no new lines since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-12-04

- **Decisions for João:**
  - **The plan is still stalled until you approve.** `approvals.md` has had no new lines since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-12-03

- **Decisions for João:**
  - **The plan is still stalled until you approve.** `approvals.md` has had no new lines since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-12-02

- **Decisions for João:**
  - **The plan is still stalled until you approve.** No `approvals.md` lines were added since 2026-11-26. Add `Approve | KB-030, KB-031` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Yours, not agent work:** KB-044 (NVDA spot check) and KB-045 (production image and backup drill).
- **Done:** none
- **Tested:** none (no task `Ready for test`)
- **Developed:** none (the only `Planned` task, KB-032, depends on KB-031, which is `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045, KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-11-30

- **Decisions for João:**
  - **The plan is stalled until you approve.** No `Planned` task can be developed now. Add `Approve | KB-030, KB-031` to `approvals.md` to resume them (KB-032 waits on KB-031). Other `Proposed` tasks you can approve: KB-046, KB-047, KB-048, KB-049.
  - **Unfilled answer:** the `Answer | KB-031` line of 2026-11-26 still has template placeholders (image build, app works, backup drill). Add a new line with the real values.
  - **Optional:** `prisma migrate reset --force` still needs your consent (Prisma's AI-safety guard). KB-042 has no migration, so nothing is waiting on it.
- **Done:** KB-042 (direct tests for `validateSessionToken`)
- **Tested:** KB-042 (Passed; build, lint, typecheck, unit/API and E2E all green, 64 E2E passed)
- **Developed:** KB-042 (whole cycle today; the tests found no bug and production code is unchanged)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044, KB-045 (both yours), KB-046, KB-047, KB-048, KB-049. No new proposals: the `Proposed` backlog is already large.
- **Rule violations found:** none
- **Next step:** nothing to develop until you approve tasks.

## 2026-11-27

- **Decisions for João:**
  - **Approve to resume:** still pending `Approve | KB-030, KB-031` (both `Proposed` after your Changes). KB-032 waits on KB-031. The 2026-11-26 `Answer | KB-031` line still has template placeholders; add a new line with the real values.
  - **Optional check:** the testers could not run `prisma migrate reset --force` (Prisma's AI-safety guard needs your consent). For KB-014 (new migration `add_labels`) they used `prisma migrate status` instead (11 migrations applied). Run the reset yourself if you want a clean-apply confirmation.
- **Done:** KB-014 (labels), KB-026 (velocity of recent sprints; milestone "Reports and history" reached)
- **Tested:** KB-014 (Passed), KB-026 (Passed)
- **Developed:** KB-014, KB-026 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-027, KB-030, KB-031, KB-044 to KB-049 (no new proposals: the backlog of `Proposed` tasks is already large). Ideas from the agents, not planned: filter the board by label; live label list and live velocity.
- **Rule violations found:** none
- **Next step:** KB-042 is the only `Planned` task left with its dependencies `Done`; it is developed next. Approving the `Proposed` tasks is what unblocks further work.

## 2026-11-26

- **Decisions for João:**
  - **Approve to resume:** KB-030 and KB-031 went back to `Proposed` after your Changes (a Change sends a task back for approval). Add `Approve | KB-030, KB-031` to `approvals.md` to resume them. KB-032 waits on KB-031.
  - **Unfilled answer:** your `Answer | KB-031` line of 2026-11-26 still has template placeholders ("Image build on Render: <ok / failed...>", "App works: <yes / problems...>", "Backup drill: <done / not done>"). They were not treated as results. Add a new `Answer | KB-031` line with the real values, or report them under KB-045.
  - The request to copy `railway-deploy.yml` into `.github/workflows/` is withdrawn (Render auto-deploys after CI).
- **Done:** KB-029 (two-browser collaboration suite), KB-043 (re-check the resource after a WebSocket join)
- **Tested:** KB-029 (Failed on flakiness, 1 in 90 runs; Passed on report 2), KB-043 (Passed)
- **Developed:** KB-029 (resumed; the flake was a real client bug, a stale board refetch undoing a newer card move, fixed with `mergeFetchedBoard`), KB-043
- **Planning:** applied your 2026-11-26 decisions; new tasks KB-044 to KB-049 (all `Proposed`)
- **Proposals awaiting approval:** KB-027 (waits for `@up201905892/ui` on npm), KB-030, KB-031, KB-044 (NVDA spot check, yours), KB-045 (image build and backup drill, yours), KB-046, KB-047, KB-048, KB-049
- **Rule violations found:** none (KB-030 and KB-031 going `Failed` → `Proposed` is explained in their histories)
- **Next step:** KB-014, KB-026 and KB-042 are `Planned` and get developed next. Minor, not planned: the sprint dialog holds focus briefly while closing, and `cardKey` has the same stale-overwrite exposure as the board query.

## 2026-11-25

- **Decisions for João:**
  - Still waiting on you (no new lines in `approvals.md`): **KB-030** (NVDA spot check) and **KB-031** (Docker image build and backup drill; copy `docs/deploy/railway-deploy.yml` to `.github/workflows/railway-deploy.yml`). Details in the 2026-11-23 entry. KB-032 waits on KB-031.
  - **KB-029 is paused `In development`.** The journey is written (`e2e/journeys/collaboration.spec.ts`, commit `6b38687`) but never ran green: the developer's environment had no PostgreSQL, while the tester's later had one. It needs a run with a database (`pnpm test:e2e -- e2e/journeys --repeat-each=10`, possible now that KB-041 is Done). No decision needed; the next run resumes it.
  - Optional (from KB-039, 2026-11-24): after a 404 on a card move, the announcement still ends with "It is back in To do." although the card is removed.
- **Done:** KB-041 (`pnpm test:e2e` forwards arguments)
- **Tested:** KB-041 (Passed)
- **Developed:** KB-041 (whole cycle today); KB-029 (blocked, still In development)
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` on npm)
- **Rule violations found:** none
- **Next step:** resume KB-029; then KB-043, KB-014, KB-026, KB-042.

## 2026-11-24

- **Decisions for João:**
  - Still waiting on you (no new lines in `approvals.md`): **KB-030** (NVDA spot check cannot run unattended) and **KB-031** (needs Docker for the image build and backup drill; also copy `docs/deploy/railway-deploy.yml` to `.github/workflows/railway-deploy.yml`). Details are in the 2026-11-23 entry. Both stay paused; KB-032 waits on KB-031.
  - Optional follow-up for the planner: after a 404 on a card move, the announcement still ends with "It is back in To do." although the card is removed (from KB-039). Say so in `approvals.md` if you want it planned.
- **Done:** KB-039 (tombstones in the live board cache), KB-040 (description length limit enforced in the shared document)
- **Tested:** KB-039 (Passed), KB-040 (Passed)
- **Developed:** KB-039, KB-040 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` on npm)
- **Rule violations found:** none
- **Next step:** KB-029 is now unblocked. KB-041, KB-043, KB-026, KB-014 and KB-042 are also `Planned`.

## 2026-11-23

- **Decisions for João:**
  - **KB-030 (accessibility audit) is Failed, report 1.** Everything automated passes (axe sweep, keyboard-only path, fixes F1 to F3), but the criterion "NVDA + Chrome spot check" cannot be done in the autonomous environment. Either run the check with the script in `docs/accessibility-audit.md` (open item O1) and record the result, or answer in `approvals.md` with a **Change** (for example, move the spot check to a João-owned follow-up) so the planner revises the criterion. The task stays paused until then.
  - **KB-031 (deploy preparation) is Failed, report 1.** Two criteria need Docker, which is denied in this environment: the image was never built (no size recorded) and the `pg_dump`/`pg_restore` drill was not run. Steps are in `docs/deployment.md` ("Verify the image locally"). Options: run them yourself and tell me, or **Change** the criteria so those items become a follow-up task for you. Paused until then.
  - **KB-031 workflow copy:** please copy `docs/deploy/railway-deploy.yml` to `.github/workflows/railway-deploy.yml`. It needs the `RAILWAY_TOKEN` secret, the `RAILWAY_SERVICE` variable and a `production` environment (optionally with required reviewers).
  - FYI: KB-031 adds `@fastify/helmet` and `@fastify/static`, and moves `prisma` to dependencies (the pre-deploy command runs its CLI in the image). Oversized bodies return 400 in the standard error format, not 413.
  - Optional follow-ups from KB-030: O2 (24 px target-size check, SC 2.5.8), O3 ("skip to column" shortcut), O4 (re-run the sweep after KB-027).
  - FYI: `prisma migrate reset --force` is still blocked by Prisma's consent guard in unattended runs.
- **Done:** none
- **Tested:** KB-030 (Failed: NVDA spot check not performed), KB-031 (Failed: image size not recorded, backup drill untested)
- **Developed:** KB-030, KB-031 (both Ready for test, then Failed on the items above)
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` on npm)
- **Rule violations found:** none
- **Next step:** KB-039, KB-040, KB-041, KB-043, KB-026, KB-014 and KB-042 are the next `Planned` tasks. KB-030 and KB-031 wait for your decision.

## 2026-11-20

- **Decisions for João:**
  - Optional: item (2) of the 2026-11-19 follow-ups (a "jump to card" / "Move to top/bottom" keyboard shortcut for long columns) was not planned because your answer named only (1) and (3). Say so in `approvals.md` if you want it.
  - FYI: the tester could not run `prisma migrate reset --force` (Prisma's AI-safety guard needs explicit user consent). KB-038 has no migration, so it was marked n.a.; it will matter for any task that adds a migration.
- **Done:** KB-037 (keep unsaved collaborative edits when the final flush fails), KB-038 (unassign cards when a member is demoted to viewer)
- **Tested:** KB-037 (Passed), KB-038 (Passed)
- **Developed:** KB-037, KB-038 (both went through the whole cycle today)
- **Planned from your decisions:** KB-041 (forward args through `pnpm test:e2e`), KB-042 (unit tests for `validateSessionToken`), KB-043 (re-check the room's resource on WebSocket join; also covers deleted cards)
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` on npm)
- **Rule violations found:** none
- **Next step:** KB-039, KB-040, KB-043, KB-041, KB-026, KB-014 are next; KB-029 unlocks once KB-039 is Done.

## 2026-11-19

- **Decisions for João:**
  - Optional follow-up tasks suggested by the agents (say in `approvals.md` if you want them planned): (1) the root `pnpm test:e2e` script does not forward arguments such as file filters or `--repeat-each` (workaround: `npx playwright test`); (2) a "jump to card" / "Move to top/bottom" shortcut for keyboard users in long columns; (3) `validateSessionToken` has no direct unit test (only route tests cover it).
  - FYI: KB-028 changed `validateSessionToken` to load session and user in one joined query (used by every authenticated request and the WebSocket upgrade). The tester found no regression. It also enabled the Prisma `relationJoins` preview feature and added `@tanstack/react-virtual`.
- **Done:** KB-028 (performance with 500+ cards), KB-035 (stabilise flaky E2E tests)
- **Tested:** KB-028 (Passed), KB-035 (Passed; 160/160 repeat runs)
- **Developed:** KB-028, KB-035 (both went through the whole cycle today). KB-035 also fixed a real bug: the "Picked up" announcement could be overwritten by a spurious "moved" announcement.
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` on npm)
- **Rule violations found:** none
- **Next step:** KB-037, KB-038, KB-039, KB-040, KB-026 and KB-014 are the next `Planned` tasks; KB-029 unlocks once KB-038 and KB-039 are Done.

## 2026-11-18

- **Decisions for João:**
  - Optional: a project deleted between room authorization and join is not re-checked (documented in ADR 0004 section 7, from KB-033). Say if you want a follow-up task.
  - Observation: the E2E test "the last owner cannot step down and a revoked link stops working" (`e2e/members.spec.ts`) was flaky once; KB-035 already covers stabilising it.
- **Done:** KB-025 (sprint burndown), KB-033 (close real-time sockets on access loss)
- **Tested:** KB-025 (Passed), KB-033 (Passed)
- **Developed:** KB-025, KB-033 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` on npm)
- **Rule violations found:** none
- **Next step:** KB-026, KB-035, KB-037, KB-038, KB-039, KB-040, KB-028 and KB-014 are the next `Planned` tasks.

## 2026-11-17

- **Decisions for João:**
  - The first finisher attempt for KB-023 reported that its shell commands were denied. A retry ran git without any denial, so no action is needed. The finisher's secret grep also could not run on `e2e/sprints.spec.ts`, so that one file was not checked.
  - Still open from 2026-11-16: check the first CI run on `develop` for the `add_sprints` migration on an empty database.
- **Done:** KB-023 (close a sprint), KB-024 (card activity history). Milestone: Sprints done (KB-022, KB-023).
- **Tested:** KB-023 (Passed; report 2 after a retest), KB-024 (Passed)
- **Developed:** KB-023, KB-024
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` on npm)
- **Rule violations found:** none. KB-023 was retested because KB-024 changed shared files after its first report, which was correct under the finisher's entry check.
- **Next step:** KB-025 (burndown), KB-026 (velocity), KB-033, KB-035, KB-037, KB-038, KB-039, KB-040, KB-028 and KB-014 are the next `Planned` tasks.

## 2026-11-16

- **Decisions for João:**
  - Please check the first CI run on `develop`: `prisma migrate reset --force` and creating scratch databases are blocked in autonomous mode, so the migration `add_sprints` (KB-022, with hand-written CHECKs and a partial unique index) was never replayed on an empty database here. CI starts from an empty database and will confirm it.
- **Done:** KB-021 (reconnection, offline edits, connection status), KB-022 (backlog and sprint planning)
- **Tested:** KB-021 (Passed), KB-022 (Passed; the tester added `sprints-db.test.ts` for the migration constraints)
- **Developed:** KB-021, KB-022 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` to be published on npm)
- **Rule violations found:** none. One housekeeping slip: the KB-021 test report was left staged and uncommitted by the tester; I committed it.
- **Next step:** KB-023 (close a sprint; should clear `sprintId` with `sprint_removed {reason: "sprint_closed"}`), KB-024, KB-033, KB-035, KB-037, KB-038, KB-039, KB-040 and KB-028 are the next `Planned` tasks.

## 2026-11-13

- **Decisions for João:** none. Your approvals of 2026-11-13 were applied (20 tasks `Planned`, KB-036 `Rejected`; D9, D10 and D11 answered as A).
  - Note: `prisma migrate reset --force` is blocked by the environment guard in autonomous mode; the tester skipped it on both reports (no pending migrations were reported, and neither task has a migration).
- **Done:** KB-034 (card versions bumped on respace), KB-020 (presence)
- **Tested:** KB-034 (Passed), KB-020 (Passed)
- **Developed:** KB-034, KB-020 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-027 only (waits for `@up201905892/ui` to be published on npm)
- **Rule violations found:** none
- **Next step:** KB-021, KB-022, KB-033, KB-035, KB-037, KB-038, KB-039, KB-040 and KB-024 are the next `Planned` tasks (KB-014 is Low priority).

## 2026-11-12

- **Decisions for João:**
  - **Still blocked: nothing is `Planned`, so there is nothing to develop, test or close.** No new lines in `approvals.md` since 2026-11-04. Suggested: `Approve | KB-034, KB-022, KB-037, KB-021, KB-024`.
  - Then, in order: KB-039, KB-033, KB-035, KB-040, KB-020, KB-028, KB-014 (Low).
  - Open questions, unchanged: D11 (`Answer | D11 | A`), D10 (`Answer | D10 | A` and `Approve | KB-038`), D9 (`Answer | D9 | A` and `Reject | KB-036`).
- **Done:** none
- **Tested:** none (nothing `Ready for test`)
- **Developed:** none
- **Proposals awaiting approval:** KB-014, KB-020 to KB-040 (no new proposals: the backlog already has more `Proposed` tasks than can be approved at once)
- **Rule violations found:** none
- **Next step:** wait for approvals; then develop KB-034 and the next approved task.

## 2026-11-11

- **Decisions for João:**
  - **Still blocked: nothing is `Planned`, so there is nothing to develop.** No new lines in `approvals.md` since 2026-11-04. Suggested: `Approve | KB-034, KB-022, KB-037, KB-021, KB-024`.
  - Then, in order: KB-039, KB-033, KB-035, KB-040, KB-020, KB-028, KB-014 (Low).
  - Open questions, unchanged from 2026-11-10: D11 (`Answer | D11 | A`), D10 (`Answer | D10 | A` and `Approve | KB-038`), D9 (`Answer | D9 | A` and `Reject | KB-036`).
- **Done:** none
- **Tested:** none (nothing `Ready for test`)
- **Developed:** none
- **Proposals awaiting approval:** KB-014, KB-020 to KB-040 (no new proposals: the backlog already has more `Proposed` tasks than can be approved at once)
- **Rule violations found:** none
- **Next step:** wait for approvals; then develop KB-034 and the next approved task.

## 2026-11-10

- **Decisions for João:**
  - **Nothing is `Planned` now, so the cycle has nothing to develop until you approve.** Suggested: `Approve | KB-034, KB-022, KB-037, KB-021, KB-024` (all dependencies Done; KB-034 fixes sibling order differing between clients).
  - Then, in order: KB-039, KB-033, KB-035, KB-040, KB-020, KB-028, KB-014 (Low).
  - **D11 (new):** deleting a column also hard-deletes its older soft-deleted cards and their history. Recommended A (accept and document for v1.0): `Answer | D11 | A`.
  - **D10 (open):** recommended `Answer | D10 | A` and `Approve | KB-038`.
  - **D9 (open):** recommended `Answer | D9 | A` and `Reject | KB-036`.
  - The earlier `Change | KB-018 | add dependency KB-034` suggestion no longer applies (KB-018 is Done).
  - FYI, sandbox: `prisma migrate reset --force` was blocked in autonomous mode again (testers confirmed no pending migrations instead).
- **Done:** KB-018 (live board updates), KB-019 (collaborative card description with Yjs)
- **Tested:** KB-018 (Passed; flaky `members.spec.ts:98` passed on retry), KB-019 (Passed)
- **Developed:** KB-018, KB-019 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-014, KB-020 to KB-040 (new: KB-039 tombstones in the live board cache, KB-040 enforce the description length limit in the shared document; several existing proposals amended with lessons from KB-018/KB-019)
- **Rule violations found:** none
- **Next step:** wait for approvals; then develop KB-034 and the next approved task.

## 2026-11-09

- **Decisions for João:**
  - **D10 (new):** should demoting a member to viewer unassign their cards? Recommended A (yes): `Answer | D10 | A` and `Approve | KB-038`. For B: `Answer | D10 | B` and `Change | KB-038 | option B`.
  - **D9 (still open):** `Answer | D9 | A` and `Reject | KB-036` (recommended), or `Answer | D9 | B` and `Approve | KB-036`.
  - **KB-018:** it can start without KB-034, but then cards whose position is respaced keep the same `version` and clients can disagree on order. Recommended: `Change | KB-018 | add dependency KB-034`.
  - Suggested approval (dependencies Done): `Approve | KB-034, KB-037, KB-033, KB-035, KB-024`.
  - FYI, sandbox: `prisma migrate reset` was blocked in autonomous mode (testers used `pnpm db:migrate` instead); a real SIGTERM against the server was not tested for KB-017.
- **Done:** KB-013 (card fields), KB-017 (Yjs persistence in PostgreSQL)
- **Tested:** KB-013 (Passed), KB-017 (Passed)
- **Developed:** KB-013, KB-017 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-014, KB-020 to KB-038 (new: KB-037 keep unsaved collaborative edits when the final flush fails, KB-038 unassign cards on demotion to viewer; KB-031 now also depends on KB-037)
- **Rule violations found:** none
- **Next step:** KB-018 and KB-019 are `Planned` with dependencies Done and will be developed next.

## 2026-11-06

- **Decisions for João:**
  - **D9:** which key picks up a card, and where "Move to…" lives. Recommended A (keep KB-015 as built): `Answer | D9 | A` and `Reject | KB-036`. For B: `Answer | D9 | B` and `Approve | KB-036`.
  - **KB-018:** the planner recommends adding KB-034 as a dependency: `Change | KB-018 | add dependency KB-034`.
  - Suggested approval: `Approve | KB-033 to KB-035` (dependencies are Done).
  - Open question: deleting a column also deletes its older soft-deleted cards and their history. Must that history be kept (matters for KB-024)?
  - FYI, sandbox: the finisher's secret-pattern scan was denied again (KB-015, KB-016), as were compound shell commands, `sed -i`, Python heredocs and `prisma migrate reset`. The planner had no shell, so I committed its changes.
  - FYI, flaky E2E: `move-cards.spec.ts:105` (KB-015) and the `members.spec.ts` owner locator; KB-035 covers both.
- **Done:** KB-015 (drag and drop and keyboard moving), KB-016 (WebSocket server with room authorization)
- **Tested:** KB-015 (Passed), KB-016 (Passed)
- **Developed:** KB-015, KB-016 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-014, KB-020 to KB-036 (new: KB-033 close sockets on logout/expiry/deletion, KB-034 bump card versions on respacing, KB-035 stabilise flaky E2E, KB-036 card actions menu, which waits for D9)
- **Rule violations found:** none
- **Next step:** KB-013 and KB-017 are `Planned` with dependencies Done and will be developed next.

## 2026-11-05

- **Decisions for João:**
  - Suggested next approval: `KB-014, KB-020 to KB-022` (the planner's recommendation). KB-027 also needs approval, but it is blocked until `@up201905892/ui` is published on npm.
  - FYI, sandbox: the finisher's secret-pattern scan was denied again (KB-011 and KB-012), as were compound shell commands, `sed -i`, `python3` heredocs and `prisma migrate reset`. The scans were replaced by the developer and tester records; both tasks added no env variables.
  - FYI, follow-ups: deleting a column also deletes its older soft-deleted cards and their events (matters for KB-024); the web bundle is about 620 kB (candidate for KB-028); the `e2e/members.spec.ts` "at least one owner" locator is flaky and should be scoped.
- **Done:** KB-011 (board and configurable columns), KB-012 (cards: create, view, edit, delete)
- **Tested:** KB-011 (Passed), KB-012 (Passed)
- **Developed:** KB-011 and KB-012 (both went through the whole cycle today)
- **Proposals awaiting approval:** KB-014, KB-020 to KB-032
- **Rule violations found:** none. João's 2026-11-04 approvals (KB-011 to KB-013, KB-015 to KB-019) and the answers on KB-007 and KB-008 were applied (decisions D7 and D8).
- **Next step:** KB-013, KB-015 and KB-016 are `Planned` with their dependencies Done; the daily limit of 2 tasks was reached, so they are next.

## 2026-11-04

- **Decisions for João:**
  - The cycle is idle again: no `Planned` tasks, so nothing was developed. Approve more tasks in `approvals.md`. Suggested line: `2026-11-04 | Approve | KB-011, KB-012, KB-015, KB-016, KB-017` (KB-011 and KB-016 are unblocked now).
  - Still open from earlier logs: confirm the project key is fixed after creation (KB-008) and the role matrix in ADR 0003.
- **Done:** none
- **Tested:** none
- **Developed:** none
- **Proposals awaiting approval:** KB-011 to KB-032 (no new proposals; the whole backlog is already proposed, so the planner was not called)
- **Rule violations found:** none. `approvals.md` has no new lines, and the working tree was clean.
- **Next step:** develop KB-011 and KB-016 as soon as they are approved.

## 2026-11-03

- **Decisions for João:**
  - The cycle is idle: no `Planned` tasks are left, so nothing was developed. Approve more tasks in `approvals.md`. Suggested line: `2026-11-03 | Approve | KB-011, KB-012, KB-015, KB-016, KB-017` (KB-011 and KB-016 are unblocked now).
  - Still open from earlier logs: confirm the project key is fixed after creation (KB-008) and the role matrix in ADR 0003.
- **Done:** none
- **Tested:** none
- **Developed:** none
- **Proposals awaiting approval:** KB-011 to KB-032 (no new proposals; the whole backlog is already proposed, so the planner was not called)
- **Rule violations found:** none. `approvals.md` has no new lines, and the working tree was clean.
- **Next step:** develop KB-011 and KB-016 as soon as they are approved.

## 2026-11-02

- **Decisions for João:**
  - Approve more tasks: nothing is developable now. Suggested line: `2026-11-02 | Approve | KB-011, KB-012, KB-015, KB-016, KB-017` (KB-011 and KB-016 are unblocked; KB-009 is Done). The earlier suggestion (`KB-011 to KB-013, KB-015 to KB-017`) also still stands.
  - Raising KB-009 to High is now moot (it is Done).
  - Still open from 2026-10-30: confirm the project key is fixed after creation, and confirm the role matrix in ADR 0003 (item 9 now covers invites and members).
  - FYI: when two owners demote each other at the same time, the loser gets `403` (no longer allowed to manage members) rather than `409`; one owner always remains.
  - FYI: the finisher's `git add`/`git commit` and secret-pattern scan were denied by the sandbox. The orchestrator made the commit; the secret scan for KB-009 was not run. The testers still cannot run `prisma migrate reset` (Prisma guard), so the tables were built from the migrations.
- **Done:** KB-009 (milestone "Authentication and workspaces" reached)
- **Tested:** KB-009 (Passed; 29 E2E, shared 104, web 94, api 185)
- **Developed:** KB-009 (invite links with hashed tokens, members and roles, last-owner rule with row locking)
- **Proposals awaiting approval:** KB-011 to KB-032 (no new proposals; the whole backlog is already proposed, so the planner was not called)
- **Rule violations found:** none
- **Next step:** develop the next tasks as soon as KB-011 and KB-016 (and others) are approved.

## 2026-10-30

- **Decisions for João:**
  - Approve more tasks: after KB-009 the cycle has nothing left to develop. KB-011 (Board and columns) is now unblocked (KB-008 and KB-010 are Done). Suggested line: `2026-10-30 | Approve | KB-011, KB-012, KB-015`, and add `KB-016, KB-017` if KB-009 is done by then. The first line from the previous log (`KB-011 to KB-013, KB-015 to KB-017`) still stands.
  - Still open from yesterday: raise KB-009 from Medium to High (it blocks KB-016); answer with `Change`.
  - Confirm that the project key is fixed after creation (`PATCH` accepts only `name`, because card IDs will be built from the key in KB-012). Say so with `Change` on KB-008 if key edits are wanted.
  - Confirm the role matrix chosen in KB-007 (ADR 0003): members can edit cards and manage columns, labels, sprints and projects; deleting a project, managing members and renaming or deleting the workspace are owner-only.
  - FYI: project delete's typed-name confirmation is UI-only (no body on `DELETE /api/projects/:pid`), as the task specified.
- **Done:** KB-007, KB-008
- **Tested:** KB-007 (Passed; 5 edge-case tests added), KB-008 (Passed)
- **Developed:** KB-007 (workspaces, memberships, authorization policy, ADR 0003), KB-008 (projects, project resolver in the policy)
- **Proposals awaiting approval:** KB-011 to KB-032 (no new proposals; the whole backlog is already proposed, so the planner was not called)
- **Rule violations found:** none. The KB-007 history was missing the tester steps; the finisher added them as new history lines. The testers could not run `prisma migrate reset` (blocked by Prisma's guard in unattended runs) and the finisher could not run a secret scan for KB-007; the tables were built from the migrations and CI covers an empty database.
- **Next step:** develop KB-009 (invite links, members and roles; it must add the last-owner rule). After that nothing is developable until more tasks are approved.

## 2026-10-29

- **Decisions for João:**
  - Approve more tasks so work is not starved. Only KB-007 can start tomorrow (KB-008 and KB-009 wait behind it). Suggested line: `2026-10-29 | Approve | KB-011 to KB-013, KB-015 to KB-017`.
  - Raise KB-009 from Medium to High? It now blocks KB-016 (High, critical path). The planner added KB-009 as a dependency of KB-016 and did not change the priority of an already `Planned` task. Answer with `Change`.
  - Optional: a small S task for a `packages/shared` watch mode in `pnpm dev` and the placeholder `app_meta` table; `/health` is still not proxied by Vite.
- **Done:** KB-005, KB-006
- **Tested:** KB-005 (Passed; 9 edge-case tests added), KB-006 (Passed; 9 open-redirect edge-case tests added)
- **Developed:** KB-005 (account and cookie-session auth, ADR 0002, `@node-rs/argon2`), KB-006 (sign-up, log-in, log-out UI and protected routes)
- **Proposals awaiting approval:** KB-011 to KB-032 (KB-027 also waits for `@up201905892/ui` on npm)
- **Applied decisions:** KB-005 to KB-009 approved; D5 (hybrid Yjs/REST) and D6 (no email in v1.0) decided. KB-011 and KB-012 specs aligned with D5; ADR 0001 section 7 is still marked provisional, and KB-011 includes updating it.
- **Rule violations found:** none. The KB-007/KB-008 index rows were joined on one line; the planner fixed them. KB-031 gained the `trustProxy` and argon2 warm-up follow-ups.
- **Next step:** develop KB-007 (workspaces and the authorization policy), then KB-008 and KB-009.

## 2026-10-28

- **Decisions for João:**
  - Approve the next tasks in `approvals.md` (e.g. `Approve | KB-005 to KB-009`). No task is `Planned` now, so tomorrow's run has nothing to develop until you approve.
  - Answer D5 (scope of Yjs authority). KB-010 was approved before D5 was answered, so ADR `0001` section 7 is provisional (assumes text and presence in Yjs, structured data through REST with PostgreSQL as authority). If you choose the alternative, ADR sections 3, 5 and 6 and tasks KB-012 to KB-016, KB-018, KB-021, KB-022 and KB-024 need revising. Also answer D6 (email in v1.0).
  - Still open: optional local `prisma migrate reset` / `pnpm db:up`/`db:down` check, the placeholder `app_meta` table, and whether `/health` should move under `/api`.
  - Planner suggestions for KB-011/KB-012: use `COLLATE "C"` on position columns; KB-015 must implement the stale-neighbour rule from the ADR.
- **Done:** KB-010
- **Tested:** KB-010 (Passed; the tester added 3 edge-case tests)
- **Developed:** KB-010 (Ready for test)
- **Proposals awaiting approval:** KB-005 to KB-009, KB-011 to KB-032 (no new proposals; the backlog is already fully proposed, so the planner was not called)
- **Rule violations found:** none. The finisher could not run its secret-pattern scan (sandbox denied it); the commit only added ordering code, tests, the ADR and the `fast-check` dev dependency.
- **Next step:** develop KB-005 and KB-006 once approved.

## 2026-10-27

- **Decisions for João:**
  - Approve the next tasks in `approvals.md` (e.g. `Approve | KB-005 to KB-009`). Only KB-010 is `Planned` now, so tomorrow's run will only have KB-010 to develop. KB-005 and KB-006 are the next on the critical path.
  - Answer D5 (scope of Yjs authority) and D6 (email in v1.0) in "Technical decisions" of `01-planning.md`. D5 must be answered before KB-010 and KB-012 are approved.
  - Open from yesterday: optional local `prisma migrate reset` / `pnpm db:up`/`db:down` check, and confirm the placeholder `app_meta` table from KB-002.
  - Planner suggestion: `/health` is not under `/api`, so the Vite dev proxy does not forward it. Decide whether it should move under `/api` (relevant for KB-031).
- **Done:** KB-003, KB-004 (Foundations milestone: KB-001 to KB-004 complete)
- **Tested:** KB-003 (report 1 Failed: `healthResponseSchema` was not in `packages/shared`; report 2 Passed), KB-004 (Passed)
- **Developed:** KB-003 (two iterations), KB-004
- **Proposals awaiting approval:** KB-005 to KB-032 (no new proposals; the whole backlog is already proposed, so the planner was not called)
- **Rule violations found:** none. The finisher could not run `git add`/`git commit` for KB-004; the orchestrator committed its docs as `1a11763`.
- **Next step:** develop KB-010 once approvals for KB-005 onwards arrive.

## 2026-10-26

- **Decisions for João:**
  - Approve the next tasks in `approvals.md` (e.g. `Approve | KB-005 to KB-009`). Only KB-003, KB-004 and KB-010 are `Planned`, so the backlog runs dry in about two days. KB-005 depends on KB-002 and KB-003.
  - Answer D5 (scope of Yjs authority) and D6 (email in v1.0) in "Technical decisions" of `01-planning.md`. D5 must be answered before KB-010 and KB-012 are approved.
  - Optional: run `prisma migrate reset` once locally and `pnpm db:up`/`db:down`. The tester could not run them in CI (no Docker, Prisma blocks reset for agents). KB-002 was closed without them.
  - KB-002 added a placeholder `app_meta` table so the `init` migration is not empty. Confirm it or ask the planner to replace it.
- **Done:** KB-001, KB-002
- **Tested:** KB-001 (Passed), KB-002 (Passed)
- **Developed:** KB-001, KB-002 (both went through the full cycle today)
- **Proposals awaiting approval:** KB-005 to KB-032 (no new proposals; the backlog is already fully proposed)
- **Rule violations found:** none. The finisher could not run `git commit` (denied); the orchestrator committed its docs as `dcc37b4`.
- **Next step:** develop KB-003, then KB-004 and KB-010, once the plan is topped up.
