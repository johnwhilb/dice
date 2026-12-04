# 《背包物语》miniMal 4×4 网格武器图标标准化工作流（Codex 极简编号版）

> **适用场景**：用户在 `Weapon Grid Studio` 网站里 **直接 `Ctrl+V` 粘贴武器参考图 → 涂 4×4 占格 → 保存为自动递增编号 `specs/<N>/`**；随后 **Codex** 读取 `specs/<N>/`，按本工作流生成严格横平竖直、符合 `miniMal` 画风的透明武器成品并落盘到 `generated/<N>/`。
>
> **5 条不可违背的铁律（违反任意一条直接打回重做）**：
> 1. **武器必须严格横平竖直，严禁为了美观倾斜（一票否决！）**：
>    - 武器主体轴线（刀身、剑脊、法杖杆、斧柄、矛杆、十字臂等）必须严格对齐 **0° / 90° / 180° / 270° 正交方向**！
>    - **绝对禁止**为了构图动感或美观而斜放（严禁 15°~75° 任何斜角、严禁传统 45° 对角线图标摆法）！
>    - 即使 `ref.png` 参考图本身是 45° 斜放的（常见于像素剑/镰刀/长矛/战斧），**也必须彻底摆正为完全垂直/完全水平的结构**以贴合 4×4 网格。
> 2. **编号即目录，无需取名**：
>    - `specs/` 与 `generated/` 均严格按正整数 `1, 2, 3, ...` 从 1 往后递增建文件夹，每个武器独占一个编号文件夹，**不要起英文名或中文文件名**。
>    - `weapon_grid_studio/specs/<N>/` 仅含：`ref.png`、`grid_4x4.png`、`shape.json`（网站不再生成 `prompt.txt`）。
>    - `weapon_grid_studio/generated/<N>/` 仅含：`4x4.png`（1024×1024 RGBA）与 `<W>x<H>.png`（紧凑裁切 RGBA，若 `W=4, H=4` 则仅保留 `4x4.png`）。
> 3. **禁止在工作区产生任何多余临时文件（一票否决！）**：
>    - **严禁**在 `e:\美术\mnimal2\` 下创建 `_work/`、`_qa/`、`_tmp/`、`raw.png`、`overlay.png`、`style_board.png` 等任何临时目录或中间图！
>    - 若生图工具/API 确需临时文件路径，**只能写入系统 `%TEMP%\wgs_tmp_<N>\`**，最终落盘脚本会自动彻底清空，确保工作区零垃圾残留。
> 4. **紧凑外接框 `W×H` 出图法**：
>    - 严禁让生图模型在 4×4 大画布一角留大片空白去画！必须先根据占格最小外接矩形 `W×H`（如 `3×3 → 1:1`、`2×3 → 2:3`、`3×2 → 3:2`）生成紧凑构图，再由脚本精准贴回 `1024×1024` 4×4 坐标。
> 5. **画风锁死 + 占格数值双验收**：
>    - 100% 锁死《背包物语》`miniMal` 原包画风（统一粗黑圆润外描边 `#000000` + 纯平 2~3 阶赛璐璐色块 + 极少细内线，零像素锯齿、零外发光、零投影）。
>    - 逐像素校验：所有绿色占格 `[■]` 实体占比 **20%–80%**，所有红叉空格 `[✕]` 越界 **≤ 10%**（优先 `0.0%`）。

---

## 0. 给 Codex 的一键触发指令（网站保存后可直接点按钮复制）

在 Weapon Grid Studio 保存编号 `#N` 后，点击右侧绿色按钮 **「复制发给 Codex 的一键生成指令」**，或直接发送：

```markdown
请严格按 e:\美术\mnimal2\WEAPON_ICON_WORKFLOW.md 处理编号 #<N>（读取 weapon_grid_studio/specs/<N>/ 下的 ref.png、grid_4x4.png 与 shape.json），生成严格横平竖直、miniMal 画风的透明武器成品并落盘到 weapon_grid_studio/generated/<N>/，禁止产生多余临时文件。
```

