# B站 · 只留入口

一个 Safari 用户脚本，只管「入口」，不管时长、不判断视频内容。

刷 B 站网页时最容易被带走的两个动作是：点进首页刷推荐流、反复刷新动态。
这个脚本把这类入口关掉，主动入口（搜索、视频页、UP 主空间、选集、收藏）全部保留。

## 它做什么

| 位置 | 处理 |
|---|---|
| `www.bilibili.com/`、`m.bilibili.com/`（首页） | 整页换成拦截页，只留一个搜索框和动态 / 稍后再看 / 观看历史 |
| 搜索框占位词 | 压掉轮播的热搜词 |
| 搜索下拉、直播站搜索下拉 | 隐藏「bilibili热搜」榜，保留搜索历史和联想词 |
| 动态页右侧 | 隐藏「bilibili热搜」排行 |
| 视频页右侧 | 隐藏推荐列表、接下来播放、底部广告；**保留选集** |
| 播放结束面板 | 只隐藏推荐列表；保留重播、稍后再看等按钮 |
| 自动连播 | 关闭（写入 `recommend_auto_play=close`） |

## 它不做什么

- 不限制观看时长
- 不判断视频有没有深度
- 不影响 B 站 App（只在 Safari 里生效）
- 不动 UP 主信息卡、选集、评论区、搜索历史与联想词

## 安装

需要 [Userscripts](https://apps.apple.com/app/userscripts/id1463298887)（免费开源，macOS / iOS / iPadOS 通用）。

### 从链接安装（最省事）

用 Safari 打开下面这个链接，然后点工具栏上的 Userscripts 图标，会出现安装提示：

https://raw.githubusercontent.com/alextanlf/bilibili-intentional-control/main/bili-intentional.user.js

### 手动安装

1. 把 `bili-intentional.user.js` 放进 Userscripts 的脚本目录
   - macOS 默认目录：`~/Library/Containers/com.userscripts.macos.Userscripts-Extension/Data/Documents/scripts`
   - 也可以在 Userscripts App 里点 `Change Userscripts Directory` 指向任意文件夹（比如 iCloud 云盘里的，方便多设备同步）
2. 启用扩展并授权：系统设置 → Safari → 扩展 → Userscripts → 打开，网站访问权限设为「所有网站」

## 两个开关

在文件顶部：

- `BLOCK_DYNAMIC`：改成 `true` 会把动态页（`t.bilibili.com`）也整页拦截
- `PLACEHOLDER`：搜索框占位文字，默认是「搜索」

## 已知限制

- iOS / iPadOS 上如果脚本没生效，通常是两种原因：扩展没启用，或脚本目录里没有这个文件（iOS 上 App 和 Safari 扩展是两个进程，目录授权不共享）
- iOS 版 Userscripts 没有脚本编辑器，改脚本需要在电脑上改，或用「文件」App 里的第三方编辑器
- iCloud 云盘里的脚本文件建议在「文件」App 中打开「保持下载」，否则可能被 iCloud 优化清掉
- 脚本只在 Safari 生效，B 站 App 不受影响
