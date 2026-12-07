# Grok Build 实施任务书：《代入算》首版可运行成品

请先完整阅读以下三份文件，严格按设计规格与美学方向执行：
1. `/Users/max/code/zhihu-s3-calc/plan/PLAN-merged.md`（总定稿方案、架构与验收红线）
2. `/Users/max/code/zhihu-s3-calc/plan/PLAN-codex.md`（四屏线框、CalcSpec v1 细节、四组已独立复算金标准夹具）
3. `/Users/max/code/zhihu-guide-check-demo/index.html`（暖纸青墨编辑风视觉参考）

本目录已预装好 `package.json` 依赖（`react`, `react-dom`, `zod`, `decimal.js`, `vite`, `typescript`, `vitest`, `tsx`）。请直接在本目录 `/Users/max/code/zhihu-s3-calc/` 编写完整可运行、可测试、可构建的 TypeScript 全栈版本（零额外数据库依赖），完成后跑完 `npm test`、`npm run typecheck` 和 `npm run build` 验证全绿。

---

## 一、目录结构要求

```text
/Users/max/code/zhihu-s3-calc/
├── index.html
├── vite.config.ts           # 开发代理 /api -> http://127.0.0.1:8787
├── tsconfig.json
├── packages/
│   └── engine/
│       ├── schema.ts        # CalcSpec v1 严格 Zod Schema（判别联合 AST、量纲/单位、sources/spans、patches、examples、axes）
│       ├── units.ts         # 规范单位转换与量纲校检（万元↔元、名义年利率↔有效年收益率、L/100km↔L/km 等，仅边界转一次）
│       ├── operators.ts     # decimal.js 高精度确定性算子：add/sub/mul/div/min/max/ceilStep/branch + loanCashflow + cnIncomeTaxTable/cnBonusTaxTable(2023第30号公告) + tieredPackage
│       ├── evaluate.ts      # 拓扑排序求值、禁止 eval/环/量纲冲突、逐项自检（verified/conditional/blocked）
│       ├── sensitivity.ts   # 连续精确求根（解析/二分至最小合法刻度）+ 阶梯/断崖精确断点枚举（crossing/jump/tieRange/touch，上限 20000 刻度，绝不跨断点斜连）
│       ├── cases.ts         # 4 个预置席位完整 CalcSpec 包（严格对应 PLAN-codex §4 四组金标准复算数）
│       ├── index.ts
│       └── test/
│           └── engine.test.ts  # 全覆盖 Vitest 单元测试
├── server/
│   ├── compiler.ts          # 真 LLM 编译通道（读取环境变量 LLM_API_KEY / OPENAI_API_KEY / LLM_BASE_URL / LLM_MODEL）+ 无密钥时的诚实本地结构化解析器（显式标 mode，绝不冒充 LLM 或回退到预置案例）
│   └── index.ts             # 零外部框架 Node HTTP 服务（监听 PORT || 8787）：GET /api/health, POST /api/compile（含 96KiB/12000字限制、413/429/503/504、20s 总预算、防注入与服务端独立重建自检）
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles.css           # 暖纸青墨编辑风（#F8FAF7, #152E35, #075F63, #A23E27, #9A671A, tabular-nums, 衬线引文, 零多余小字）
    └── components/
        ├── TopBar.tsx       # 56px 极简顶栏：代入算 + 4 席切换器 + 「贴一篇知乎回答」
        ├── SourcePanel.tsx  # 左栏 42%：关键原句卡（双向高亮跳转）+ 同答评论补丁勾选框 + 展开上下文
        ├── VerdictCard.tsx  # 右栏顶部：大号方向+期间+差额、勾补丁同帧「勾选前 → 勾选后」与一键撤销、恢复答主原例
        ├── SensitivityChart.tsx # 自绘 SVG 图：连续曲线（含旧虚线对照）+ 阶梯断崖双图/断笔空实心端点/零差横带 + 上下边界步进 + 键盘可读数值表
        ├── ControlsPanel.tsx    # 主轴滑块+精确数字框、其余参数（「我填的」标记+原句定位）、补丁开关
        ├── LedgerDrawer.tsx     # 透明逐行账单（仅高亮补丁新增行）+ 一键复制带出处回贴草稿 + 诚实软因素栏
        └── CompileModal.tsx     # 「贴一篇知乎回答」抽屉：正文与评论分框、字数/requestId/sourceHash 回显、真实阶段态、成功/缺参就地补全/诚实停算三态
```

---

## 二、铁律与必过细节（验收时逐项机械核查）