---

## 1. 目录规范与内置脚本（零 Python 依赖）

| 路径 | 说明 |
| :--- | :--- |
| `weapon_grid_studio/specs/<N>/` | 网站粘贴保存的规范目录：`ref.png`、`grid_4x4.png`、`shape.json` |
| `weapon_grid_studio/generated/<N>/` | 成品输出目录，**仅放最终成品**：`4x4.png`（1024×1024）与 `<W>x<H>.png`（裁切图） |
| `weapon_grid_studio/specs/specs_index.json` | Studio 总索引（按 `1, 2, 3...` 升序，自动重建） |
| `miniMal/icons/512/` | 官方原包 512×512 画风锚点库（只读参考，不修改） |
| `weapon_grid_studio/scripts/prep_weapon_refs.ps1` | **Step 1**：只读解析 `specs/<N>/` 输出矩阵/画幅（默认写 0 文件；加 `-TempForApi` 仅写入 `%TEMP%\wgs_tmp_<N>\`） |
| `weapon_grid_studio/scripts/finalize_weapon_grid.ps1` | **Step 3**：抠图去白边 + 4×4 对齐写入 `generated/<N>/` + 逐像素占格审计 + 重建索引 + 自动删除 `%TEMP%` 临时文件 |
| `weapon_grid_studio/scripts/rebuild_index.cjs` | 独立重建 `specs_index.json` |

> **正交摆正参考基准**：
> - `weapon_grid_studio/generated/1/3x3.png`（十字镐：镐柄绝对垂直 0°，镐头严格水平居中对称）
> - `weapon_grid_studio/generated/2/3x3.png`（驱魔十字架：纵横双轴绝对 0°/90° 正交对称，11 空格 0.0% 越界）

---

## 2. 《背包物语》miniMal 画风 DNA 锁死规范

1. **外轮廓**：统一**超粗纯黑圆润外描边（`#000000`）**，边角微圆润（rounded join），在 `768px` 高度基准下线宽约 `14~20px`（约画高 `2.0%~2.5%`）。
2. **结构极简**：几乎无细黑内线；严禁木纹线条、划痕、战损缺口、铆钉或写实纹理；仅在关键结构分界处（宝石座、护手与刃身交界）保留粗黑分界。
3. **纯粹 2~3 阶赛璐璐平涂**：统一**左上主光**，亮面/主色/暗面硬切分块，严禁软渐变、空气笔刷、外发光、光晕、投影与像素锯齿。
4. **官方色板锚点**：
   - 金：`#FBC531`（主）/ `#E09619`（暗）/ `#FFF4B0`（亮）
   - 钢银：`#8F99AB`（主）/ `#606A7C`（暗）/ `#D8E0EC`（亮）
   - 红宝石：`#E63939`（主）/ `#A61B26`（暗）/ `#FFD0C4`（高光点）
   - 剧毒绿：`#4DA656`（过渡）/ `#A8DB2E`（主）/ `#ECFA5E`（亮刃）
   - 暗紫/魔能：`#7C3AED`（主）/ `#4C1D95`（暗）/ `#C4B5FD`（亮）
   - 暗铁/木柄：`#4A3D39` 或 `#2E383D`（主）/ `#352A27`（暗）

---

## 3. Codex 标准 4 步执行流程（零临时文件）

