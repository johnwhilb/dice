# 《背包物语》84 枚全套刻纹符文石资产包（miniMal 画风）审计报告

- **源素材目录（只读未改动）**：`D:\dice\其他游戏\snk\assets\bundle\texture\item`（84 枚 `40×60` 像素源图：`60074.png` – `60157.png`）
- **产出资产目录**：`E:\美术\mnimal2\outputs\beibaowuyu_runes_84\`
- **84 枚成品 PNG 文件夹**：`E:\美术\mnimal2\outputs\beibaowuyu_runes_84\assets\runes\`（保留原文件名 `60074.png` – `60157.png`，支持无缝替换）
- **交互式筛选图鉴**：[index.html](file:///E:/美术/mnimal2/outputs/beibaowuyu_runes_84/index.html)
- **结构化数据清单**：[MANIFEST.json](file:///E:/美术/mnimal2/outputs/beibaowuyu_runes_84/MANIFEST.json)
- **全套 84 枚总览验收图（12×7 零孤卡）**：[runes_84_sheet_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_runes_84/previews/runes_84_sheet_1x.png)
- **前后对比抽检验收图（6 系 × 18 枚）**：[runes_84_compare_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_runes_84/previews/runes_84_compare_1x.png)

---

## 1. 风格统一工艺与参数核验

- **对齐原生 `miniMal` 工艺**：以原工程 `14_Events_LuckySpin.psd` 内原生符文石为视觉基准——三段扁平赛璐璐切面原石 + 统一 `#141218` 粗黑手绘描边 + 左上石面高光 + 暗色凹刻石槽 + 内嵌微光符文核心，与战斗界面武器、道具、角色画风 100% 一致。
- **高精光滑 SDF 重绘（去锯齿、保原意）**：逐枚解析源图（兼容 `colorType=3` 索引透明与 `colorType=6` RGBA），自动紧边界居中并计算高精度二维欧氏有符号距离场（SDF），对稀疏点线符文（如 `60144` 剧毒打击）启用自适应轮廓阈值，确保 84 枚符号全部光滑圆润、零像素锯齿且 100% 忠实保留原拓扑结构。
- **6 大属性原石谱系 × 6 种手工切面轮廓**（结合 `6_ShopContent.json` 与 `zh.json` 玩法语义一一配对）：
  - **烈焰狂战（`crimson`，17 枚）**：熔岩赤褐石 + 炽金符光（狂战、火焰、爆破、暴击、处决、进攻等）
  - **圣光护盾（`amber`，17 枚）**：砂岩古铜石 + 辉金符光（护盾、佣兵金币、造物、眩晕、重击等）
  - **虚空灵能（`violet`，14 枚）**：紫晶原石 + 霓紫符光（虚空、诅咒、灵能、重力、附魔、沉默等）
  - **自然治愈（`emerald`，13 枚）**：翠玉原石 + 碧绿符光（游侠、毒虫、治愈、祝福、疾行、防御等）
  - **深海共鸣（`teal`，13 枚）**：深海青石 + 冰青符光（增幅、共鸣、扩张、弹幕、动能等）
  - **奥术冰雷（`azure`，10 枚）**：蓝灰原石 + 电青符光（冰霜、闪电、法师、时间、跃迁等）

---

## 2. 自动化核验结果

- **数量 1:1 校验**：源目录 `84` ↔ 成品 PNG `84` ↔ `MANIFEST.json` `84`（缺失 `0`，多余 `0`）
- **单图规格校验**：全部 84 枚均为 `256 × 256`、32-bit RGBA（`colorType=6`）无损透明背景 PNG
- **离线自包含**：`index.html` 外部 URL / CDN 引用数 `0`，支持按 6 大属性筛选、编号/中文名搜索及点击弹出详情预览
- **全套目检**：已对 [runes_84_sheet_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_runes_84/previews/runes_84_sheet_1x.png) 与 [runes_84_compare_1x.png](file:///E:/美术/mnimal2/outputs/beibaowuyu_runes_84/previews/runes_84_compare_1x.png) 完成逐枚视觉验收。
