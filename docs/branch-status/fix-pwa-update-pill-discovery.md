# fix/pwa-update-pill-discovery — FW-09.21

- [x] Root: no boot-time registration.update(); discovery waited hourly /
  visibility / browser 24h-throttled check. Installing-at-register race
  untracked. Live sw.js stamped + flags pwaUpdateToast=true verified.
- [x] Cure: boot poll + updateViaCache none + track installing. Unit
  negative-first (red: boot assert + installing hang), 36/36 green.
- [x] e2e boot-discovery test + e2e-pwa CI job (pwa.spec rode no job).
- [x] e2e-pwa cure: SW update check bypasses Playwright routing, so the
  boot leg serves sw.js from a real loopback server and flips bytes
  between boots (CI 50408141453: routed v2 never seen, toast absent).
- [ ] Opera re-review + blackbox exact head; merge owner word only.
