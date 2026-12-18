# AgriGrow Nakhon Phanom: project rules

- Reply to the user in Thai, keep answers short, and link edited files with file:/// links.
- Keep the code split across index.html, styles.css, config-data.js, gis-map.js, farm-3d.js,
  tree-report.js, ai-assistant.js and app-core.js. Do not merge them into one file.
- Every UI change must work on both desktop and phone. Check the <1024px layout (the sidebar rail
  collapses and switchTab() scrolls to the content).
- Do NOT bring back these features. The user asked for them to be removed:
  website ON/OFF switch and overlay, "click to edit website" (inline edit) button, the
  Live Web Editor panel.
- The AI assistant must keep working: "ask for Excel gets .xls", "ask for Word gets .doc".
- New trees: add first, then the user clicks the map to pin (startPinningTreeOnMap). Do not require
  coordinates before adding.
- Do not run git push. Commit only, and tell the user to press "Push origin" in GitHub Desktop.
- For the sync, commit and local-preview procedure, use the skill `agrigrow-sync-and-preview`.
