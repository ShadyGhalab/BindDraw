# Native-aligned website improvements
Ten consolidated improvements:
1. Match the native graphite, violet and pink surface palette and improve text/action contrast.
2. Add a first-round entry point to the homepage hero and play area.
3. Add a first-round guide with four practical paths and existing game imagery.
4. Keep all 17 modes in a searchable, category-filterable explorer with static fallback and legacy anchor links.
5. Give each mode a short identity, play format, actionable first-round tip and starting idea.
6. Explain pass-and-play (2–8, offline Guess) versus supported online modes and iOS versus Android/web.
7. Add a twelve-prompt website deck with a no-script list and no tracking or data storage.
8. Add native drawing-style and VoiceOver guidance, and link to the directional web canvas.
9. Remove stale reveal-style counts, clarify Apple Pencil/layers and lazy-load feature screenshots.
10. Add sitemap and internal cross-links, keyboard focus treatment and build-output regression tests.

Native evidence: Invisible-Ink/Invisible Ink/Core/DesignSystem.swift, Models/GameModeExperience.swift, Models/RevealStyle.swift; native Free Draw and Copycat VoiceOver documentation. Public App Store listing https://apps.apple.com/app/id6758377109 confirms core modes and the cited VoiceOver update. Native source contains eight reveal cases, but public screenshots may reflect an earlier build; the public site now describes a selection without an unverified exact count. Apple TV is not promoted here because storefront compatibility was not independently confirmed. Existing assets are reused and labeled, not newly generated screenshots. No changes to native game, Android enrollment, Firebase hosting, association files, workflows or tracking.

Local checks: npm ci && npm run build && node --test tests/*.test.mjs. Publishing remains workflow_dispatch only. Verify /play-guide/, search/reset, direct category anchors, prompt cycling, mobile layout and screen-reader labels after publication.