1. **4 组金标准数值必须分毫不差（精确到分/元）**：
   - **席位 1（首屏默认）· 油电车（电车 A vs 油车 B，轴：年里程 `km/year`）**：
     - 价差 30,000 元、持有 5 年、年里程 15,000 km、油 7 L/100km × 8 元/L、电 15 kWh/100km × 0.6 元/kWh → 基线净差 **`+5,250` 元**（电车少花）；
     - 勾评论补丁“两车年保费差 1,500 元/年” → **`-2,250` 元**（当场反转为油车少花）；盈亏临界里程清晰读出（基线 ≈ 12,765.96 km，勾补丁后 ≈ 15,957.45 km）。
   - **席位 2 · 提前还贷（提前还 A vs 留钱理财 B，轴：替代税后有效年收益率 `y`）**：
     - P=60 万、n=120 期、固定名义年息 3.6%（月率 0.3%）、期初提前还 E=10 万（等额本息、期限不变调低月供）、比较 H=12 月、替代税后有效年收益率 y=3%（月率 `(1+0.03)^(1/12)-1`）→ 月供由 `5961.30` 降至 `4967.75`，逐月保留高精度期末取分得净优势 **`+624.36` 元**；
     - 勾评论补丁“期初 1% 提前还款手续费（1,000 元，含期末机会成本 1,030 元）” → **`-405.64` 元**（当场反转）。
   - **席位 3 · 年终奖计税（单独计税 A vs 并入综合 B，轴：奖金 `b`）**：
     - 严格按 2023 年第 30 号公告月度表（奖金除以 12 精确比档不先四舍五入，按整笔奖金算税）及现行年度综合所得税率表；
     - `b=37000, d=40000` → 增量综合税 `3700`、单独税 `3490`、基线净差 **`+210.00` 元**（单独计税更省）；
     - 勾评论补丁“补入 20,000 元专项附加扣除（d=20000）” → 增量综合税 `2580`、净差 **`-910.00` 元**（当场反转为并入更省）；
     - 断崖验证：`b=36000.00` 单独到手 **`34920.00` 元**，`b=36000.01` 单独到手 **`32610.01` 元**；图表在 36,000 / 144,000 等税档边界**严格断笔**并用空/实心圆标注端点归属，同时提供**主图（两方式节税差）+ 副图（单独计税奖金到手断崖）**两张独立纵轴图！
   - **席位 4 · 手机套餐（小套餐 A vs 大套餐 B，轴：月通用流量 `GB/month`）**：
     - A=39 元/10GB、B=59 元/20GB，超 1GB 按 5 元整包进位（`ceil`），月用 13GB → 基线 A/B=54/59，净差 **`+5.00` 元**；
     - 勾评论补丁“A 套餐 10GB 中含 5GB 定向流量实际用不上（可用通用仅 5GB）” → A/B=79/59，净差 **`-20.00` 元**（当场反转）；
     - 基线区间 `(13, 14] GB` 两边同为 59 元，图上明确画出 **并列同价横带 (`tieRange`)**。
2. **诚实数据边界（绝不伪造）**：
   - 本首版 4 席内置数据为**工程回归示范包**，在页头明标 `工程回归样板 · 真实知乎原答待联网采编替换`，**绝不捏造不存在的知乎答主 ID、虚假点赞数或编造 URL**（原答链接标注待采编或链接至真实财政部/税务总局公告）。
3. **贴陌生回答（`POST /api/compile`）严守诚实与真可用**：
   - 支持配置真实 LLM API（OpenAI 兼容 `/v1/chat/completions`）；
   - 当未配置 API Key 时，返回显式 `origin: "local-parser"` 并在 UI 头清晰标明“本地结构化解析（配置 LLM_API_KEY 后自动切真实大模型冷编译）”，且**必须真正动态解析粘贴文本**：
     - 粘贴新购车/消费/贷款/套餐对比文字并修改任意数字 → 返回新的 `sourceHash`、新的原句 span 和重算后的新差额；
     - 删去关键参数（如删去“持有 5 年”或“剩余月数”）→ 返回 `status: "conditional"` 与具体缺参清单，页面弹出就地补参表单，补完立刻续算；
     - 粘贴纯情绪/纯观点文字（无量化关系）→ 返回 `status: "blocked"`（原因：`这段没有可复算的数量关系`），隐藏胜负与回贴按钮，保留原文。
4. **双端体验与可访问性**：
   - 桌面 `1280×800` 首屏一屏看到：差额大字 + 主轴滑块 + 临界图 + 左栏关键原句与第一条补丁开关；
   - 手机 `390×844` 与 `360px` 采用同案例内 `[算一算]` / `[原文与评论]` 切页、顶部一行真引文、点 `[依据 ↗]` 跳原句并可一键返回原控件、无横向溢出；
   - 严禁空壳 OAuth 登录按钮、严禁模拟假搜索、严禁假进度条、严禁 `eval`/`new Function`。

完成后请运行 `npm test`、`npm run typecheck`、`npm run build` 并汇报改动文件清单与全部命令验证结果。