```mermaid
flowchart TD
    S1["Step 1: prep_weapon_refs.ps1 -Id N (-TempForApi)\n解析 4×4 矩阵与紧凑 W×H 画幅"] --> V1["查看 specs/N/ref.png 与 prompt.txt\n拆解结构并规划 0°/90° 正交摆正方案"]
    V1 --> S2["Step 2: 按 W:H 画幅生图到 %TEMP%\wgs_tmp_N\raw.png\n(强制严格横平竖直，严禁斜放)"]
    S2 --> S3["Step 3: finalize_weapon_grid.ps1 -Id N -RawImage %TEMP%\...\raw.png -KeepTemp\n抠图去白边 + 写 generated/N/ + 逐像素占格审计"]
    S3 --> QA{"Step 4: 看 generated/N/4x4.png 与 WxH.png 自检\n①是否绝对正(无斜角)? ②占格PASS? ③描边画风统一?"}
    QA -- "歪斜/画风不符" --> S2
    QA -- "画面达标，仅需轻微移位" --> NUDGE["调 -PadX/-PadY/-OffsetX/-OffsetY/-ScaleAdjust\n重跑 finalize"]
    NUDGE --> QA
    QA -- "全部达标" --> DONE["不带 -KeepTemp 再跑一次或清理 %TEMP%\wgs_tmp_N\n确认工作区零临时文件，交付汇报"]
```

---

### Step 1：解析规范（不向工作区写入任何文件）

```powershell
# 仅打印 4x4 矩阵、局部 WxH 网格、推荐画幅与官方参考路径（0 文件写入）
powershell -ExecutionPolicy Bypass -File e:\美术\mnimal2\weapon_grid_studio\scripts\prep_weapon_refs.ps1 -Id <N>

# 若生图 API 需要高清晰放大参考图 + 2x2 风格板，附加 -TempForApi（仅写入系统 %TEMP%\wgs_tmp_<N>\）
powershell -ExecutionPolicy Bypass -File e:\美术\mnimal2\weapon_grid_studio\scripts\prep_weapon_refs.ps1 -Id <N> -Theme <default|blade|magic|gold> -TempForApi
```

读取 `weapon_grid_studio/specs/<N>/ref.png`、`grid_4x4.png`、`shape.json`，确定：
- 武器各部位特征与主配色；
- 如何将武器**彻底摆正到严格 0° / 90° 正交轴线**以精准落入局部 `W×H` 网格的每个 `[#]` 格（把所有 `[x]` 格留空）。

---

### Step 2：构造“严格正交”生图提示词并出图到 `%TEMP%`

生图结果**必须**保存到 `%TEMP%\wgs_tmp_<N>\raw.png`（严禁写到项目目录内！）。

#### 强制正交生图 Prompt 模板

```text
Generate a 2D game inventory weapon icon in {{推荐画幅，如 1:1 square / 2:3 vertical portrait / 3:2 horizontal}} aspect ratio.

REFERENCE IMAGES (follow BOTH strictly):
1. STYLE REFERENCE (100% match this art style):
   {{style_board.png 或官方 miniMal 图标路径}}
   - Official "miniMal" 2D game icon style: VERY THICK, uniform, smooth pure-black outer outline (#000000) with slightly rounded corners, bold flat 2-to-3 step cel-shaded color blocks, minimal thin black internal linework, NO soft gradients or airbrushing, NO realistic textures/scratches/noise, ZERO pixel art.

2. SUBJECT DESIGN REFERENCE (preserve all iconic details, translated into smooth flat cel-shaded vector style above — ZERO pixelation):
   {{ref_upscaled.png 或 specs/<N>/ref.png}}
   - {{逐部位描述设计特征与精确配色}}

MANDATORY STRICT ORTHOGONAL ORIENTATION RULE (ZERO TILT — HARD REQUIREMENT!):
- The weapon MUST be drawn STRICTLY STRAIGHT / UPRIGHT / ORTHOGONAL aligned to exact 0° vertical and 90° horizontal axes!
- DO NOT tilt, slant, or angle the weapon diagonally (NO 15°–75° slant, NO 45° diagonal pose, even if the reference image is diagonal or tilted!).
- Straighten the main shaft/handle/blade axis to be 100% plumb vertical (0°) or 100% dead-level horizontal (90°), NEVER slanted for "dynamic aesthetics".

COMPOSITION & INVISIBLE {{W}}x{{H}} GRID RULES (DO NOT draw any grid lines!):
- Imagine an invisible {{W}} columns x {{H}} rows grid dividing the canvas into equal square cells:
  * {{逐个写明哪些局部格 [x] 必须 100% 纯白留空}}
  * {{逐个写明哪些局部格 [#] 放置武器哪个结构部位（占位 30%-70%）}}
- Leave ~4% pure white margin around all four outer edges so no tip is clipped.

OUTPUT FORMAT:
- Pure solid flat white background (#FFFFFF) ONLY (or clean native transparent background if supported).
- NO drop shadow, NO glowing aura/smoke/particles outside the black outline, NO grid lines, NO borders, NO text.
```

