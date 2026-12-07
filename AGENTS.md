# GitHub Pages 博客

- `_articles/` 与 `media/` 由待公开笔记仓库的导出命令生成，只包含已经确认可公开的内容。
- 本地验证使用 `bundle install`、`npm ci`、`bundle exec jekyll build`、`npm run index` 和 `python3 scripts/check-site.py`。
- GitHub Actions 从 `master` 构建 Jekyll、生成 Pagefind 索引并部署。
- 每次提交前更新 `.user.agents.log`，使用 ISO 8601 带时区时间戳和一行变更背景。
