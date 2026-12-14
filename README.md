# RTD 派工图志

半导体 Fab 实时派工（RTD / APS）的工程图志。

它不是方案商资料汇编，也不是算法名词表。它要回答的是现场问题：**某个 Lot 为什么该上这台机？为什么现在不能上？哪些约束会把派工结果推翻？**

当前内容覆盖 8"/12" 前道典型区域与跨区专题，使用 **Astro + React + Tailwind CSS + MDX + TypeScript + Pagefind** 构建为纯静态站点，通过 GitHub Actions 自动部署至 **GitHub Pages**。

- **在线预览**：`https://<your-github-username>.github.io/rtd-atlas/`（开启 GitHub Pages 后替换为你的实际地址）
- **仓库配置入口**：[`src/site.config.ts`](src/site.config.ts)（一键替换仓库 URL 与默认部署域名/子路径）

## 项目定位

RTD 派工图志按“地图集”的方式组织内容：

| 层级 | 作用 | 已有内容 |
|---|---|---|
| 区域分幅 | 拆每个工艺区的约束结构：总览（区域流传关系 + 区域角色）与瓶颈判定 | Litho、Etch、Diffusion、Implant、TF、CMP、Clean/Wet、Metrology、Sorter |
| 工艺基础 | 九个区在晶圆上各做什么，为什么变成派工约束 | 九区工艺对照表 + 逐区「做什么 / 为什么是派工难点 / 待补」 |
| 通用规则 | 各区加载的基础排序规则 + 跨区仲裁；区域层只覆写参数 | G1 优先级与排序、G2 时间窗走廊、G3 资源与污染、G4 稳定性治理 |
| 跨幅专题 | 讲跨区流动与冲突 | Q-time 走廊、辅助资源流转、重入流、指标冲突、AMHS/MCS 联动、例外与 Hold 闭环、APC/R2R 与采样 |
| 方法论 | 沉淀可复用工程闭环 | 症状诊断、约束模型、APS/投料、APS/RTS/RTD、规则库、经典规则与故意空等、跨区组批、求解器、仿真回放、系统架构、指标体系、数据模型 |
| 样例 | 给字段和日志一个可复用参照 | Lot 状态、派工日志、规则命中、Q-time 窗口、回放案例 |

核心立场：**RTD 的难点不只是排序算法，而是约束建模、辅助资源同步、规则治理和现场异常闭环。**

## 当前版本

全站按页维护版本号，只反映内容成熟度，不反映页面数量。**这张表是唯一的版本台账**（首页只保留入口，不再重复列表）：

- `1.0` — 内容完整，可直接照做：有约束结构、现场症状、可验证字段和指标；
- `1.x` — 在原结构上补案例、修错误、补来源，结构没动；
- `2.0` — 结构性重写或扩成多页专题，老读者需要重看一遍。

只改错别字和排版不升版本。

