# agents-baseline-shell-powershell.md — PowerShell shell composition

## Shell command composition (PowerShell)

- **Engine gate — mandatory, before the first command.** Establish the edition
  with `$PSVersionTable.PSEdition`: `Core` is PowerShell 7.x (`pwsh`),
  `Desktop` is Windows PowerShell 5.1. Confirm it with
  `(Get-Process -Id $PID).Path` when the two disagree with expectation. State the
  edition in your first status line whenever PowerShell is the shell. Until
  `Core` is confirmed, every 7-only construct below is **unavailable**; once
  `Desktop` is confirmed, the portable subset below is **mandatory**, not a
  preference.
- **UTF-8 is the invariant — never pipe non-ASCII into a native command, on any
  edition.** This rule does not branch on the engine. 5.1 encodes
  native-command pipes with `$OutputEncoding`, which defaults to
  `System.Text.ASCIIEncoding`, so an em dash or any other non-ASCII character
  silently becomes `?` (this is exactly what corrupted an earlier commit
  subject). Write the text to a UTF-8 **no-BOM** file and pass the path —
  `[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($false)))`
  then `git commit -F <file>`. Never `... | git commit -F -` with non-ASCII, and
  never rely on 7.x's UTF-8 default to make piping safe: the portable form is the
  only one that cannot be violated by an engine change mid-project.
  **`-Encoding utf8` is not a no-BOM guarantee** — the editions disagree on the
  BOM: on 5.1 `-Encoding utf8` writes a UTF-8 **BOM**, on 7.x it writes UTF-8
  with no BOM. Pass `-Encoding utf8` only for content whose reader tolerates a
  BOM, and use the `WriteAllText` form above whenever a BOM changes behaviour —
  commit messages passed to `git commit -F <file>`, any file whose first line is
  compared, and any reader that rejects a BOM outright. A BOM in a commit subject
  survives into `git log` and breaks `--grep '^<verb>:'`.
- **There are no heredocs.** Bash-style `<<'EOF'` is a parse error on both
  editions, so `git commit -F - <<'EOF'` never reaches `git` at all. Use a
  single-quoted here-string — `@'` … `'@` with the closing marker at column 0 —
  or, preferably, the no-BOM file form above passed as `-F <file>`. A
  here-string piped into a native command is still subject to the UTF-8 pipe
  rule: non-ASCII can be mangled in transit.
- **Chaining — `&&` / `||` are 7.x only.** They are valid operators on
  PowerShell 7.0+ and a syntax error on 5.1. Use them **only** after the engine
  gate confirmed `Core`. The portable default (works on both) is `;` plus an
  explicit exit-code check: `<cmd1>; if ($LASTEXITCODE -eq 0) { <cmd2> }`.
  Note `;` runs each statement regardless of the previous exit code, unlike
  `&&`. The same gate applies to ternary, `??` and `?.`. **Prefer separate shell
  calls per command** so each call's success or failure is individually
  observable and easier to debug.
- **Bash-only commands are not PowerShell commands.** `test`, `head`, `tail`,
  `grep`, `which`, `export`, `touch`, `wc`, `sed`, `awk`, `xargs`, `env` and
  `sudo` do not exist as PowerShell commands. Use the PowerShell equivalent
  (`Select-String` for `grep`, `Test-Path` for `test`, `Get-Content -TotalCount`
  for `head`), or run the command through Git Bash where the harness offers one.
  The shell guards deny them in command position on PowerShell-family shells.
- **`pwsh`-first is the harness default, but it can silently lose to 5.1.**
  The launchers resolve this themselves (`where pwsh`) and print
  `[shim] pwsh not found — using Windows PowerShell 5.1` to stderr on fallback,
  so a shim always tells you which engine ran. A harness shell tool does **not**
  announce a fallback the same way, and one specific install shape defeats its
  detection: a **Microsoft Store / MSIX** `pwsh` puts only a 0-byte
  app-execution alias at `%LOCALAPPDATA%\Microsoft\WindowsApps\pwsh.exe`, and a
  Node `existsSync`/`statSync` on that reparse point throws `EACCES`, which the
  harness reads as "not present". It then probes
  `%ProgramFiles%\PowerShell\7\pwsh.exe` — a path a Store install never creates —
  and falls back to 5.1 even though 7.x is installed and `pwsh` runs fine from
  an interactive prompt. Treat "7.x is installed" and "7.x is reachable" as two
  different claims, and verify the second with the engine gate above.
  Remediation: install the machine-wide MSI (which lands in
  `%ProgramFiles%\PowerShell\7\`) or otherwise ensure a **real** `pwsh.exe` sits
  in a `PATH` directory, then restart the session.
- **Opting into 7.x from a 5.1 host:** `pwsh -NoProfile -Command '<command>'`.
  This runs that one command on 7.x without restarting your shell — use it when
  a 7-only construct is genuinely worth it, and label the command as 7.x-targeted.
- **Git workflow shell choice — Git Bash or PowerShell 7, never cmd.** Run git
  workflows through Git Bash where the harness offers a bash tool; otherwise
  through PowerShell 7 — either the opt-in `pwsh -NoProfile -Command` form above
  or a session restart onto 7.x. Never cmd: no `cmd /c`, `cmd.exe`, or
  `%COMSPEC%` may invoke git, because cmd mangles quoting and has no heredoc. On a
  5.1-only host (the `D1`-protected case) apply the portable subset mandated above
  and prefer moving git work to Git Bash.
- **After installing `pwsh`, restart the harness session.** Shell discovery runs
  once per process (`cachedExecutable`), so a harness shell tool can keep
  reporting 5.1 for the whole session even though `pwsh` is on `PATH`. Restart
  the session, then confirm with
  `pwsh -NoProfile -Command '$PSVersionTable.PSVersion.ToString()'` and by
  re-checking `$PSVersionTable` in the harness's own shell tool.

**Verification and encoding traps (both editions):**

- **BOM detection is byte-level.** `StartsWith([char]0xFEFF)` returns true for
  every string because U+FEFF is ignorable in the default comparison. Test the
  first bytes of the file instead (`[System.IO.File]::ReadAllBytes($p)[0..2]`
  against `0xEF,0xBB,0xBF`), never the decoded string.
- **5.1 `ConvertTo-Json` emits non-ASCII literally**, not `\u`-escaped, into
  UTF-8. A raw-byte assertion must expect the literal character; do not assert
  an escape form.
- **`Select-String` with multiple `-Pattern` values counts matching LINES**, not
  per-pattern hits, and matches case-insensitively by default. Assert per token
  with separate Expected counts, or pass `-CaseSensitive`.
- **ConsoleHost wraps `Write-Error` text mid-word** at the pipe width. Collapse
  whitespace (`-replace '\s+', ' '`) before matching captured stderr/stdout.
- **Never `Out-File` for UTF-8 on 5.1** (it writes a BOM there). Write no-BOM
  with `[System.IO.File]::WriteAllText($p, $s, (New-Object System.Text.UTF8Encoding($false)))`.

**The shell guards deny each shape above and cite this section in their reason:**
`&&` and `||` on 5.1, heredocs (no bash `<<`), the reserved `<` operator, the
bash-only command list, and the git-usage shapes (cmd-invoked git on every shell;
heredoc-into-git and non-ASCII piped into git on PowerShell-family shells).
