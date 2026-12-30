# MergeReef

**One contributor, one fish.** A pixel aquarium for the people behind your repository.

每条鱼代表一位真实作者。优先显示已合入的 PR 作者，样本中没有合适的 PR 时，明确标记为提交作者。

<!-- mergereef:begin -->
![MergeReef · this repository's actual author aquarium](.mergereef/reef.svg)
<!-- mergereef:end -->

## In your README · 把鱼缸放进自己的仓库

With Node.js 20+ and no package installation, run inside this checkout. Replace `owner/repo` with a public GitHub repository.

```sh
node scripts/export.js owner/repo --theme lagoon --out out/reef.svg
```

Copy the generated SVG into your project and include `![Contributor aquarium](reef.svg)` in its README. The animation is self-contained. Re-run the command to refresh the snapshot.

默认只取最近更新的 100 条已关闭 PR，过滤未合并记录、已删除账号和 GitHub 标记的机器人。可用 `--mode pulls` 关闭提交回退，或用 `--mode commits` 直接选择提交作者。`--pages 1..10` 控制每类数据的采样页数，每页最多 100 条。SVG 最多画 15 位作者，超出时会标出比例。

| Mode | What swims in the reef · 数据含义 |
| --- | --- |
| `--mode auto` | Merged PR authors, falling back to commit authors · 合并 PR 作者优先 |
| `--mode pulls` | Merged PR authors only · 仅已合并 PR |
| `--mode commits` | Default branch commit authors · 默认分支提交作者 |
| `--mode forks` | Owners of recent public forks · 公开 Fork 的所有者 |
| `--mode stars` | Public Star count grouped into up to 15 shoals · 按公开总数分组，不读取点赞者身份 |

## Keyboard walkthrough · 键盘操作

Run `npm run build` and open `out/site/index.html`. Tab past the enlarge button into the reef. Look for the inset outline and the selected animal's name. Press Right and Left to cycle through the visible animals on this page. Enter works like a click. In the demo it opens the author's records. Press Escape to return to the same animal. Linked authors open their GitHub profile.

Try moving the replay slider to the start and tabbing back to the reef. Only animals already present can be selected. The roster remains available from the author count.

用 Tab 键从放大按钮移到栖息地，用左右方向键选择当前页可见的动物。按回车键打开示例记录或作者主页，按 Esc 键关闭记录并返回原来的动物。拖动回放进度条后，只能选中已经出现的动物。点击作者人数仍可打开名册。

## In development · 开发中

- [x] Map merged pull requests to contributors and support commit-only repos.
- [ ] Explore a reef offline or bring a public GitHub repository.
- [x] Pick from 24 original animals with `--pool classic|all|polar|garden|deep|festival`. Repository owners can restrict the cast with `--animals ice,tux,orion`.
- [x] Choose the habitat with `--theme lagoon|twilight|abyss|lotus|arctic|ruins`. Four independently painted layers give fish room to swim behind the reef.
- [x] Bring your aquarium into a README without a third-party image server.

Original artwork and code are welcome. Please keep examples free of private data.

[MIT License](LICENSE)