| 图幅 | 版本 | 说明 |
|---|---|---|
| Litho 光刻 | 1.0 | 8 页完整拆解：八重约束、九类问题、技术谱系、指标、路线图 |
| Etch 刻蚀 | 1.0 | chamber 级派工、PM/clean/seasoning、Q-time 后窗 |
| Diffusion 扩散 | 1.0 | 组炉策略、温区切换、Boat / Quartzware、前后 Q-time |
| Q-time 走廊 | 1.0 | 入口限流、黄色预警、下游预约、违规归因 |
| 辅助资源流转 | 1.0 | 资源类型、位置、寿命、锁定、APS/RTD/AMHS/MES 边界 |
| 重入流路径 | 1.0 | 回流预测、层间配平、负荷换算 |
| 指标冲突链 | 1.0 | 指标口径、基线实验、验收写法 |
| AMHS/MCS 联动 | 1.0 | ETA、port、stocker、pre-position、双资源同步 |
| 例外、Hold 与处置闭环 | 1.0 | 四类 Hold、Hold 期间 Q-time 口径、Disposition、返工/工程/控片混排 |
| APC/R2R 与采样 | 1.0 | R2R Block 触发与解除、量测反馈延迟、动态采样与双身份派工 |
| Implant 注入 | 1.0 | setup family、污染隔离、束流整定、注入后 Q-time |
| CMP 研磨 | 1.0 | Pad 退化、R2R 反馈、post-CMP 接续 |
| TF 薄膜 | 0.1 | Chamber dedication、靶材分段、膜厚与应力反馈、返工回路 |
| Clean / Wet 清洗 | 0.1 | Bath 退化、批式合流、Q-time 走廊起点、出口限流 |
| Metrology 量测 | 0.1 | 采样规则、recipe 时长陷阱、数据紧急度、缺陷检测 |
| Sorter / Stocker | 0.1 | 载具池、污染分区、slot/port、8 寸状态可见性 |
| 通用规则层 | 1.0 | P0–P4 权威仲裁序列、10 阶段参考能力模型、57 项功能域清单 |
| G1 优先级与排序 | 1.0 | 优先级与 Lot Type 分离、瓶颈漂移、下游可接性、老化升权 |
| G2 时间窗走廊 | 1.0 | 硬窗软窗分离、余量分配、下游预留、超时降级 |
| G3 资源与污染 | 1.0 | 统一四类资源体系、跨区资源池、污染矩阵、载具池 |
| G4 稳定性治理 | 1.0 | 冻结期、改派门槛、override 分型与回写、规则下线 |
| RTD/APS 方法论 | 1.1 | 新增经典派工规则公式与故意空等、跨区组批方法、可复算指标与 CT 分解 |
| 深化专题 | 1.0 | Diffusion、Etch、Implant、CMP、Q-time、AMHS/MCS、APS 投料、仿真回放均已拆分深度页 |

## 目录结构

```text
docs/                         唯一编辑源，日常只改这里
├── index.md                  首页：两层入口（通用规则 / 区域规则）、阅读路径
├── about.md                  关于项目与内容边界
├── zones/                    区域分幅：区域总览（流传关系、区域角色）、瓶颈判定
├── basics/                   工艺基础：九区工艺对照表与逐区说明
├── litho/                    Litho 光刻，已绘 8 页
├── etch/                     Etch 刻蚀，已绘
├── diffusion/                Diffusion 扩散，已绘
├── implant/                  Implant 离子注入，已绘
├── tf/                       TF 薄膜，骨架 0.1
├── cmp/                      CMP 研磨，已绘
├── clean/                    Clean / Wet 清洗，骨架 0.1
├── metrology/                Metrology 量测，骨架 0.1
├── sorter/                   Sorter / Stocker，骨架 0.1
├── common/                   通用规则层：G1 优先级、G2 时间窗、G3 资源污染、G4 稳定性
├── topics/                   跨幅专题：Q-time、辅助资源、重入流、指标冲突、AMHS/MCS
├── legend/                   图例层：约束四类、术语表、参考来源
├── method/                   横向方法论：症状、约束、APS、规则库、求解器、仿真、架构、指标、数据
├── examples/                 脱敏样例：Lot 状态、派工日志、规则命中、Q-time、回放
└── stylesheets/extra.css     视觉增强：卡片、徽章、流程条、时间线

src/
├── site.config.ts            站点统一配置（仓库 URL、默认 site/base）
├── config/nav.ts             全站导航树
├── content.config.ts         Astro Content Collections（直接读取 docs/）
├── plugins/                  remark/rehype 扩展（base 链接重写、图标、提示块）
├── layouts/BaseLayout.astro  站点主布局
├── components/               Header、SidebarTree、Toc、Search（Pagefind）、PageFooter
├── pages/[...slug].astro     静态文档路由
└── styles/global.css         Tailwind CSS + 视觉组件样式

public/
├── .nojekyll                 避免 GitHub Pages 过滤 _astro/ 等下划线目录
└── favicon.svg               站点图标

astro.config.ts               Astro 纯静态配置（output: 'static'，环境变量控制 site/base）
package.json                  前端依赖与构建脚本
.github/
├── workflows/deploy.yml      GitHub Pages 官方 Actions 自动构建与部署
├── ISSUE_TEMPLATE/           内容纠错、新增工艺区/专题建议模板
└── PULL_REQUEST_TEMPLATE.md  PR 自检模板
```

