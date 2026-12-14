# GitHub Pages 博客

- `_articles/` 与 `media/` 由待公开笔记仓库的导出命令生成，只包含已经确认可公开的内容。
- 本地验证使用 `bundle install`、`npm ci`、`bundle exec jekyll build`、`npm run index` 和 `python3 scripts/check-site.py`。
- GitHub Actions 从 `master` 构建 Jekyll、生成 Pagefind 索引并部署。
- 首页通过主题、子主题和标签浏览文章，并提供可叠加当前筛选的 Pagefind 全文搜索。正文内的标签链接使用首页锚点 `/#标签`。
- 首页目录按名称排序，「思考与随笔」置于一级目录末尾。
- 公开文章使用 `/blog/YYYY-MM-DD-英文主题/`。更新标题或目录时沿用已经发布的语义 URL。Giscus 使用文章的 `discussion_term` 关联讨论。
- 每次提交前更新 `.user.agents.log`，使用 ISO 8601 带时区时间戳和一行变更背景。

## 内容同步

- `_articles/` 和 `media/` 由上游审核通过后自动同步。所有新增、修订、下架和附件调整都在上游维护，不直接编辑这两个目录。不得写入私有来源地址或路径。
- 同步只在公开内容有差异时提交生成文件和本次公开日志。站点布局、检索、评论和部署配置在本仓库单独维护。
- 上游推送至 master 后由 `.github/workflows/pages.yml` 构建、检查并部署。失败时查看 Publish blog，内容错误回到上游修复，部署错误可在此仓库重跑。
