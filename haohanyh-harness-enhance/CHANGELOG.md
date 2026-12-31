# Harness Enhance

## 1.0.7.1

- 首屏使用宿主当前的界面主题，消除夜间模式打开时的白闪。保留 [1.0.7 入口](../releases/1.0.7/haohanyh-harness-enhance.plugin.js) 和 [1.0.7 页面包](dist/page-1.0.7.json)。
- The frame uses the host theme before its first paint. Native controls follow later theme changes. No new permissions, API changes or data migration.
- Plugin SHA-256 `4d403a20e0470d5092171494e99edd2239fa21e0156c42790e42a2711d34a765`
- Page SHA-256 `70bda17f3d1f6a7db845ab1a77b6418eac659e083431eeda92afb5fe5af27c7c`

## 1.0.7

- 七个页面迁入本目录，使用专用宿主 API 1.0.0 和按摘要校验的离线缓存。确认、授权、持久化与迁移保留在宿主。增强结构 1、浏览器助手 1.0.6 和协议 1 保持兼容。
- The seven tabs now run in a verified, isolated page. API 1.0.0 retains host approvals and origin storage. There is no schema migration or new assistant permission.
- Plugin SHA-256 `8e6701e7baa814d0084f2174614933c31397cb6c6143752def3983d0fa6d820e`
- Page SHA-256 `072a1840ec9ec9973098dff5bcdaf2edfdd62cdd97eb5dc4c449f5a57451dc42`

## 1.0.6

- 版本兼容审核、来源切换和降级保护。原始入口已排他归档。
- Version gates, source consent and downgrade protection. [Original descriptor](../releases/1.0.6/haohanyh-harness-enhance.plugin.js), SHA-256 `7608ab328ef18eaee2940be096c1b2708e2e00df62935ad8be005aa497b63f66`.

## 1.0.0 – 1.0.5.3

[完整发行记录 / Full release history](../releases/enhance.json) · [历史入口与摘要 / Archived files](../releases/README.md)