原则：**正式内容只改 `docs/`。** 拆页前旧稿不再保留在站点工程内，避免维护两套内容。

## 写作口径

### 1. 先讲现场问题，再讲方法

每页都尽量按这个顺序写：

1. 这一区 / 这个专题的核心矛盾是什么；
2. 约束来自哪里；
3. 现场会看到什么症状；
4. RTD 能做什么，不能做什么；
5. 用哪些指标验证。

不要写成“概念解释大全”。读者要能拿去判断方案、追问厂商、改规则。

### 2. 少写空话，多写可验证字段

优先写：

- 约束粒度：tool / chamber / lot / wafer / batch / resource；
- 数据字段：位置、状态、寿命、锁定、释放时间、窗口余量；
- 派工动作：过滤、升权、预约、锁定、释放、回放；
- 验证指标：idle time、violation、setup loss、load balance、reservation hit rate。

少写：

- “智能化”“先进算法”“提升效率”这类没有口径的话；
- 不带场景的宣传句；
- 没有分母和取数口径的改善百分比。

### 3. 公开边界

这个仓库只放公开文献、公开案例和个人分析。

不放：

- 具体产线产能、良率、客户信息；
- 未公开采购材料、报价、POC 细节；
- 能反推出公司经营或工艺能力的内部数据。

## 页面组件

站点使用 Astro + Tailwind CSS，并通过自定义 remark/rehype 插件完整兼容原有 Markdown 扩展组件：

## 开源规范

- License：`LICENSE`，采用 CC BY-NC-SA 4.0。
- 贡献说明：`CONTRIBUTING.md`。
- 更新记录：`CHANGELOG.md`。
- 公开来源边界：`docs/legend/sources.md`。



### 卡片网格

```html
<div class="grid cards" markdown>

-   :material-map:{ .lg .middle } __卡片标题__

    ---

    卡片正文

    [:octicons-arrow-right-24: 链接文字](target.md)

</div>
```

### 状态徽章

```html
<span class="badge badge--done">已绘</span>
<span class="badge badge--wip">初稿</span>
<span class="badge badge--todo">待填</span>
<span class="badge badge--new">新增</span>
```

### 关键结论条

```html
<div class="keyline" markdown>

**一句关键判断。** 后面接简短解释。

</div>
```

### 标签判断条

```html
<div class="rtd-strip" markdown>

<span>决策粒度</span> Lot → Chamber  
<span>核心矛盾</span> Matching vs Q-time vs Setup

</div>
```

### 轻量流程图

```html
<div class="flowline" markdown>

<div class="flow-step" markdown>
<strong>资源实体</strong><br>
Reticle / Pod / Boat
</div>

<div class="flow-arrow">→</div>

<div class="flow-step" markdown>
<strong>派工动作</strong><br>
锁定 / 搬送 / 释放
</div>

</div>
```

这些组件样式统一维护在 `src/styles/global.css`，提示块使用 GitHub 兼容的 `> [!NOTE]` / `> [!WARNING]` / `> [!DANGER]` 语法。

## 本地开发

需要 **Node.js 20+**（推荐 22 LTS）。

### 首次安装

```bash
npm install
```

### 本地开发预览

```bash
npm run dev
```

默认按 GitHub Project Pages 子路径启动，浏览器打开：

```text
http://localhost:4321/rtd-atlas/
```

如需以自定义域名根路径模式调试：

```bash
PUBLIC_BASE_PATH="" npm run dev
```

### 静态构建与全文搜索预览

```bash
npm run build       # astro check + astro build + pagefind 静态索引
npm run preview     # 预览 dist/（包含 Pagefind 中英文全文检索）
```

