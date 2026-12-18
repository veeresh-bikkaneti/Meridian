# fix/pwa-update-pill-discovery — FW-09.21

- [x] Root: no boot-time registration.update(); discovery waited hourly /
  visibility / browser 24h-throttled check. Installing-at-register race
  untracked. Live sw.js stamped + flags pwaUpdateToast=true verified.
- [x] Cure: boot poll + updateViaCache none + track installing. Unit
  negative-first (red: boot assert + installing hang), 36/36 green.
- [x] e2e boot-discovery test + e2e-pwa CI job (pwa.spec rode no job).
- [ ] Opera re-review + blackbox exact head; merge owner word only.
