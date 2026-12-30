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

## In development · 开发中

- [x] Map merged pull requests to contributors and support commit-only repos.
- [ ] Explore a reef offline or bring a public GitHub repository.
- [ ] Draw a species and contribute it as a small, reviewable data file.
- [x] Bring your aquarium into a README without a third-party image server.

Original artwork and code are welcome. Please keep examples free of private data.

[MIT License](LICENSE)
