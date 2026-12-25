# Living Rifts — playtest publishing

The live GitHub Pages deployment stays on main. Review changes in a pull request before merging; coordinate with Antigravity by pulling main before beginning new work.

## One-time itch.io setup

1. In your itch.io dashboard, create a draft project called **Living Rifts**. Select HTML as the kind of project, set it to Free (or No payments), enable comments and browser play, and save. Verify its actual subdomain and project slug. Expected: `tibtrevino-coder/living-rifts`, not yet independently verified.
2. In GitHub repository Settings → Secrets and variables → Actions → Variables, add `ITCH_TARGET` with the verified subdomain/project slug.
3. Follow the official [Butler login instructions](https://itch.io/docs/butler/login.html) and store the resulting API key as the repository Actions secret `BUTLER_API_KEY`. Do not put it in source code, issues, chats, or logs.
4. After this PR is merged, open Actions → Build and release to itch.io → Run workflow on main. Leave publish unchecked for the first packaging test. Download the ZIP artifact and check the result.
5. When ready, rerun from main with publish checked. In itch.io, mark the upload as playable in browser, configure viewport/fullscreen/mobile options, preview the page, and set its visibility to Public only after approval.

## Playtest checklist

- Verify title screen, controls, combat, rift forging, endgame, restart and volume controls in desktop and phone browsers.
- Verify save behavior within the itch.io embedded player; embedded storage can behave differently from GitHub Pages.
- Test two real devices joining a friend room on different networks. The current PeerJS/WebRTC connection may not work across all NAT/firewall combinations; test room sharing and copying in the iframe.
- Verify all assets load and the page is usable even if service-worker registration is unavailable inside the player.
- Confirm the original GitHub Pages build remains unchanged.
- Review artwork, audio, dependency redistribution rights, and platform disclosure requirements before public release.
- Enable player comments and ask testers about controls, onboarding, fun, bugs and device type. Do not request unnecessary personal data.

## Workflow scope

The workflow packages the existing browser files and known assets without changing the game. It intentionally does not publish on push; a human chooses whether to upload. Only main can publish. Update the explicit asset list in the workflow whenever new runtime assets are added. No publishing credentials are committed. The workflow has not yet been run.
