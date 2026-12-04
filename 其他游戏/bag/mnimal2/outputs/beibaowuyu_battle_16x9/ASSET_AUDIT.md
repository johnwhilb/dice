# 《背包物语》熔岩裂谷 · 极简战斗、电影推镜打击感与 84 枚符文实装（16:9 v14 定版）资产审计报告

- **目标画布**：`1920 × 1080`（16:9 熔岩裂谷极简战斗 + 电影推镜齐射 + 三栏同步上滑双背包编辑 + 84 枚符文实装）
- **交付目录**：`E:\美术\mnimal2\outputs\beibaowuyu_battle_16x9\`
- **实景入口**：[index.html](file:///E:/美术/mnimal2/outputs/beibaowuyu_battle_16x9/index.html)（样式：[main.css](file:///E:/美术/mnimal2/outputs/beibaowuyu_battle_16x9/styles/main.css)）
- **大地图入口（点击地图宝箱节点进入全屏开箱界面）**：[beibaowuyu_map_16x9/index.html](file:///E:/美术/mnimal2/outputs/beibaowuyu_map_16x9/index.html)
- **战斗备战界面预览**：[screen_final_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_battle_16x9/previews/screen_final_1x.png)
- **电影推镜齐射与打击感预览**：[screen_attack_cinema_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_battle_16x9/previews/screen_attack_cinema_1x.png)
- **符文小飘窗预览**：[screen_popover_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_battle_16x9/previews/screen_popover_1x.png)
- **上滑双背包编辑预览**：[screen_editor_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_battle_16x9/previews/screen_editor_1x.png)
- **UIKit 126 件拆件图鉴**：[uikit_sheet_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_battle_16x9/previews/uikit_sheet_1x.png)
- **离线完整性**：外部 `http(s)` / CDN 引用数 `0`；**126 件**本地 PNG 资产 100% 实景在用、磁盘与 UIKit 图鉴 **126:126** 精确一致、零孤卡、全流程 `地图宝箱 -> 战斗` 端到端实测 `0` 报错。

---

## 1. v14 架构调整说明

- **宝箱界面完整迁移至大地图宝箱节点**：已将所有宝箱按钮、弹窗与 6 件宝箱拆件从战斗界面彻底移除，完整实装于 [beibaowuyu_map_16x9/index.html](file:///E:/美术/mnimal2/outputs/beibaowuyu_map_16x9/index.html) 的大地图宝箱节点（1F / 4F / 7F 等任意宝箱节点点击即刻进入全屏开箱界面）。
- **大地图 ↔ 战斗 84 符文实时联动**：在大地图宝箱节点随机抽取到的符文会自动写入共享 5 槽符文栏（通过 `localStorage` 与跳转 URL `?runes=` 双重同步，即使本地 `file:///` 双击打开也 100% 互通），进入战斗后直接出现在右翼 `符文` 槽位中；当前所有符文战斗效果均已清空，仅展示外观与槽位管理。

---

## 2. 活跃资产统计（126 件，100% 实景在用）

- **T1 原生 512px 直复（13 件）**：`assets/reused/` 全部 13 件武器与护具图标
- **T2 无损提取（28 件）**：熔岩裂谷场景底图（1）+ 英雄/标靶立绘（5）+ 核心 HUD 图标（4）+ 面板与按钮（5）+ 9-Slice 八角格框与金光框（6）+ 轻便装备（3）+ 4 件限时消耗道具（4）
- **T3 风格适配（85 件）**：`assets/adapted/btn_gold.png`（1）+ `assets/runes/60074.png` – `60157.png` 全部 **84 枚** `miniMal` 刻纹符文石
- **合计**：**126 件**（磁盘 126 ↔ UIKit 图鉴 126 精确一致、零孤卡、零外部 CDN）。
