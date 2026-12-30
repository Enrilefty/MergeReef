# Working on MergeWild

Run `npm test` and `npm run build` with Node.js 20+. Open `out/site/index.html` and check a desktop and phone layout. The example repository is fictional and works offline.

## Adding art

- **Aquatic animals** use one JSON file in `species/`. Start with an existing 20 × 14 grid, an eight-color palette and a unique lowercase ID. Use a dot for transparency. Add it to an appropriate pool in `src/species.js`. A new joint mapping in `src/poses.js` is optional.
- **Wildlife** uses 64 × 56 frames facing right. Each PNG has two rows of 16 frames, one for travel and one for resting. The generator lives in `art/wildlife/`. Set the anchor, stride and pace in `src/habitats.js`. Walkers should touch the same baseline in every stance. Check the smallest screen for foreground occlusion.
- **Habitats** have two compositions, each split into background, middle, near and edge planes. Use `python art/paint.py lagoon` or `python art/landscapes.py wetland` to rebuild one scene with Pillow. The shipped files let everyone else run MergeWild without Python.

Preview an animal using its ID.

```sh
node scripts/export.js --from examples/tidepool.json --theme arctic --animals ice --out out/seal.svg
node scripts/export.js --from examples/tidepool.json --theme desert --animals fennec --out out/fox.svg
```

## Reviewing a change

1. Include a screenshot or a precise reproduction case. Check the reduced-motion frame, name on hover and linked vs. unlinked author behavior.
2. Keep external images, trackers, arbitrary SVG, tokens and personal snapshots out of the bundle. Only submit artwork that you can license under MIT.
3. Run `npm test`. If the checked-in demo art changes, rebuild with `node scripts/gallery.js` and review the diff. The owner maintains the real repository snapshot separately.
4. For browser checks install Pillow, Playwright and its Chromium build. Run `npm run build`, then `python test/browser.py` and `python test/image.py`.

中文交流也欢迎。改动物时请附上预览和复现命令。只提交原创或有权以 MIT 授权的素材，示例请使用仓库内的虚构数据。