> 提示：Pagefind 静态搜索索引在 `npm run build` 后生成于 `dist/pagefind/`，因此验证全文检索请使用 `npm run build && npm run preview`。

## GitHub Pages 部署指南

本项目已内置官方 GitHub Actions 部署工作流（`.github/workflows/deploy.yml`）与 `public/.nojekyll`：

1. **替换仓库地址**（可选）：在 `src/site.config.ts` 中修改 `repoUrl` 和 `defaults`；在 GitHub Actions 中会自动读取当前仓库与 Pages 配置，fork 后也可直接部署。
2. **推送代码到 `main` 分支**：

   ```bash
   git add .
   git commit -m "feat: migrate to Astro static site for GitHub Pages"
   git push origin main
   ```

3. **开启 GitHub Pages**：
   - 打开 GitHub 仓库 → **Settings** → **Pages**
   - 在 **Build and deployment** → **Source** 下拉框中选择 **GitHub Actions**
4. 之后每次推送到 `main`（或在 Actions 页面手动触发 `workflow_dispatch`），工作流会自动执行 `npm ci` → `npm run build`（含 Pagefind 索引）→ 上传 `dist/` 并发布。
5. **自定义域名兼容**：当你在 GitHub Pages 绑定自定义域名时，`actions/configure-pages` 会自动将 `SITE_URL` 设为你的域名、`PUBLIC_BASE_PATH` 设为空路径，所有站内链接、静态资源与 Pagefind 搜索跳转均自动适配，无需修改代码。

## 维护约定

- **新增页面**：先建 `docs/<section>/<page>.md`，再到 `src/config/nav.ts` 增加导航。
- **新增区域**：建 `docs/<zone>/index.md`，并同步更新 `docs/zones/index.md`（流传关系图节点 + 区域角色卡）、`docs/basics/index.md`（对照表 + 该区一节）、`docs/zones/bottleneck.md`（瓶颈触发条件表）、README「当前版本」表与 `src/config/nav.ts` 导航。首页只在「区域分幅覆盖」那一行加名字，不建表。
- **首页只放层级与入口**：首页不放任何清单（不列区、不列规则、不列表格），下级页改版时不得牵动首页；需要加内容，先判断该不该进首页那一张四行表。
- **新增通用规则**：先判断是否满足通用层准入标准——① 每个区都要用且逻辑相同（共性基础）、② 作用对象跨两个区以上、③ 必须全厂唯一、④ 需跨区数据才能算。任一条满足就放 `docs/common/`，否则留在区域层。
- **两层界线**：区域层只许**覆写参数**（阈值、权重、时间常数），不许改判断逻辑；要改逻辑就回通用层升版本，对九个区一起生效。在区里复制一份改逻辑 = 双轨的起点。
- **版本变更**：页面内容有实质更新时升版本号——补案例、修错、补来源升 `1.x`，结构性重写升 `2.0`；同步改 README「当前版本」表与相关页徽章，并在 `CHANGELOG.md` 记一条。只改错别字和排版不升版本。
- **中文搜索**：构建期由 `Pagefind` 生成纯前端静态索引，原生支持中英文分词检索，不依赖任何服务端运行时。
- **构建检查**：任何提交前跑 `npm run build`，确保 Astro 类型检查、静态构建与 Pagefind 索引均无报错。
- **外部资料**：只用公开资料，涉及商业方案时尽量抽象成工程问题，不写广告口径。

## 后续路线

建议优先级：

1. 给关键页面补公开来源脚注，尤其是投料控制、仿真、求解器和 AMHS/MCS 相关论文。
2. 继续把 Litho 的深度体例拆给其他区域，为每区扩展更多“问题 → 根因 → 解法 → 指标”案例。
3. 基于 `docs/examples/` 增加可下载的 CSV / JSON 样例，用于演示回放和规则命中分析。
4. 给症状诊断手册增加更多区域化案例，形成“症状 → 约束 → 字段 → 指标”的案例库。
5. 长期维护版本记录和贡献规范，保证开源协作质量。
