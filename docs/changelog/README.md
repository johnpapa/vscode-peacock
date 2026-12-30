# Change Log

All notable changes to the code will be documented in this file.

## Unreleased

### Fixes

- Fixed Peacock removing your own title bar, status bar and activity bar colors when no Peacock color is set ([#836](https://github.com/johnpapa/vscode-peacock/pull/836)). This happened when a workspace opened and when a Peacock setting changed
- Fixed Peacock skipping the backup of your own colors when `peacock.color` was added to the workspace settings by hand ([#836](https://github.com/johnpapa/vscode-peacock/pull/836))
- Fixed Peacock ignoring settings changes until the window reloads after it couldn't write to the settings at startup ([#836](https://github.com/johnpapa/vscode-peacock/pull/836))
- Fixed the Live Share color commands removing your own colors when no session was running ([#837](https://github.com/johnpapa/vscode-peacock/pull/837)). They now put the workspace back as it was after the preview
- Fixed the end of a Live Share session undoing changes you made during it ([#837](https://github.com/johnpapa/vscode-peacock/pull/837)). Peacock now goes back to the current Peacock color, or to your own colors if there is none, and leaves other colors alone
- Fixed the Live Share color going away when a Peacock setting changed during a session, and staying on after a session that Live Share reported twice ([#837](https://github.com/johnpapa/vscode-peacock/pull/837))
- Fixed the previewed color staying on when a Live Share color command was canceled during a session, and the error the command could show after one ([#837](https://github.com/johnpapa/vscode-peacock/pull/837))
- Fixed a settings change sometimes bringing back a Peacock color that was just reset ([#837](https://github.com/johnpapa/vscode-peacock/pull/837))
- Fixed remote windows losing their color after a settings change when `peacock.color` is set and `peacock.remoteColor` isn't ([#838](https://github.com/johnpapa/vscode-peacock/pull/838)). The status bar, Darken, Lighten and the other commands now use `peacock.color` there too
- Fixed pressing Esc in Change to a Favorite Color saving the color from the user settings in the workspace settings, and removing your own colors when no Peacock color is set ([#838](https://github.com/johnpapa/vscode-peacock/pull/838))
- Fixed Reset Workspace Colors deleting the Live Share colors from your user settings, which affected every workspace ([#839](https://github.com/johnpapa/vscode-peacock/pull/839)). Remove All Global and Workspace Colors still removes them
- Fixed the side bar color staying after a reset, with no command to remove it ([#839](https://github.com/johnpapa/vscode-peacock/pull/839)). A side bar color you set yourself stays
- Fixed the status bar showing the old color after a reset ([#839](https://github.com/johnpapa/vscode-peacock/pull/839))
- Fixed Surprise Me freezing every extension in the window when all your favorites have the current color ([#840](https://github.com/johnpapa/vscode-peacock/pull/840))
- Fixed one bad favorite, or `peacock.excludedSettings` set to something other than a list, stopping Peacock ([#840](https://github.com/johnpapa/vscode-peacock/pull/840)). Peacock skips a favorite without a valid color and leaves it in your settings
- Fixed the starter favorites coming back after you emptied the list ([#840](https://github.com/johnpapa/vscode-peacock/pull/840))
- Fixed favorites with `->` in the name not working, and removing the colors when highlighted ([#840](https://github.com/johnpapa/vscode-peacock/pull/840))
- Fixed quick color changes undoing each other, such as pressing Darken twice ([#840](https://github.com/johnpapa/vscode-peacock/pull/840)). Peacock now makes one color change at a time
- Fixed the custom color picker rejecting formats the guide lists, such as `ff0000`, `#8b2c` and `rgb 255 0 0` ([#841](https://github.com/johnpapa/vscode-peacock/pull/841)). The color well now follows typed color names too
- Fixed Apply staying off in the custom color picker after typing a color name quickly ([#841](https://github.com/johnpapa/vscode-peacock/pull/841))
- Fixed the custom color picker doing nothing when the settings can't be written ([#841](https://github.com/johnpapa/vscode-peacock/pull/841)). It now shows the error and closes
- Fixed the custom color picker bringing an old color back when two were open, or when you pressed Esc right after Apply ([#841](https://github.com/johnpapa/vscode-peacock/pull/841)). Opening a second picker now closes the first
- Fixed canceling the custom color picker removing your own colors when no Peacock color is set ([#841](https://github.com/johnpapa/vscode-peacock/pull/841))
- Fixed canceling a color preview bringing an old color back after a reset or the end of a Live Share session ([#841](https://github.com/johnpapa/vscode-peacock/pull/841))
- Fixed hard-to-read text on the remote indicator in the status bar ([#844](https://github.com/johnpapa/vscode-peacock/pull/844))
- Fixed dark text that couldn't be seen in the Command Center with VS Code's default dark theme ([#844](https://github.com/johnpapa/vscode-peacock/pull/844)). Peacock now colors its background too

### Docs

- The agent guide now covers how to judge issues and pull requests, and who merges what ([#834](https://github.com/johnpapa/vscode-peacock/pull/834))
- The agent guide now says each rule once, and its steps for changelogs and releases match how the repository works ([#835](https://github.com/johnpapa/vscode-peacock/pull/835))
- Fixed links from the changelog to the guide, which gave a 404 on the docs site ([#842](https://github.com/johnpapa/vscode-peacock/pull/842)). The link tests now serve the docs from the same path as the published site
- Fixed the settings table in the guide: it swapped the Live Share host and guest colors, and named `peacock.darkForegroundColor` and `peacock.lightForegroundColor` wrong ([#842](https://github.com/johnpapa/vscode-peacock/pull/842))

### Infrastructure

- The Publish workflow now adds the git tag and the GitHub release, with notes from this changelog, once the Marketplace accepts a version ([#829](https://github.com/johnpapa/vscode-peacock/issues/829))
- The Publish workflow now shows the version in the names of its jobs, so it's easy to check before approving ([#832](https://github.com/johnpapa/vscode-peacock/issues/832))
- The docs workflow now lets only the deploy job publish pages, a docs pull request can no longer cancel a waiting deploy from `main`, and the link checker is pinned to a commit ([#842](https://github.com/johnpapa/vscode-peacock/pull/842))

### Tests

- Removed tests that repeated others or couldn't fail, fixed tests that didn't check what their name said, and added tests for settings and commands that had none ([#843](https://github.com/johnpapa/vscode-peacock/pull/843))

## 4.5.2 (2026-12-28)

### Fixes

- Fixed Peacock never saving a copy of the colors a workspace already had ([#827](https://github.com/johnpapa/vscode-peacock/issues/827)). VS Code refused the write because `peacock.colorCustomizationsBackup` wasn't declared as a setting, and Peacock marked the backup as done anyway, for every workspace at once. Each workspace now gets its own backup before Peacock first changes its colors, and Peacock leaves the colors alone if the backup can't be saved. Workspaces Peacock already colored are left alone. Thanks to [@Chandra-Prakash-TS](https://github.com/Chandra-Prakash-TS) for the fix
- Fixed Peacock failing to start when `peacock.favoriteColors` is set to something other than a list, such as a string or `null` ([#808](https://github.com/johnpapa/vscode-peacock/issues/808)). Peacock now treats it as having no favorites and leaves the setting as it is, so you can fix it. The commands that save favorites say why they did nothing
- Fixed the active activity bar icon being unreadable on some Peacock colors under VS Code's Modern UI ([#785](https://github.com/johnpapa/vscode-peacock/issues/785), related to [#652](https://github.com/johnpapa/vscode-peacock/issues/652)). Modern UI draws the active icon with its own `modernActivityBarItem.activeForeground` token, which Peacock never set, so the theme's fixed color (for example a near-white icon on a light Peacock bar) could apply. Peacock now writes it, respecting `keepForegroundColor`

### Docs

- Added 21 people with merged pull requests to the contributors list in the README ([#805](https://github.com/johnpapa/vscode-peacock/issues/805))
- The bug report, feature request, and pull request templates now ask for before and after pictures when a change is visual. The pull request template also moved to `.github/pull_request_template.md`, so GitHub fills it in on new pull requests ([#801](https://github.com/johnpapa/vscode-peacock/pull/801))
- The guide now explains what stays behind after [uninstalling Peacock](../guide/README.md#uninstalling) and how to clean it up ([#823](https://github.com/johnpapa/vscode-peacock/issues/823))

### Infrastructure

- Added a Publish workflow that packages the extension and, once the maintainer starts and approves it, publishes it to the Marketplace without a token ([#804](https://github.com/johnpapa/vscode-peacock/pull/804))
- Bumped `morgan` from 1.12.0 to 1.12.1 ([#779](https://github.com/johnpapa/vscode-peacock/pull/779))
- Bumped `serialize-javascript` from 7.1.1 to 7.1.2 ([#781](https://github.com/johnpapa/vscode-peacock/pull/781))
- Bumped `source-map-js` from 1.2.1 to 1.2.2 ([#782](https://github.com/johnpapa/vscode-peacock/pull/782))
- Bumped `brace-expansion` from 5.0.9 to 5.0.12 and from 1.1.18 to 1.1.21 ([#783](https://github.com/johnpapa/vscode-peacock/pull/783))
- Bumped `fast-uri` from 3.1.7 to 3.1.9 ([#790](https://github.com/johnpapa/vscode-peacock/pull/790))
- Bumped `cross-spawn` from 7.0.6 to 7.1.2 ([#794](https://github.com/johnpapa/vscode-peacock/pull/794))
- Bumped `terser` from 5.51.2 to 5.51.4 ([#795](https://github.com/johnpapa/vscode-peacock/pull/795))
- Bumped `vite` from 8.2.2 to 8.4.5 ([#797](https://github.com/johnpapa/vscode-peacock/pull/797))
- Bumped `dorny/paths-filter`, the CI step that detects docs-only changes, from v3 to v4 ([#772](https://github.com/johnpapa/vscode-peacock/pull/772))
- Bumped `serve` from 14.2.6 to 14.2.8 and `compression` from 1.8.1 to 1.8.2 ([#798](https://github.com/johnpapa/vscode-peacock/pull/798))
- Bumped `serialize-javascript` from 7.1.2 to 7.1.6 ([#800](https://github.com/johnpapa/vscode-peacock/pull/800))
- The docs link check now skips `brandcolors.net`, which timed out twice in a row on [#755](https://github.com/johnpapa/vscode-peacock/pull/755), so a slow outside site can't fail an unrelated docs PR ([#803](https://github.com/johnpapa/vscode-peacock/pull/803))
- Bumped 10 development dependencies: `@playwright/test` to 1.66.1, `@types/sinon` to 22.0.2, `@vitest/coverage-v8` and `vitest` to 5.1.2, `eslint` to 10.17.0, `eslint-config-prettier` to 10.2.0, `mocha` to 12.0.3, `typescript-eslint` to 8.76.0, `webpack` to 5.114.1 and `webpack-cli` to 7.3.3 ([#810](https://github.com/johnpapa/vscode-peacock/pull/810))

### Tests

- Fixed a timing-sensitive Custom Color Picker test that could fail on a slow CI machine. The tests now wait for the previewed color to be applied instead of waiting a fixed time, and restore their stubs after every test, so one failure no longer makes later tests fail too ([#802](https://github.com/johnpapa/vscode-peacock/pull/802))

## 4.5.1 (2026-09-29)

### Fixes

- Fixed the [Custom Color Picker](../guide/README.md#custom-color-picker) slowing VS Code down while dragging the color well ([#776](https://github.com/johnpapa/vscode-peacock/issues/776)). Dragging the well fires an `input` event on essentially every pixel of movement, and each one used to call `applyColor()` -- a read-modify-write of `workbench.colorCustomizations` in `settings.json` plus a full workbench theme re-render. Previewing now debounces that write, so an entire drag gesture collapses into a single write once the cursor settles (150ms) instead of one write per event. The picker's own title-bar contrast swatch still updates instantly on every event (a cheap in-memory computation), your real title bar/status bar still update live a fraction of a second after you stop moving, and **Apply** still commits the final color immediately without waiting out the debounce.

### Infrastructure

- Shrunk the published VSIX from **841 KB to 67 KB** (a 92% reduction) by excluding files that were never needed at runtime. `resources/hero.png`, `resources/modern-ui-classic.png`, `resources/modern-ui-modern.png`, and `resources/peacock-icon-small.png` accounted for ~838 KB of that, but every one of them is referenced from `README.md` by an absolute `raw.githubusercontent.com` URL -- so the Marketplace and the VS Code extension pane have always rendered them straight from GitHub, never from the package. Only `resources/peacock-icon.png` is genuinely required (it backs `package.json`'s `icon` field) and it still ships. `AGENTS.md` and `.mcp.json` were also leaking in as dev-only tooling config. `scripts/check-vsix-contents.js` now treats `AGENTS.md` and `.mcp.json` as disallowed filenames, and its size ceiling drops from 2048 KB to 256 KB, so a future regression of this kind fails CI instead of silently shipping ([#780](https://github.com/johnpapa/vscode-peacock/pull/780))
- Routed all three of the Custom Color Picker's `applyColor()` calls -- the debounced preview, **Apply**, and **Cancel**/panel-close -- through a single shared serializer. Debouncing moved the preview's write off the picker's existing message queue and onto a timer, so a debounced write that had already fired could still be in flight when the user committed or canceled; the two overlapping `workbench.colorCustomizations` read-modify-writes could then land out of order, clobbering the committed color or leaving a canceled one applied. Serializing restores the guarantee that the last write requested is the last one written ([#777](https://github.com/johnpapa/vscode-peacock/pull/777))
- Fixed **Cancel** (and closing the panel) not reverting an already-applied preview when the picker was opened with no color previously set (`startingColor === ''`) -- the revert now always calls `applyColor(startingColor)` and relies on its existing empty-string handling to unapply, instead of skipping the call whenever `startingColor` was falsy ([#777](https://github.com/johnpapa/vscode-peacock/pull/777))

### Tests

- Added a `debounce()` utility (`src/debounce.ts`) with unit tests covering burst-collapsing, cancellation, and back-to-back separate bursts, plus host-lane coverage proving a simulated 40-event color-well drag collapses into a single `applyColor()` write with the final previewed color -- not one write per event -- guarding against the exact performance regression reported in [#776](https://github.com/johnpapa/vscode-peacock/issues/776)
- Added a regression test proving **Cancel** unapplies (rather than leaves applied) a debounce-settled preview when the picker started with no color set, covering the empty-`startingColor` case the rest of the cancel/close coverage didn't exercise ([#777](https://github.com/johnpapa/vscode-peacock/pull/777))
- Added a regression test that stubs `applyColor()` with a deliberately slow fake and asserts a debounced preview write and a subsequent **Apply** write never overlap, failing on the interleaved ordering the un-serialized version produced ([#777](https://github.com/johnpapa/vscode-peacock/pull/777))

## 4.5.0 (2026-09-27)

### Fixes

- Fixed unfocused windows losing Peacock's status bar color: when `peacock.affectStatusBar` is enabled, Peacock now writes `statusBar.inactiveBackground` alongside the active status bar token so VS Code keeps the Peacock color even after the window loses focus ([#773](https://github.com/johnpapa/vscode-peacock/issues/773))
- Re-pinned `@types/vscode` to `1.49.0` (matching `engines.vscode`) so `vsce` packaging no longer fails with `@types/vscode ... greater than engines.vscode ...` when CI runs `npm run package:check`. Also told Dependabot to ignore `@types/vscode` until Peacock intentionally raises its minimum supported VS Code version, preventing the same incompatible bump from reopening CI failures.

### Infrastructure

- Bumped `morgan` (transitive dev dependency) from 1.10.1 to 1.12.0, picking up fixes for log-injection CVEs in the `:remote-user` token and token value escaping ([#760](https://github.com/johnpapa/vscode-peacock/pull/760))
- Added a required `main` branch ruleset (the `CI / build` status check, plus automatic Copilot code review on every PR/push) now that CI passing is enforced before merge, not just advisory. Because `ci.yml`'s `build` job previously used `paths-ignore` to skip docs/markdown-only changes, a docs-only PR could never satisfy this new required check and would be permanently blocked; `ci.yml` now always triggers and instead detects a docs-only diff internally (via `dorny/paths-filter`) to skip the actual lint/build/test steps while still reporting the same single `build` check. An initial fix using a second, docs-only-triggered workflow was reverted after code review flagged that a mixed docs+code PR would trigger both workflows and produce two ambiguous, identically-named `CI / build` checks.

### Features

- Added a visual color picker to the **Peacock: Change to a Favorite Color** flow. The favorites Quick Pick now ends with a `$(paintcan) Custom color…` item that opens a webview with a native color well kept in sync with a hex/name/formula text field. Every edit previews live (the same way hovering a favorite already does, without unapplying your current color just from arrowing over the item), **Apply** keeps the color, and **Cancel** (or closing the panel) reverts to the color that was active before the picker opened. The Quick Pick now always opens, even with zero favorites saved, so the picker is reachable regardless ([#708](https://github.com/johnpapa/vscode-peacock/issues/708))
- Merged **Peacock: Enter a Color** with the visual picker into a single **Peacock: Choose a Custom Color** command: running it with no arguments now opens the [Custom Color Picker](../guide/README.md#custom-color-picker) directly, and its color field accepts every format the old input box did (hex, named colors, and `rgb`/`rgba`/`hsl`/`hsla`/`hsv`/`hsva` values), not just hex. The `peacock.enterColor` command ID is unchanged, so existing keybindings and scripts that invoke it programmatically with a color argument keep working exactly as before ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Designed the color picker panel with a modern layout: a labeled color-well/field group, an **eyedropper button** (shown when the browser EyeDropper API is available) to sample any color from anywhere on screen, and a live **title bar contrast preview** — a sample swatch plus a WCAG contrast ratio badge — that reuses Peacock's own title-bar contrast logic, so a light custom color (e.g. orange or pink) is confirmed to get the same automatic dark-font contrast treatment as any other color, before you even apply it. The preview reflects your actual `peacock.affectTitleBar`/`peacock.keepForegroundColor` settings (with a note when the pairing doesn't apply), an invalid typed color (e.g. a color-name typo) marks the field invalid and disables **Apply** instead of doing nothing, **Enter**/**Escape** apply/cancel no matter which control has focus, and the panel's state (including the preview) survives being hidden and re-shown, e.g. by switching editor tabs ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Clicking the Peacock color in the status bar now opens the [Custom Color Picker](../guide/README.md#custom-color-picker) pre-filled with the color that's already showing, instead of only copying it to the clipboard. The clipboard-copy behavior hasn't gone away — it's still one click away via **Peacock: Copy the Current Color to the Clipboard** in the Command Palette — but the status bar itself is now a shortcut straight into editing the color you're looking at ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Hardened the color picker webview: the starting color is always normalized to a plain `#rrggbb[aa]` hex string before being embedded in the panel's HTML, and its Content-Security-Policy uses a per-render nonce for the inline script instead of `'unsafe-inline'`, so an untrusted `peacock.color` value (e.g. from a shared workspace) can't break out of the markup or run injected script ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Peacock's status bar item now signals a remote window. When `vscode.env.remoteName` is set (Remote SSH, WSL, Dev Containers, and similar), the item reads `$(remote) $(paintcan) <color>` instead of `$(paintcan) <color>`, and its tooltip includes the remote name. The existing `statusBarItem.remoteBackground`/`remoteForeground` coloring is unchanged; this only adds a readable text cue for the case where the color alone is easy to miss at a glance ([#392](https://github.com/johnpapa/vscode-peacock/issues/392))

### Tests

- Added regression tests proving a crafted color value cannot break out of the picker's HTML (the interpolated value is always normalized hex), that the CSP's script-src carries a per-render nonce rather than `'unsafe-inline'`, that an 8-digit alpha hex color seeds the native color well with its alpha-less prefix, that highlighting **Custom color…** in the favorites Quick Pick leaves the current color untouched, that the initial contrast preview resolves to peacockGreen (not black) when there's no starting color, that closing the panel mid-drag reverts correctly without throwing, and that an invalid typed color disables Apply via the host's `{type: 'invalid'}` message ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Added a regression test that parses the color picker's generated inline `<script>` with Node's `vm` module and asserts it does not throw a `SyntaxError`, plus a test asserting the function-color regex's backslashes survive the outer template literal intact — together they catch the exact class of "silently-stripped-escape" bug that made every button and live preview in the panel inert ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Added unit and host-lane coverage proving the title bar contrast preview uses Peacock's real contrast logic for light custom colors (orange, pink, and a third representative light color), asserting the same dark foreground/WCAG-passing ratio pairing `applyColor()` itself would choose ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Added host-lane coverage for **Peacock: Choose a Custom Color** with no argument (apply-and-persist, cancel-reverts) and unit coverage for the panel's eyedropper button and contrast preview markup ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Added a regression test for the message-handler queue race condition, proving a rejected handler call no longer blocks subsequent queued messages ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Added host-lane regression coverage for the remote status bar indicator (`$(remote)` prefix + updated tooltip when `vscode.env.remoteName` is set), stubbing the remote context the same way `remote.test.ts` already does ([#392](https://github.com/johnpapa/vscode-peacock/issues/392))
- Added a regression test asserting the status bar item's `command` is **Peacock: Choose a Custom Color**, so clicking it opens the picker rather than silently regressing back to only copying the color ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Added functional regression tests that actually execute the color picker's inline `<script>` against a minimal fake DOM (not just parse it) and simulate keydown events, proving Enter applies and Escape cancels regardless of which control has focus, that Enter is a no-op while Apply is disabled, and that Enter on a focused button (e.g. Cancel) doesn't also fire Apply ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Added unit and host-lane coverage proving the title bar contrast preview correctly flags itself as not applied when `peacock.affectTitleBar` is off or `peacock.keepForegroundColor` is on, and that the picker surfaces a note explaining why in those cases ([#755](https://github.com/johnpapa/vscode-peacock/pull/755) code-review follow-up)
- Added regression coverage confirming `peacock.remoteColor` is preserved (not overwritten with a new random color) across repeated `Developer: Reload Window`/reconnect cycles in a remote SSH/WSL/container workspace when `peacock.surpriseMeOnStartup` is enabled. Verified this exact scenario is already handled correctly by the startup-selection persistence added for [#582](https://github.com/johnpapa/vscode-peacock/issues/582) (released in 4.3.0) — no functional code change was required ([#573](https://github.com/johnpapa/vscode-peacock/issues/573))
- Rewrote every hex/named/RGB/HSL/HSV `Enter a Color` format test to drive the merged **Choose a Custom Color** picker's `apply` message instead of the retired `InputBox` stub, since typed input now goes through the picker's own field rather than a separate input box. Removed the now-unused `createFakeInputBox()` test double, keeping `createFakeWebviewPanel()` as the single shared double in `src/test/suite/lib/` for `affected-elements.test.ts`, `save-starter-favorite-colors.test.ts`, `color-input.test.ts`, and `custom-color-picker.test.ts` ([#708](https://github.com/johnpapa/vscode-peacock/issues/708) follow-up)
- Ran a dedicated post-merge security audit of the color picker webview, re-confirming the `getColorHex()`-normalization + nonce-scoped CSP fix (above) fully closes the attribute/script-injection class of bug, that no CSS injection exists (the `<style>` block is fully static; runtime style writes are DOM property assignments fed by already-normalized hex, not string-built CSS), and that removing the hex text field would be a pure UX regression with no security benefit, since typed input never touches HTML interpolation. All 38 existing regression tests re-verified passing; no code changes were needed. See the write-up on [#755](https://github.com/johnpapa/vscode-peacock/pull/755#issuecomment-5704284977)

## 4.4.1 (2026-09-07)

### Fixes

- Fixed the currently-selected activity bar icon rendering VS Code's default gray instead of Peacock's colorized foreground under Modern UI's "activity bar on top" layout (and, more subtly, in the classic side layout too). VS Code's `activityBar.activeBorder` and `activityBarTop.activeBorder` tokens both default to the theme's own foreground color rather than any `workbench.colorCustomizations` override, so leaving them unset could mismatch the rest of the Peacock-colorized icons. Peacock now sets both explicitly to match the computed foreground ([#652](https://github.com/johnpapa/vscode-peacock/issues/652))

### Docs

- Documented why a colored vertical line can appear between the side bar and editor with `modernUI` enabled: modernUI draws a real border around the editor using the `editorGroup.border` token, which Classic layout never renders visibly. If Peacock's `peacock.affectEditorGroupBorder` setting is enabled, its color only becomes visible once modernUI is on — this is expected, not a bug ([#652](https://github.com/johnpapa/vscode-peacock/issues/652))

## 4.4.0 (2026-09-07)

### Features

- Added automatic migration that backs up existing `workbench.colorCustomizations` on first extension activation, preventing data loss when installing Peacock in workspaces with pre-existing color customizations. Users receive a notification with the option to view backed-up settings ([#687](https://github.com/johnpapa/vscode-peacock/issues/687))

### Fixes

- Fixed a release-blocking `vsce package` failure: dependabot PR #733 bumped `@types/vscode` to `^1.134.0` without a corresponding `engines.vscode` bump, and `vsce` refuses to package when the declared type definitions are newer than the minimum VS Code version the extension claims to support (`@types/vscode ^1.134.0 greater than engines.vscode ^1.49.0`). Reverted `@types/vscode` to `1.49.0` to match the existing `engines.vscode` floor rather than raising the minimum supported VS Code version as a side effect of an unrelated dependency bump — Peacock's code doesn't use any VS Code API newer than 1.49.0
- Fixed title bar text readability on dark color schemes in Cursor IDE. Peacock now gates the mid-gray title bar foreground workaround (#647) behind a `background.isLight()` check, using adaptive light foreground (#e7e7e7) for dark schemes to maintain WCAG AA contrast ratios while preserving the toolbar icon visibility fix on light backgrounds ([#700](https://github.com/johnpapa/vscode-peacock/issues/700))
- Fixed a `tinycolor2` CJS/ESM interop bug: `color-library.ts`'s `import * as tinycolor from 'tinycolor2'` compiles to a raw `require()` under the project's classic (non-`esModuleInterop`) TypeScript/webpack build, but under Vite/esbuild's stricter ESM semantics a namespace import can never be callable, so any color-manipulation call built with Vite (including the new Vitest unit lane) failed with `TypeError: ... is not a function`. Switched to `import tinycolor = require('tinycolor2')`, which compiles identically (a plain `require()`) under both toolchains ([#670](https://github.com/johnpapa/vscode-peacock/issues/670))
- Reconciled the title bar foreground fix (#700) with the extracted `getTitleBarForegroundForApp` helper (#670) — the helper now takes the background color and applies the same light/dark gating as the host fix, instead of unconditionally overriding the Cursor foreground
- Removed the one-time `workbench.experimental.modernUI` compatibility notice. The root cause was upstream in VS Code: modern UI mode forced the title bar, activity bar, and status bar to `transparent` backgrounds/borders with `!important`, overriding Peacock's (and any theme's) color customizations — reported as [microsoft/vscode#326126](https://github.com/microsoft/vscode/issues/326126) "Some color theme settings and color customizations are ignored in modern UI mode", fixed by [microsoft/vscode#329701](https://github.com/microsoft/vscode/pull/329701) "Restore theme colors in Modern UI shell" (merged August 2026). This is confirmed by multiple independent user reports on [#652](https://github.com/johnpapa/vscode-peacock/issues/652), so the warning was no longer accurate and was confusing users ([#711](https://github.com/johnpapa/vscode-peacock/issues/711)). Added a regression test asserting `applyColor()` writes an identical `workbench.colorCustomizations` payload whether modernUI is enabled or disabled, so Peacock's own write path stays provably UI-mode-agnostic. The first version of that test actually caught a bug in itself, not in Peacock: it compared VS Code's live `WorkspaceConfiguration` object directly, which carries `get`/`has`/`inspect`/`update` methods as own properties, so `assert.deepStrictEqual` failed on function-reference identity even though every real color value matched. Fixed by comparing plain data via `getColorCustomizationConfigFromWorkspace()` instead.

### Docs

- Added a README comparison showing Peacock working identically in VS Code's classic UI and the new Modern UI, as a visual companion to the Modern UI compatibility fix above.
- Clarified `peacock.affectStatusBar` and `peacock.affectStatusBarDebugging` settings in documentation with dedicated "Status Bar Customization" section, three common scenario examples, and improved setting descriptions to make feature discoverability easier. Closed #704 as this feature was already supported ([#704](https://github.com/johnpapa/vscode-peacock/issues/704))
- Synced `AGENTS.md`'s Tech Stack/Testing/CI sections, which still described the pre-#670 single-lane Mocha-only setup — added the Vitest unit lane, the `test:unit`/`package:check` scripts, and the current 5-step CI pipeline. Also added a documented Release Process section (version bump, changelog finalization, verification checklist) ahead of the 4.4.0 release.

### Infrastructure

- **Test modernization ([#670](https://github.com/johnpapa/vscode-peacock/issues/670)):** every test, even a one-line pure-function check, previously had to boot a real VS Code extension host, which slowed the feedback loop and discouraged small, focused tests. Added a fast Vitest unit lane alongside the existing Mocha host lane, so logic that doesn't touch the `vscode` API gets isolated, sub-2-second coverage instead. Before: one Mocha-only lane, everything host-bound. After: 192 host tests (integration-level, real VS Code) + 142 unit tests (fast, pure logic) = 334 tests total, both lanes included in `npm run test:coverage`. Along the way this also caught and fixed a real production bug (see Fixes) and reversed a coverage regression an earlier draft had introduced by deleting host assertions without unit replacements — the unit lane only replaces a host test where the underlying logic is genuinely pure, never as a blanket swap. Details below.
- Started test modernization by adding a dedicated Vitest unit lane (`test:unit`) and an explicit VS Code host lane (`test:host`), then moving pure suites (`object-library`, `notification`, `foreground`) to unit tests and extracting pure helper functions (`title-bar-foreground.ts`, `favorite-color.ts`, `commands-helpers.ts`) with unit coverage for the branches those helpers own ([#670](https://github.com/johnpapa/vscode-peacock/issues/670)).
- An earlier draft of this migration deleted several host-suite assertions (notably around `darken`/`lighten`, `affectedElements` toggles, `excludedSettings` reset behavior, and sidebar color removal) without an equivalent replacement, which would have reduced actual coverage. Restored that coverage as host tests — the unit lane only replaces host tests where the underlying logic is genuinely pure and the unit test exercises the same branches, not as a blanket substitution. Net result: 142 fast unit tests added, and host suite coverage is at or above its pre-migration baseline ([#670](https://github.com/johnpapa/vscode-peacock/issues/670)).
- Wired the Vitest unit lane into `test:coverage`, which previously only instrumented the host suite and silently excluded all 142 unit tests from the coverage report. Added `@vitest/coverage-v8`, pinned to the installed Vitest version, reporting to `coverage/unit/` alongside the host suite's existing `coverage/` output.
- Fixed two pre-existing host test bugs (from #700/#687, merged with CI red) that only surfaced once this branch ran the full merged suite: `cursor-titlebar.test.ts`'s dark-scheme test passed the color wrapped in an array instead of as a plain string; two `migration.test.ts` tests tried to stub `.update` directly on the real (non-configurable) `vscode.workspace.getConfiguration()` object, which sinon 22 correctly rejects — both now follow the working pattern already used by the third test in that file (stub the `getConfiguration()` factory itself).
- Grouped Dependabot updates ([.github/dependabot.yml](https://github.com/johnpapa/vscode-peacock/blob/main/.github/dependabot.yml)): npm minor/patch bumps into one PR, npm major bumps kept separate for extra scrutiny, and all GitHub Actions bumps grouped together — cuts down on the 11-separate-PRs triage burden.
- Added an automated VSIX packaging check (`npm run package:check`, wired into CI): fails the build if dev-only files leak into the published package or the package exceeds a size threshold. Found and fixed real drift while adding it — `.claude/skills/ai-ready/`, `.husky/`, `eslint.config.js`, and `tsconfig.eslint.json` had all started shipping in the VSIX unnoticed (added `.vscodeignore` entries), inflating it from the ~243 KB baseline to 263 KB.
- **Modernized linting ([#724](https://github.com/johnpapa/vscode-peacock/issues/724)):** the project had been pinned to `eslint@6.8.0` and `@typescript-eslint@2.34.0` (2020-era) with a legacy `.eslintrc`, which was the real reason TypeScript, `@types/node`, and Vitest couldn't be bumped — not a technical requirement, just years of unaddressed drift. Migrated to ESLint 10 with flat config (`eslint.config.js`, replacing `.eslintrc`), the unified `typescript-eslint@8` package (replacing the separate `@typescript-eslint/eslint-plugin`/`parser@2`), and bumped TypeScript from 3.9.7 to 5.9.3 (the newest version `typescript-eslint@8` supports). This unblocks the next steps in #724 (`@types/node`, Vite/Vitest) as follow-up PRs. Fixed the handful of real issues the stricter modern rules caught: two test files' require-style imports (`import x = require('y')`) normalized to the codebase's dominant `import * as x from 'y'` convention, two `{}` parameter types tightened to `Record<string, unknown>`, three unused `catch (err)` bindings simplified to `catch`, and one untyped `Promise` in the Mocha test runner explicitly annotated `Promise<void>`. `color-library.ts`/`title-bar-foreground.ts` keep their intentional `import tinycolor = require(...)` (see #670 above) via a documented `eslint-disable-next-line`.
- Bumped `@types/node` from `12.12.16` to `20.19.43` ([#724](https://github.com/johnpapa/vscode-peacock/issues/724)) — matches the Node 20 runtime CI already builds/tests against, and is the minimum version modern `vite`/`vitest` require as a peer (`>=20.19.0`). This clears the second blocker in the toolchain chain (after #725's ESLint/TypeScript bump); the last remaining step is a coordinated `vite`/`vitest` major bump.
- Bumped CI's Node runtime from 20 to 22 (`ci.yml`, `copilot-setup-steps.yml`, `docs.yml`) and `@types/node` from `20.19.43` to `22.20.1` to match, then bumped `vitest`/`@vitest/coverage-v8` from `0.34.6` to `5.0.0` (`vitest@5` requires `@types/node` `^22.0.0 || >=24.0.0` as a peer, which the previous Node 20 baseline couldn't satisfy). Renamed `vitest.config.ts` to `vitest.config.mts` and swapped `__dirname` for `import.meta.dirname` to clear Vitest 5's native-ESM-config warnings; no behavior change, all 142 unit tests still pass ([#724](https://github.com/johnpapa/vscode-peacock/issues/724)).
- Bumped `eslint` `10.7.0` → `10.9.1` (patch), and `@playwright/test`, `@types/vscode`, `webpack`, `webpack-cli` to their latest compatible versions — routine dependency housekeeping cleared as part of the same modernization pass ([#724](https://github.com/johnpapa/vscode-peacock/issues/724)).
- **Toolchain modernization complete ([#724](https://github.com/johnpapa/vscode-peacock/issues/724)):** closing out the chain above. Current state: ESLint 10 (flat config), TypeScript 5.9.3, `@types/node` 22.20.1, `vitest`/`@vitest/coverage-v8` 5.0.0, CI on Node 22, and the Dependabot queue is fully clear — every PR blocked on this chain (11 in total) is now either merged in equivalent form or closed with an evidence comment. Two items are intentionally _not_ pursued further: TypeScript 7 (no `typescript-eslint` release supports it yet — it hard-caps TS at `<6.1.0`) and `@types/node` 26 (superseded; `22.20.1` is the correct match for the Node 22 runtime CI actually uses). Two small follow-ups remain identified but deferred to their own dedicated PRs: a `glob`/`istanbul-lib-*` major-version bump for the coverage-instrumentation files, and a `prettier` 2 → 3 upgrade (will produce a large reformatting diff, so it deserves review on its own).
- Migrated the host-test runner from the deprecated `vscode-test` package (last meaningfully updated years ago) to its maintained successor `@vscode/test-electron`. `vscode-test`'s hardcoded assumptions about the downloaded VS Code `.app` bundle's internal layout on macOS had rotted against recent VS Code releases, causing `spawn .../Contents/MacOS/Electron ENOENT` when running `npm test`/`npm run test:host` locally on macOS even though the download itself completed successfully. `@vscode/test-electron` exposes an identical `runTests()` API, so the fix is a drop-in dependency swap. As a side effect, this also clears 3 of 5 `npm audit` findings that were rooted in `vscode-test`'s own transitive dependencies.

## 4.3.3

### Release update

- Re-published the full 4.3.x feature set as a clean patch release after Marketplace validation checks.
- Added validation-safe Marketplace badge URLs in `README.md` to avoid blocked SVG badge providers.
- Confirmed Peacock color customization behavior when `workbench.experimental.modernUI` is disabled; this workaround applies in Insiders and can also apply in Stable when `modernUI` is manually enabled.
- Added a guide FAQ entry documenting the temporary `workbench.experimental.modernUI` workaround and upstream tracking issue.
- Modern UI compatibility note: VS Code's experimental `workbench.experimental.modernUI` overrides the workbench color customizations Peacock relies on, making Peacock's colors effectively invisible while it is enabled. Peacock now detects this and shows a one-time notice with guidance, and we are iterating compatibility as upstream fixes land.
- Added a primary Peacock tracking issue for modernUI support updates: [#652](https://github.com/johnpapa/vscode-peacock/issues/652).

## 4.3.0

> This release consolidates the previously unpublished 4.2.3-4.2.6 changelog drafts into the next Marketplace release after 4.2.2.

### Features

- Added `peacock.affectWindowBorder` setting — when enabled, Peacock colorizes `window.activeBorder` and `window.inactiveBorder` to match the Peacock color. Window border support is available on Windows in VS Code 1.104+ ([#569](https://github.com/johnpapa/vscode-peacock/issues/569))
- Added `peacock.surpriseMeInFavoritesOrder` setting — when enabled (with startup surprise + favorites-only), Peacock now cycles favorite colors in deterministic list order across startups instead of choosing favorites randomly ([#487](https://github.com/johnpapa/vscode-peacock/issues/487))
- Startup surprise now persists and restores the last startup-selected color per workspace via mementos, so reopening workspaces (including large worktree setups) keeps expected startup surprise behavior ([#582](https://github.com/johnpapa/vscode-peacock/issues/582))
- Added `peacock.affectTabActiveBackground` setting — optionally colors the active tab's background with the Peacock color. Defaults to `false` to preserve existing behavior ([#565](https://github.com/johnpapa/vscode-peacock/issues/565))
- Added `peacock.excludedSettings` — an array of VS Code color customization keys (e.g. `statusBar.background`) that Peacock will never modify or delete, protecting your own workspace color settings when applying a color or resetting ([#575](https://github.com/johnpapa/vscode-peacock/issues/575)). Completes and supersedes community PR [#574](https://github.com/johnpapa/vscode-peacock/pull/574). Thanks to [@josh-tepper](https://github.com/josh-tepper)!
- Added `Peacock: Set SideBar Darkness Level` command — sets the SideBar background to a darker shade of the current Peacock color (Dark, Darker, or Darkest). Useful for maintaining color visibility when the activity bar is hidden ([#560](https://github.com/johnpapa/vscode-peacock/issues/560))
- Added `commandCenter.foreground` and `commandCenter.border` coloring to title bar handling (#583)
- Added color picker support in `settings.json` for all Peacock color settings (#531)

### Fixes

- Improved reset/remove-all cleanup for uninstall scenarios by correctly reading workspace-folder `workbench.colorCustomizations` entries before deleting Peacock-managed keys, while preserving non-Peacock customization keys ([#656](https://github.com/johnpapa/vscode-peacock/issues/656))
- Fixed status bar disappearing (overridden by VS Code's default orange debugging color) during launch/debug sessions when `affectDebuggingStatusBar` is `false` (the default). Peacock now always writes `statusBar.debuggingBackground` and `statusBar.debuggingForeground` to match the regular status bar whenever the status bar is affected, preventing VS Code from overriding those tokens at debug start. The `affectDebuggingStatusBar` setting still works as before — enabling it produces a complementary distinctive color during debugging ([#572](https://github.com/johnpapa/vscode-peacock/issues/572)).
- Fixed activity bar highlight not applying when the activity bar is in the "on top" layout (VS Code 1.84+, `workbench.activityBar.location: top`). Peacock now sets `activityBarTop.*` tokens in addition to the classic `activityBar.*` tokens so the highlight is visible in both classic (side) and top layouts ([#538](https://github.com/johnpapa/vscode-peacock/issues/538)).
- Fixed Cursor IDE editor-toolbar action icons becoming invisible when Peacock colors the title bar. Cursor mis-uses `var(--vscode-titleBar-activeForeground)` for editor toolbar action icons (a Cursor CSS bug; VS Code is unaffected), so a dark Peacock title bar foreground made those icons disappear. Peacock now auto-detects Cursor via `vscode.env.appName` and uses a visible mid-gray title bar foreground only there — VS Code behavior is unchanged ([#647](https://github.com/johnpapa/vscode-peacock/issues/647)). Thanks to [@Prontsevich](https://github.com/Prontsevich) for the root-cause analysis.
- Fixed remote indicator badge blending into status bar: badge now uses a contrasting accent color instead of the same color as the status bar (#473)
- Fixed "Reset Workspace Colors" not clearing colors when `peacock.color` was already undefined — reset now directly removes color customizations instead of relying on a configuration change event (#554)
- Fixed remote color fallback: `peacock.color` is now used when `peacock.remoteColor` is not set in remote contexts (devcontainers, SSH, WSL) (#522, #459)
- Fixed Squiggly Be Gone transparency so Peacock now matches the background color with a `00` alpha channel instead of applying the incorrect transparency value

### Docs & Infrastructure

- Added `copilot-setup-steps.yml` for Copilot coding agent environment setup (mirrors CI: Node 20, npm ci, test-compile)
- Added `paths-ignore` to CI workflow to skip builds for docs-only changes (markdown, images, issue templates)
- Improved `CHANGELOG.md` pointer to reference authoritative changelog location at `docs/changelog/README.md`
- Clarified Marketplace release visibility and propagation expectations in docs, including stable vs pre-release guidance and troubleshooting steps ([#649](https://github.com/johnpapa/vscode-peacock/issues/649))
- Added FAQ entry explaining why Peacock commands can appear in the palette but silently do nothing — covers the Live Share conflict workaround and workspace requirement ([#550](https://github.com/johnpapa/vscode-peacock/issues/550)). Thanks to [@tjeanes](https://github.com/tjeanes), [@ShrimpCryptid](https://github.com/ShrimpCryptid), [@ralfaro17](https://github.com/ralfaro17), and [@diepes](https://github.com/diepes) for identifying the root cause.
- Hardened docs delivery by pinning Docsify/Prism CDN versions, extracting docs site CSS to `docs/assets/docs.css`, and adding link-checking to docs CI ([#671](https://github.com/johnpapa/vscode-peacock/issues/671))
- Migrated documentation site from VuePress to Docsify, deployed via GitHub Pages
- New docs URL: https://johnpapa.github.io/vscode-peacock/
- Modern Peacock-branded design with responsive layout, client-side search, and syntax highlighting
- Added 69 Playwright e2e tests covering pages, navigation, images, links, styling, and search
- Added CI workflow with lint, build, and tests on all PRs
- Added unit tests for `object-library` (sortSettingsIndexer, settingsIndexersAreEqual)
- Added test requirement convention: every bug fix must include a regression test, every feature must include unit tests
- Added AI-Ready badge, AGENTS.md, copilot-instructions.md, and copilot-setup-steps.yml
- Upgraded issue templates from markdown to YAML issue forms
- Added Dependabot for npm and GitHub Actions dependencies
- Added CODEOWNERS and SECURITY.md

### Contributors

- Thanks to [@Prateek-Wayne](https://github.com/Prateek-Wayne) for the SideBar darkness contribution behind `Peacock: Set SideBar Darkness Level` ([#566](https://github.com/johnpapa/vscode-peacock/pull/566)).
- Thanks to [@crewsd](https://github.com/crewsd) for the command center foreground contribution that shipped with the title bar command center support ([#583](https://github.com/johnpapa/vscode-peacock/pull/583)).
- Thanks to [@dembeck](https://github.com/dembeck) for the color picker support contribution for Peacock color settings ([#531](https://github.com/johnpapa/vscode-peacock/pull/531)).
- Thanks to [@dependabot](https://github.com/apps/dependabot) for the automated dependency update PRs included in this release.

### Dependencies

- Bumped webpack (5.61→5.106), ts-loader (9.2→9.5), lodash (4.17→4.18), Playwright, and other dev dependencies
- Bumped GitHub Actions (checkout v6, setup-node v6, upload-artifact v7, configure-pages v6, upload-pages-artifact v5)
- Security patches for serialize-javascript, picomatch, minimatch, braces, js-yaml, @babel/traverse
- Added `skipLibCheck` to tsconfig.json for TS 3.9 compatibility with newer dependency type definitions

## 4.2.2

- Link fixes in README

## 4.2.1

- Added `squigglyBeGone` settings for new feature to hide all error, warning, and info underlines. This is entirely intended to be a "fun" setting with the practical use of hiding errors (red underlines) in code when there are false positives. Occasionally an extension may cause a bug where your code appears to have an error (ex: Svelte, Vue, Angular Language Services) and it is distracting when demoing your code. With squigglyBeGone set to true, your underlines will take on a transparency and your distractions are gone. Credit to [Ward Bell](https://github.com/wardbell) for the fun name.

> ⚠️ Caution ⚠️ - The squigglyBeGone feature is an Easter Egg and intended for fun only. It is highly recommended to turn it off or otherwise risk hiding real errors/warnings/info. This feature will NOT affect your code at all.

## 4.1.0

- Added color settings for new VS Code feature for CommandCenter

  - added commandCenter.border property to be set using same logic as titleBar inactiveForeground (`commandCenter.border = titleBar.inactiveForeground`)

- Minor changes

  - Removed activityBarBorder setting from being colorful. It was matching the badge, which was no longer uniform with the activitybar. For example a bright red, on blue at times. Instead, by not setting this, it defaults to the foreground color of the badge, thus matching the color setting for the activitybar and its badge icon color.
  - Remove and ignore .DS_Store [PR 490](https://github.com/johnpapa/vscode-peacock/pull/490). Thanks to [@Etheryte](https://github.com/Etheryte) for the core contribution!

## 4.0.1

- Badges udpates to use <https://shields.io/> in readme and docs

## 4.0.0

- Deprecated - minimal risk
  - Migration To Version < 4.0.0
    - Version 3+ of Peacock stores the color in the settings `peacock.color`. When migrating from version 2.5, the peacock color was in a memento. When migrating from version < 2.5, the color was not stored, but can often be derived through a calculation by grabbing the color from one of the `workbench.colorCustomizations` that Peacock uses. Once the color is determined, peacock removes the memento, and writes the color to the settings `peacock.color`. Fixes [#230](https://github.com/johnpapa/vscode-peacock/issues/230) and addresses [#258](https://github.com/johnpapa/vscode-peacock/issues/258). This is an aggressive approach, as it is possible to have a color customization that peacock uses, and if it sees this, it will set Peacock up to use it. This logic is marked as deprecated but will not be removed until version 4.0 is released and enough time has passed reasonably for people to migrate. That time is now.
  - If anyone has not yet migrated in the 2 years the migration existed, then Peacock will not set a color. This is easily fixed by the user using a Peacock command to set the color.

## 3.11.0

- [Granular control over accent borders](https://github.com/johnpapa/vscode-peacock/issues/472#issuecomment-945950855)
  - Thanks to [@superole](https://github.com/superole) for the issue
  - Removed the `affectAccentBorders` setting and replaced it with 4 settings:
    - `affectEditorGroupBorder` - Specifies whether Peacock should affect the editorGroup border - default to false
    - `affectPanelBorder` - Specifies whether Peacock should affect the panel border - default to false
    - `affectSideBarBorder` - Specifies whether Peacock should affect the sideBar border - default to false
    - `affectSashHover` - Specifies whether Peacock should affect the sash border - default to true
  - Added tests for the 4 new settings
  - Adjusted test for old setting

## 3.10.1

- Updated to VuePress v2 (beta), changing for dark and light themes, fixing links

## 3.10.0

- Added `sash.hoverBorder` to the Accent Borders

  - Changed default value for setting `affectAccentBorders` to true. Accent borders in vs code were clashing contrasts, since the introduction of [sash.hoverBorder](https://code.visualstudio.com/updates/v1_52#_sash-hover-border-color).

- Added support for Peacock as a VS Code web extension [PR 461](https://github.com/johnpapa/vscode-peacock/pull/461)

  - The VS Code team recently launched VS Code for the web with [github.dev](https://docs.github.com/en/codespaces/developing-in-codespaces/web-based-editor)! You can read the full guide for extension authors creating and migrating extensions here: [Web Extensions
    ](https://code.visualstudio.com/api/extension-guides/web-extensions). Changes were made to make Peacock work on the web and these include: - Modify webpack bundling to create web and desktop friendly versions of your extension - Add the necessary dependencies for web bundling - Add the `browser` entry point to your `package.json` to link to the web-friendly compiled extension - Add some folders/files to ignore in your `.gitignore` and `.vscodeignore` - Add launch configuration for launching your extension in a web extension host
    - Tested with a launch configuration or `vscode-test-web`. [Learn more on the docs.](https://code.visualstudio.com/api/extension-guides/web-extensions#test-your-web-extension)
    - Added `npm run open-in-browser` for testing
    - Thanks to [@tanhakabir](https://github.com/tanhakabir) for the core contribution!

- Set border of remote status bar [PR 451](https://github.com/johnpapa/vscode-peacock/pull/451)
  - Thanks to [@ndrake](https://github.com/ndrake) for the core contribution!

## 3.9.1

- Updated links to resources

## 3.9.0

- Added support for coloring the status bar while debugging based on the peacock color. [#271](https://github.com/johnpapa/vscode-peacock/issues/271)
- Added new setting **Affect Debugging Status Bar**, which defaults to **false**. [#271](https://github.com/johnpapa/vscode-peacock/issues/271)
- Updated vscode engine to 1.49.0

## 3.8.0

- Added new property **Affect Status and Title Borders**, which defaults to **false**. [#397](https://github.com/johnpapa/vscode-peacock/pull/397)
- merged npm audit fixes for packages

## 3.7.2

- Removed keyboard shortcut for **Surprise Me with a Random Color** command. Was using wrong key combo!

## 3.7.1

- Updated docs site to <https://www.peacockcode.dev>
- Added keyboard shortcuts to the docs

## 3.7.0

- Added statusBar.border to be colored the same as statusBar.background [#381](https://github.com/johnpapa/vscode-peacock/pull/381)
- Added titleBar.border to be colored the same as titleBar.activeBackground [#381](https://github.com/johnpapa/vscode-peacock/pull/381)
- [Updated sinon](https://github.com/johnpapa/vscode-peacock/issues/356)
- [Updated mocha types](https://github.com/johnpapa/vscode-peacock/issues/344)
- removing remnants of tslint, since peacock moved to eslint months ago
- added husky and pretty-quick for running prettier pre-commit [#366](https://github.com/johnpapa/vscode-peacock/pull/366)
- Refactored how settings are written to workspace. Peacock tries to preserve the sequence in which the settings are written. However, VS Code seems to cache these values so some of this is out of Peacock's control.

## 3.6.0

- [`activitybar.activeBackground` is now set the same as the activity bar's background](https://github.com/johnpapa/vscode-peacock/issues/345)
- Fixed [broken links in changelog](https://github.com/johnpapa/vscode-peacock/issues/362)
- Fixed typos in [functions and comments](https://github.com/johnpapa/vscode-peacock/pull/361)

## 3.5.0

- [Reduced favorites](https://github.com/johnpapa/vscode-peacock/issues/358)
- [default faves won't appear in user settings.json until they are modified](https://github.com/johnpapa/vscode-peacock/issues/354)

## 3.4.0

Color Adjustments

- Added Svelte color to built-in favorites
- Adjusted React and Angular colors based on their official logos

## 3.3.1

Fixes

- doc links to contributions, code of conduct, and changelog from the guide are now fixed
- removed notification when writing the favorites list to the settings.json file. it was confusing to see this when first installing peacock, as there is nothing for the user to do.

- Adopt the new 'extensionKind' format. As per [Erich Gamma](https://github.com/egamma) from [PR #314 and Issue #313](https://github.com/johnpapa/vscode-peacock/pull/314)

> As of VS Code 1.40 the `extensionKind` attribute in the `package.json` of the extension can be an array, pls see the documentation. We will be deprecating the string type for `extensionKind` property in favour of string array type. The `extensionKind` attribute should be set to `["ui", "workspace"]`. Indicating that the extension can run both as a UI extension and as a workspace extension (e.g. in the browser).

Maintenance

- merged npm audit fixes for packages
- updated several packages as devDependencies to keep up with security updates

## 3.2.0

Features

- October 2019 release of VS Code added `activityBar.activeBorder` color. It was using a color that often clashed, so it now uses the accent color from the badge color. this color setting is available in October 2019 release of vs code as shown here. https://code.visualstudio.com/updates/v1_40

## 3.1.6

Fixes

- npm audit fix

Minor Changes

- Node version compat updates
- Added badges to the docs
- Added version to home page of docs

## 3.1.5

Fixes

- npm audit fix
- pointer to the changelog in the docs
- fixed broken doc link

## 3.1.4

Fixes

- Migration occurs when colors are in user settings but not in workspace.
  - Fixes [263](https://github.com/johnpapa/vscode-peacock/issues/263)
  - During migration, Peacock is checking if the current workspace has a color set in the old style. This could be a `activityBar.background`, `titleBar.background`, or `statusBar.background`. VS Code's API merges default settings, users settings and workspace settings. Therefore, this migration logic was sometimes getting migrated, and it should not. Peacock should only migrate to the new `peacock.color settings (which makes it much easier to determine what the color is definitively) if there is a color in the workspace settings. The fix for this was to write logic that gets the workspace colors only. This is done in a new function named`getWorkspaceColorIfExists`.

Changes

- Writing less but clearer messages to the output channel for Peacock
- Added more migration and FAQ to the guide/docs
- Refactored migration logic to a single file.
- Function refactorings
  - `getWorkspaceColorIfExists` --> get (and calculate for adjustments) a single color from the workspace settings if one exists. Ideal for migration when peacock.color did not exist in < v3.
  - `getOriginalColor` --> if a non color is passed in, then pass the same thing back out. This protects against having a undefined or empty string passed in and #000 being passed out.
  - `getElementColors` --> allows both `vscode.workspaceConfiguration` type AND `ISettingsIndexer`, since sometimes we have one or the other

## 3.1.1

Migration

- Version 3+ of Peacock stores the color in the settings `peacock.color`. When migrating from version 2.5, the peacock color was in a memento. When migrating from version < 2.5, the color was not stored, but can often be derived through a calculation by grabbing the color from one of the `workbench.colorCustomizations` that Peacock uses.
  - Once the color is determined, peacock removes the memento, and writes the color to the settings `peacock.color`. Fixes [#230](https://github.com/johnpapa/vscode-peacock/issues/230) and addresses [#258](https://github.com/johnpapa/vscode-peacock/issues/258)
  - This is an aggressive approach, as it is possible to have a color customization that peacock uses, and if it sees this, it will set Peacock up to use it.
  - See more details in the readme/guide

Fixes

- Upgraded to typescript-eslint 2 plugin and parser. This caused some rules to kick in from recommended list that were not previously firing. Fixed all linting issues related to this.

  ```json
  "@typescript-eslint/eslint-plugin": "^2.0.0",
  "@typescript-eslint/parser": "^2.0.0",
  ```

## 3.1.0

Fixes

- Added a command to show the Peacock documentation web site <https://www.peacockcode.dev>
- Writing Favorites - For now we'll just add the starter set of favorites one time. If there are favorites, do not write new ones. We'll revisit this later so we do not overwrite favorites.

## 3.0.1

Fixes

- When settings.json doesn't exist, and surprise me on startup is true, Peacock was writing an empty file for settings.json. It shouldn't. So it now checks if it is trying to write an empty object AND there is no workbench.colorCustomizations section already, it won't write.

## 3.0.0

Migration

- Version 2 of Peacock stored the peacock color in a memento. Version 3 of Peacock stores the color in the settings. If the v2 memento exists, Peacock gets the color, removes the memento, and writes the color to the settings. Fixes [#230](https://github.com/johnpapa/vscode-peacock/issues/230)

Features

- Commands
  - `Copy the Current Color to the Clipboard` - Shows the current color and copies it to the clipboard
    - This command can be executed from the command palette or by clicking the statusBar item for peacock's color
  - `Peacock: Reset Workspace Colors` - Removes any of the color settings from the `.vscode/settings.json` file. If colors exist in the user settings, they may be applied
    - This used be named `Peacock: Reset Colors` and was renamed for clarity
  - `Peacock: Remove All Global and Workspace Colors` - Removes all of the color settings from both the Workspace `.vscode/settings.json` file and the Global user `settings.json` file.

New Settings

- Removed remote colors and live share colors from mementos and instead created user settings for these. Mementos are best for values the user cant see, while settings make it easier for the user to see them and modify them directly. This feels right for these colors.

- Peacock now separates when colors will be applied (workspace color customizations) from when the `peacock.color` is saved. When a user applies Peacock colors, applyColor is called and we also update `peacock.color`. When the color just needs to be applied, but not written, we just called applyColor.

* New settings are as follows:

  - `peacock.color` - The Peacock color that will be applied to workspaces

    - currently selected local color. this replaced the workspace memento for the current/recent color, which may solve reported problems with mysterious colors changing (because workspace settings are visible, get removed by peacock commands, and users can manually edit them).

  - `peacock.remoteColor` - The Peacock color that will be applied to remote workspaces

    - currently selected remote color. color for all types of remote environments (ssh, wsl, containers). this consolidates the 3 into 1.

  - `peacock.vslsShareColor` - Peacock color for Live Share Hosting
  - `peacock.vslsJoinColor` - Peacock color for Live Share Joining

Breaking Changes

- Remove commands for remotes as we now just use the other commands to change the color while you are in a remote.
  - `Change Remote Color (SSH)` - prompts user to select a color for the SSH remote context from the Favorites
  - `Change Remote Color (Containers)` - prompts user to select a color for the Containers remote context from the Favorites
  - `Change Remote Color (WSL)` - prompts user to select a color for the WSL remote context from the Favorites
- Remove the existing current color memento (replace with peacock.color)
- Remove the existing remote color settings/mementos (replace with peacock.remoteColor)

DevOps

- [Adding code coverage and test reporting to Azure Pipelines](https://github.com/johnpapa/vscode-peacock/pull/219)
- Added several new tests for testing the `peacock.color` and `peacock.remoteColor`

Bug Fixes

- When trying the favorites out in the quick pick list, continually selecting a new one, but not selecting one, Peacock would start looping thru colors in a rapid fashion and never stop. This has been corrected.
- Peacock used to copy any extra workbench.colorCustomizations in the global user settings.json to the workspace, because the get configuration API in vs code get a merged set of settings. This has been refactored to only get the colors that are in the workspace and the Peacock uses. This now uses `read-configuration.ts`'s `getColorCustomizationConfigFromWorkspace` function

## 2.5.2

Bug Fixes

- Reverting 2.5.0. This feature seems to have adverse effects as per user reporting. It was applying Peacock on projects that didn't have Peacock colors yet, as per feedback in issues.
  - The intended code should have only applied Peacock if there were already colors in the workspace settings.json file. Further testing will be done before putting this back.

## 2.5.1

Bug Fixes

- We now apply peacock colors on startup, in case user level settings change outside the scope of this workspace. example: accent is enabled, but this project you are opening doesn't have colors for it yet. peacock should add them on startup. example: you turned off titlebar, then open a project. peacock should remove titlebar colors.

## 2.5.0

Features

- VS Code Remote
  - Peacock now detects when the [VS Code Remote](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.vscode-remote-extensionpack) extension is installed and adds commands that allow the user to change color depending on the remote context (container, ssh, wsl). Credit to [Erich Gamma for this PR](https://github.com/johnpapa/vscode-peacock/pull/187_)
  - New Commands
    - `Change Remote Color (SSH)` - prompts user to select a color for the SSH remote context from the Favorites
    - `Change Remote Color (Containers)` - prompts user to select a color for the Containers remote context from the Favorites
    - `Change Remote Color (WSL)` - prompts user to select a color for the WSL remote context from the Favorites
- Surprise Me
  - Created a new setting for `surpriseMeFromFavoritesOnly`. Defaults to false for backwards compatibility.
  - When false, a color is chosen purely randomly.
  - When true, a favorite color is selected randomly
- Status Bar
  - Added setting for `showColorInStatusBar` setting (defaults to true).
- New elements can be colored
  - Added new elements that can be affected by Peacock's coloring. Each is colored with the same lighten/darken adjustments as activityBar
  - `peacock.affectAccentBorders` Specifies whether Peacock should affect the accent borders (panel, sideBar, editorGroup) Defaults to false.
  - `peacock.affectTabActiveBorder` Specifies whether Peacock should affect the active tab's border. Defaults to false.

Security

- [Bumped lodash version](https://github.com/johnpapa/vscode-peacock/pull/195)

Logging

- Added more logging to the output of mementos and favorites
- Added logging on startup if "surprise me on startup" is set. One if the color is changed. A different message if the color was not changed because one already existed.

Refactoring

- Created a `mementos.ts` file with mento functions for getting and saving mementos. This consolidates some of the code Peacock has for mementos
- Created constants for the peacock core mementos, the vsls mementos, and the remote mementos. Each are in their respective folders and modules
- Recent Color State vs Peacock Color Memento
  - Recent Color is the most recently used color.
  - If you want the original Peacock color, then use getPeacockColorMemento() in mementos.ts
  - Example:
    - Peacock may be using #fff and Peacock Remote is using #000.
    - When using remote, recent color may represent
    - the remote color #000 while the memento will always be the original #fff
- Split the setup and teardown calls out to make them easier to read.
- Fix places where async/await calls were being used incorrectly
- Created a timeout function constant for use in tests
- Moved the extension context state to the State static class
- All commands now return extension context for use in tests
- Made getRandomFavoriteColor not return same color as the current color

Linting and Formatting

- Added prettier
- Added eslint and removed tslint (using eslint for ts)

DevOps

- Refactored tests after the new yo code generated test model.
- Added code coverage
- Refactored how Azure DevOps runs the pipelines
- Added tests for remote features
- Created a npm script for `test-all` which compiles and tests the 2 test groups. Note that that CI only runs the npm script for `test` which covers the core tests only due to vsls not working under test in CI currently
  - core peacock & remote tests
  - peacock vsls tests

## 2.4.0

Features

- added `Peacock: Darken` to the commands. Currently darkens the current color by the `darkenLightenPercentage` setting
- added `Peacock: Lighten` to the commands. Currently lightens the current color by the `darkenLightenPercentage` setting
- added `peacock.darkenLightenPercentage` to settings. Indicates the percentage to darken or lighten the color (defaults to 10%)
- added key bindings for lighten `alt+cmd+=` and for darken `alt+cmd+-`

Breaking Changes

- default values for new installations are to colorize all three affected areas: titleBar, activityBar, and statusBar. new users were sometimes confused why Peacock was only coloring the titlebar. While the settings are explained in the README, this should help people see the possibilities better.

Bug Fixes

- fixed broken test that added and removed an extra setting

## 2.3.0

Features

- Added _Go Cyan_ `#5dc9e2` to favorites for Go
- Changed to v 2.3.0 as a minor or major will add new favorites

Bug fixes

- fixes the issue when after canceling the ">Peacock: Change to a Favorite Color" command, the color of the workspace is set to black and adds the appropriate test.

## 2.2.2

Features

- Added [Live Share](https://marketplace.visualstudio.com/items?itemName=MS-vsliveshare.vsliveshare) integration.
- Updated README for Live Share and Remote Development integrations
- added `Peacock: Change Live Share Color (Host)` to the commands
- added `Peacock: Change Live Share Color (Guest)` to the commands

## 2.1.2

Features

- Added _Java Blue-Gray_ `#557c9b` to favorites for Java
- Added "extensionKind": "ui"` to support remote development features in VS Code (see [#141](https://github.com/johnpapa/vscode-peacock/pull/142/))

## 2.1.1

Features

- Added _C# Purple_ `#68217A` to favorites for .NET Core

## 2.1.0

Enhancements

- Extension as API: Added color parameter to enterColor handler which allow the developer to call the extension programmatically without prompting user input

## 2.0.1

Maintenance

- Refactored to remove a dependency on a testing file
- Removed `helpers` file, since I don't feel that was descriptive or helpful (pun intended)
  - Moved functions in that file to better existing modules

## 2.0.0

Features and Breaking Changes

- Added settings which allow the user to override the dark and light foreground colors
  - _darkForegroundColor_ setting (defaults to `15202b`) which can override the dark foreground on what is calculated as a light background
  - _lightForegroundColor_ setting (defaults to `e7e7e7`) which can override the light foreground on what is calculated as a dark background
- `Add recommended favorites` is now a command
- Recommended favorites are now being saved when a new version is installed. Avoid using the same names.
  - Recommended favorites are a list of constants found in `favorites.ts`. These are alphabetized.
  - Recommended favorites are a starting point for favorites. They will be installed whenever a new version is installed. They will extend your existing favorites, so feel free to continue to add to your local favorites! However be careful not to change the color of the recommended favorites as they will be overridden when a new version is installed.
  - This list may change from version to version depending on the Peacock authoring team.
- Built-in colors for Angular, React and Vue have been removed in favor of "favorites"
- One Built-in color exists: Peacock Green. This gives a user an easy color choice :)

## 1.3.1

Bug fixes

- fix issue where surprise me message shows up anytime a surprise me command is run.

## 1.3.0

Features

- _Surprise Me On Startup_: When enabled, Peacock will automatically apply a random color on startup when opening any workspace that does not already have color customizations defined. It will also show an information dialog in case the user forgot this setting is enabled.

Other Changes

- Added logging to an output channel for diagnostics
- Refactored internal state to be a static class, to make it easy to log when state changes
- Added [webpack bundling](https://code.visualstudio.com/api/working-with-extensions/bundling-extension)
- Fixed tests to wipe out the extra setting that was added during one test

## 1.2.1

Bug Fixes

- Resolved error for "command peacock.\* not found". Was due to a missing file and function for `isObjectEmpty`. The code was in the test folder and thus worked locally, in debug mode, and in CI for testing (which is why CI was green). This is now resolved bu moving the file and function to the `src` folder.

## 1.2.0

Features

- _Preview Your Favorite_: When opening the Favorites command in the command palette, Peacock now previews (applies) the color as you cycle through them. If you cancel (press ESC), your colors revert to what you had prior to trying the Favorites command

Bug Fixes

- When entering a color and canceling, or when entering an empty string, an error is no longer thrown

Other Changes

- When resetting colors, Peacock wasn't removing the old `workbench.colorCustomizations` if it was empty. It now does

## 1.1.0

Features

- Added Save current color as a favorite color
- When a setting is changed, Peacock should update the colors appropriately based on the most recently used color during the active VS Code instance's session

Breaking Changes

- Renamed commands and settings from 'preferred' to 'favorite'

## 1.0.0

Other Changes

- Added colorization of items in the status bar on hover to better fit with the color that Peacock applies.
- Added colorization of the Activity Bar badge based on the background color applied by Peacock to improve readability
- Refactored inactive element coloring to better match default behavior of VS Code and most themes.
- Added azure devops CI process to test on macos, linux and windows with Node 8 and 10

## 0.7.0

Features

- Added `peacock.keepForegroundColor` setting, which specifies whether Peacock should change affect colors (see [Keep Foreground Color](../guide/README.md#keep-foreground-color))

Other Changes

- Added and updated all tests to respect the `keepForegroundColor` setting
- Refactored some functions to remove redundant code
- Added more setup and teardown code to the test suites
- Refactored tests to use arrow functions
- Refactored prepareColors function to collect the element settings using sub-functions for readability
- Created ISettingsIndexer to help indexing settings properties using enums

## 0.6.0

Features

- New setting for `peacock.elementAdjustments` that allows for slight value adjustments of affected elements to visually distinguish them from one another.
- Activity Bar icons now reflect current active state with the current activity in the foreground color and inactive activities indicated.
- Color entry now supports a larger variety of formats with more flexible entry restrictions (see [input formats](../guide/README.md#input-formats) in [README](../guide/README.md) for more information)

Other Changes

- Removed settings for dark and light foregrounds. Now defaults to DarkForeground = '15202b' and LightForeground = 'e7e7e7'. The value of these felt low vs the overhead of yet another setting
- Introduced the [tinycolor](https://www.npmjs.com/package/tinycolor2) library to handle color input validation, color conversion, and color manipulation
- Refactored much of the internal color library
- Added several unit tests for color input entry, affected elements, and element adjustments
- Updated README

## 0.5.0

Breaking Changes

Instead of an array, there are three separate configuration properties for the affected element settings:

```json
    "configuration": {
      "properties": {
        "peacock.affectTitleBar": {
          "type": "boolean",
          "default": true,
          "description": "Specifies whether Peacock should affect the title bar."
        },
        "peacock.affectActivityBar": {
          "type": "boolean",
          "default": false,
          "description": "Specifies whether Peacock should affect the activity bar."
        },
        "peacock.affectStatusBar": {
          "type": "boolean",
          "default": false,
          "description": "Specifies whether Peacock should affect the status bar."
        }
      }
    }
```

Other changes

- Refactored the constants, enums, and interfaces into a `models` folder in the code with a barrel for access

## 0.4.0

Features

- Refactored Preferred Colors to display the user-defined name of a color and the color value in a quick pick list.

The preferred colors require a custom name (`name`) and a value ( `value` ), as shown in the example below. See the README.md for details.

```javascript
  "peacock.preferredColors": [
    { "name": "Gatsby Purple", "value": "#639" },
    { "name": "Auth0 Orange", "value": "#eb5424" },
    { "name": "Azure Blue", "value": "#007fff" }
  ]
```

Bug Fix

- fixed bug where 3 character hex values were not working

## [0.3.0]

Features

- New setting for `peacock.preferredColors` that stores an array of strings for color names and hex values
- User can select `Peacock: Change to a Preferred Color` which prompts with the list from `peacock.preferredColors` from user settings

Other Changes

- Refactor modules to be clearer
- Refactor changeColor to enterColor for internal names of the command

## [0.2.1]

Features

- Updated Peacock logo
- Added support for [HTML color names](https://www.w3schools.com/colors/colors_names.asp).

Other Changes

- Implemented reset for each settings that isn't selected
- Added unit tests
- Updated README

## [0.1.1]

Features

- Added properties in settings for `peacock.lightForeground` and `peacock.darkForeground`
- Added defaults for light foreground `#e7e7e7` and dark foreground `#15202b`

Breaking Changes

- Renamed the property in settings from `peacock.affectedSettings` to `peacock.affectedElements`
- When there are no settings for `peacock.affectedElements`, the default is `titleBar`

Other Changes

- Refactored code in different modules
- Updated README

## [0.0.7]

Features

- Added ability to color the activityBar, statusBar, and titleBar
- Added the property `peacock.affectedElements` to allow affecting one or more of the following:
  - activityBar
  - statusBar
  - titleBar

Refactor

- Refactored all utility functions to `utils.ts`

## [0.0.5]

Features

- Added menu command to reset all colors (clears the workspace settings for the affected colors)
- Revised the prompt to guide on RGB format for hex values

Bug fixes

- Prompt for color now works when a file is not open.

## [0.0.4]

- Named **peacock**
- Allow changing to user defined color
- Allow changing to random color
- Allow changing color to angular, vue, or react primary colors
- Saves colors to your workspace
- Sets the foreground to white or black based on the contrast for the background color
- Add peacock icon
- Added README.md
- Made commands use `peacock:` prefix