---

### Step 3：抠图、4×4 对齐、落盘与逐像素占格审计

```powershell
# 初次落盘与审计（若可能还需要微调边距，可先加 -KeepTemp 保留 %TEMP% 中的 raw.png）
powershell -ExecutionPolicy Bypass -File e:\美术\mnimal2\weapon_grid_studio\scripts\finalize_weapon_grid.ps1 `
  -Id <N> `
  -RawImage "$env:TEMP\wgs_tmp_<N>\raw.png" `
  -KeepTemp
```

- 脚本自动完成：
  1. 识别原生透明图或白底图（白底图自动执行边界 Flood-Fill + 3px 黑描边亮度反算去白边，保护内部白色高光）；
  2. 写入 `weapon_grid_studio/generated/<N>/4x4.png`（1024×1024 RGBA）与 `weapon_grid_studio/generated/<N>/<W>x<H>.png`；
  3. 逐像素打印 16 格占格率与 `AUDIT RESULT: PASS / WARN / FAIL`；
  4. 自动重建 `weapon_grid_studio/specs/specs_index.json`。
- 如需微调位置/边距（免重画）：用 `-PadX` / `-PadY` / `-OffsetX` / `-OffsetY` / `-ScaleAdjust` 重跑即可。

---

### Step 4：视觉验收 & 自动清空 `%TEMP%`

Codex 直接查看 `weapon_grid_studio/generated/<N>/4x4.png` 与 `weapon_grid_studio/generated/<N>/<W>x<H>.png`（用户也可直接在 Weapon Grid Studio 网页右侧点开编号 `#<N>` 实时切换 **暗底** 与 **4×4 线** 验收），逐项核对：

1. **是否绝对横平竖直（一票否决）**：主杆/刃身是否 100% 垂直或水平，**没有任何为了美观而出现的歪斜角**？若歪斜，必须回 Step 2 重画！
2. **占格审计是否 `PASS`**：所有 `[■]` 格在 20%–80%，所有 `[✕]` 格 ≤ 10%（优先 0.0%）。
3. **边缘与画风**：外描边是否统一粗纯黑圆润、无灰白毛边、无像素噪点、与 `miniMal` 原包风格完全融合。
4. **最终清理临时文件**：确认验收通过后，**去掉 `-KeepTemp`** 跑一次 `finalize_weapon_grid.ps1`（或直接删除 `$env:TEMP\wgs_tmp_<N>`），确保本机与工作区均无多余临时文件残留。

---

## 4. 网站使用方式（剪贴板极速版）

启动 `weapon_grid_studio\Start-Weapon-Grid-Studio.cmd` 后在浏览器打开 `http://127.0.0.1:4180/`：
1. **无需浏览文件、无需命名**：截图或复制任意武器参考图后，直接在页面按 **`Ctrl+V`**（或点击左侧剪贴板粘贴区）即可载入，自动分配下一个编号 `#1, #2, #3...`。
2. 在中间画布涂画 4×4 绿格（仅支持 `↻ 90°` 正交旋转，杜绝斜放）。
3. 点击底部 **「保存为编号 #N」**，自动写入 `specs/<N>/`。
4. 点击 **「复制发给 Codex 的一键生成指令」** 粘贴给 Codex；Codex 落盘到 `generated/<N>/` 后刷新页面即可在右侧直接叠加 4×4 网格线和暗底实时验收。
