# Soccer v10 — coordinator verification — Tue 8 Dec 2026 ~20:50 WIB

## Game commit (SUBMIT THIS): 2430b928f946ca80dfabe68aa764a01ca11a2952
- Main + master, verified on GitHub via API. Anchor e108d01a, round 34643842, wallet BJ7NW.
- Fixes 72846b1c: proof screen now highlights the halftime fork choice (4-4-2), not the post-switch shape (5-3-2). Shot 3 re-captured; shots 1/2/4 byte-identical.
- Fix agent (2c2f3b74) errored on delivery (output token cap) after completing + pushing the fix; the coordinator re-verified everything below independently.

## Verification (coordinator, fresh kit 162)
- Kit check with transcripts: 15 passed, 0 failed, 8 skipped, 3 at submission. thinking_reproduces 99.3% (2049/2062 authored, 0 copied/pasted; entrypoint main.ts 17 authored lines). thinking_fresh SKIP/note only (same as v4–v9).
- Run-gate 2x as nobody: PASS, dossier 1,097,481 B, sha256 bbd2831fcba08a07bac98dc56d7ee89371abca4227fbb5e9bdab28036f0f5fa6 — byte-identical both runs (third independent nobody run confirms the same hash; dossier embeds all 4 screenshots byte-identical, incl. the new shot 3).
- Eye-check (coordinator, all 4 shots full-size): PASS. Shot 3 fork now ▶ 4-4-2 BALANCED, switch line 4-4-2 → 5-3-2; all other numbers hand-verified (37/46 = 80%, 7 shot-map dots, VAR 63'/71', 10:57 LEFT, stamina HIG 73 · DUN 74).
- Bundle: dev/transcripts-soccer.tar.gz, 1,027,310 B, sha256 2b0a0393415299af6b2c79a4ee414f612527c8cf13adde5a6c71b212f960c75b. 8 sessions (v10 builder adabe916, v6 builder e0662df8 as lineage, fix agent 2c2f3b74, coordinator + parents). Model flag: ipnext/avocado-5.17-v2, provider meta (DB-verified; the builders' "Muse Spark 1.3" label is the runtime label, wrong per the v9 precedent). Jerouter never called in this build.

## Screenshots (1280x720)
- 01-cover.png 231,421 B 94368f080a1e15a909d961d15e8b603e625aa5a6bfd52c71482682d17b75286d
- 02-offside.png 201,490 B da5be5d0b5a59ae4aeb3fad7b605b52bc8126e6a632c8c2d8aefde4396baeb67
- 03-proof.png 175,594 B ad1e3e6effcbdd6a41a8629ee10ef53a47ca1f3a2227338670ce16aa1c68b344
- 04-fulltime.png 132,997 B 00dd3d64f74dbc253727da75cb4cf79bb211e7f9d02c36ed757dd2e21682440c

## Not done here
- No gate/duel, no submit, no chat message, no fee, no sign-in code. Gate vs live v6 (bar ≥0.65) and submit are the parent/Bounty's job. Do NOT submit from the PC.
