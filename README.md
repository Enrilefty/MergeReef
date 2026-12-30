# MergeReef

**Who lives in your repo?** Each author becomes a pixel animal. Choose a habitat, follow their footsteps and replay the commits that brought them here.

**[Make your own · 制作我的栖息地](https://junan-junan.github.io/MergeReef/)**　·　[Visit this repo · 看真实作者](https://junan-junan.github.io/MergeReef/?home=1)　·　[中文指南](docs/zh.md)

<!-- mergereef:begin -->
[![This repository's actual authors in the sunset desert](.mergereef/reef.svg)](https://junan-junan.github.io/MergeReef/?home=1)
<!-- mergereef:end -->

This is MergeReef’s own author snapshot. **Click the picture** to open the interactive scene. Hover for names, click a linked animal to visit its GitHub profile, or tap the sand to call it over.

上图使用本仓真实记录。GitHub 的 README 把整幅动画当作一张图片，点击进入互动页后，悬停看名字，点击动物访问作者主页。未关联 GitHub 的作者只显示记录。

## Explore the habitats · 逛逛其他场景

These galleries use **fictional** contributors. Try the replay slider to watch the cast grow. The maker includes **10 habitats and 44 animals**.

| [Rainforest · 雾瀑雨林](https://junan-junan.github.io/MergeReef/?theme=rainforest) | [Savanna · 金色草原](https://junan-junan.github.io/MergeReef/?theme=savanna) |
| --- | --- |
| [![Rainforest demo](docs/gallery/rainforest.svg)](https://junan-junan.github.io/MergeReef/?theme=rainforest) | [![Savanna demo](docs/gallery/savanna.svg)](https://junan-junan.github.io/MergeReef/?theme=savanna) |
| [Wetland · 霞光湿地](https://junan-junan.github.io/MergeReef/?theme=wetland) | [Lagoon · 珊瑚浅湾](https://junan-junan.github.io/MergeReef/?theme=lagoon) |
| [![Wetland demo](docs/gallery/wetland.svg)](https://junan-junan.github.io/MergeReef/?theme=wetland) | [![Lagoon demo](docs/gallery/lagoon.svg)](https://junan-junan.github.io/MergeReef/?theme=lagoon) |

[Desert · 沙漠](https://junan-junan.github.io/MergeReef/?theme=desert) ／ [Ice floes · 冰海](https://junan-junan.github.io/MergeReef/?theme=arctic) ／ [Shipwreck · 沉船](https://junan-junan.github.io/MergeReef/?theme=twilight) ／ [Lotus pond · 荷塘](https://junan-junan.github.io/MergeReef/?theme=lotus) ／ [Abyss · 晶洞](https://junan-junan.github.io/MergeReef/?theme=abyss) ／ [Sunken gate · 遗迹](https://junan-junan.github.io/MergeReef/?theme=ruins)

## Put one in your README

1. Open the [maker](https://junan-junan.github.io/MergeReef/), enter a public GitHub URL or `owner/repo`, and choose a scene.
2. Use **Animals** to restrict the cast or shuffle it. To pin a species to one contributor, click the author count, select their name, then choose an animal.
3. Select **Export README**, download `reef.svg`, put it beside your README, paste the provided Markdown and commit both files. The generated viewer link opens the chosen habitat without editing controls.

The picture is a **snapshot** with embedded CSS and pixel art. It works without a third-party image service. Refresh it by exporting again. On GitHub the whole image is one link. A standalone SVG in a compatible browser also supports individual links. Some readers show the still frame, including reduced-motion mode.

## CLI and local use

Use Node.js 20+ with no package installation. Run these commands from this checkout.

```sh
git clone https://github.com/JunAn-JuNan/MergeReef.git
cd MergeReef
npm run build
```

Open `out/site/index.html` in your browser. The demo and imported JSON work offline. To export from a terminal, replace `owner/repo` with a public GitHub repository.

```sh
node scripts/export.js owner/repo --theme desert --animals fennec,camel --shuffle --out out/reef.svg
node scripts/export.js owner/repo --mode commits --theme wetland --animals capybara --snapshot out/authors.json
node scripts/export.js --from out/authors.json --theme rainforest --seed 143 --out out/jungle.svg
node scripts/export.js --config reef.config.json --out out/owner.svg
```

Save the [owner config](reef.config.json) to reproduce a draw. An entry such as `"assign": { "octo": "fennec" }` pins an account. Use `"pool": "native"` for local species or a list of IDs to limit the selection. The seed is stable across changes to the author list. A preview never writes to a repository.

## Keyboard walkthrough · 键盘操作

Run `npm run build` and open `out/site/index.html`. Tab past the enlarge button into the reef. Look for the inset outline and the selected animal's name. Press Right and Left to cycle through the visible animals on this page. Enter works like a click. In the demo it opens the author's records. Press Escape to return to the same animal. Linked authors open their GitHub profile.

Try moving the replay slider to the start and tabbing back to the reef. Only animals already present can be selected. The roster remains available from the author count.

用 Tab 键从放大按钮移到栖息地，用左右方向键选择当前页可见的动物。按回车键打开示例记录或作者主页，按 Esc 键关闭记录并返回原来的动物。拖动回放进度条后，只能选中已经出现的动物。点击作者人数仍可打开名册。

## Where the animals come from

- **Auto** requests recently updated closed PRs, keeps only merges with an author, and falls back to commit authors if that sample is empty. Use `--mode pulls` or `--mode commits` to force one source.
- **One animal per author** per mode. The default sample is one page of up to 100 records. Use `--pages 1` through `--pages 10`. Bots are excluded by default. An unlinked Git author stays separate from a GitHub login.
- **The roster** lists the sampled authors. The viewer paginates crowded scenes. The SVG shows up to 6 authors on land or in wetlands and 15 underwater. A PR’s number fixes its keepsake slot in the collection, even when later merges arrive.
- **Privacy**. The public loader contacts GitHub directly, without a token. Imported files remain in the browser. Review exports before publishing. Keep private data and personal tokens out of shared links.
- **Hosting**. A shared public view can load a newer sample than the SVG. To publish an offline snapshot and a complete merged-PR archive for your project, see [Pages instructions](docs/PUBLISH.md).

## Artwork and development

[Animal IDs and owner options](docs/zh.md#物种编号) · [Art sources](art/) · [Contribution guide](CONTRIBUTING.md)

```sh
npm test
npm run build
node scripts/gallery.js --check
```

The optional visual checks in `test/browser.py` and `test/image.py` use Python, Pillow and Playwright with Chromium. [MIT](LICENSE) applies to the code and original artwork.
