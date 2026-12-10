# Statistical Mechanics · 统计力学专题库

**简体中文** · [在线目录](https://felixjiashengfu.github.io/statistical-mechanics/) · [专题索引](#专题索引) · [本地阅读](#快速开始) · [计算与核验](#数学模型与数值核验) · [维护指南](#从源码验证与维护)

这个专题库把统计力学与 CHMB20／CHMB23 热力学课程放在同一个学习入口。从气柱、二维 Ising 模型和水的沸点出发，可以调整参数、读图和复算。讲义部分提供双语测验、分步习题、公式表和相平衡课堂整理。

## 从三个可以复算的现象开始

![二维 Ising 模型模拟快照。橙色和深绿色标记两种自旋，形成尺寸不一的区域。](assets/ising-snapshot.webp)

图为 64 × 64 周期方格在约化温度 2.27、随机种子 2026、随机初态下运行 800 个 sweep 后的中间 32 行。 [图像复现步骤](topics/ising-model/index.html#reproduce)

| 实验 | 可核验的结果 | 入口 |
| --- | --- | --- |
| 同温换气体 | 288 K 时，氮气的等温压强标高约 8.72 km，二氧化碳约 5.55 km。在距基准面 8.85 km 处，两者的理想气体模型压强比分别约为 0.362 和 0.203。 | [气柱实验](topics/gravity-ideal-gas/index.html) |
| 翻转一个自旋 | 周期方格上的全同向初态满足每自旋能量 E/N = −2J，磁化强度的绝对值为 1。翻转单个自旋打破四条原本同向的近邻键，使总能量增加 8J。 | [Ising 模型](topics/ising-model/index.html) |
| 核对水的常压沸点 | IAPWS 饱和曲线在 100 °C 给出约 101.42 kPa，标准大气压 101.325 kPa 对应的沸点约为 99.97 °C。平衡沸点满足饱和蒸气压等于外界压强。 | [相平衡讲义与计算](topics/phase-equilibria-lecture/index.html) · [IAPWS 饱和关联式](https://iapws.org/technical-guidance/release/Supp-sat) |

气柱实验报告指定假设下的解析结果。Ising 页面展示有限网格的随机采样，水的饱和曲线则来自对物性测量的关联式。对应的假设、参数和出处见各专题。

## 快速开始

1. 打开[在线目录](https://felixjiashengfu.github.io/statistical-mechanics/)，选统计力学实验或热力学复习路线。也可以在线打开单篇专题，沿页内目录到达实验、推导或 PDF。
2. 下载或克隆项目后，通过本地 HTTP 服务阅读。网页、样式、交互脚本和 PDF 一起存放，使用系统字体，可在无外网时使用。访问外部文献和数据站需联网。
3. 需要保存讲义时，打开专题里的 PDF 链接，再用浏览器的保存功能。PDF 的显示和下载由浏览器或设备设置决定。

```bash
git clone https://github.com/FelixJiashengFu/statistical-mechanics.git
cd statistical-mechanics
python3 -m http.server 3000 --bind 127.0.0.1
```

打开 [本地目录](http://127.0.0.1:3000/)。Python 标准库可直接提供全部静态文件。直接打开各专题 HTML 可用于阅读基础内容，运行本地 HTTP 服务便于复现 GitHub Pages 上的目录导航与资源加载。

## 专题索引

| 路线 | 专题 | 实际内容 | 入口 |
| --- | --- | --- | --- |
| 统计力学 | 重力场中的理想气体 | 巨正则配分函数、化学势平移与气压公式，六种气体的温度扫描、归一化高度、压强探针及标准大气比较。 | [专题](topics/gravity-ideal-gas/index.html) · [模型说明](topics/gravity-ideal-gas/README.md) |
| 统计力学 | 二维 Ising 模型 | 方格上的热涨落和磁有序，Metropolis 更新、有限尺寸统计与 CSV。 | [专题](topics/ising-model/index.html) · [模型说明](topics/ising-model/README.md) |
| 热力学 · 数据 | 水的饱和蒸气压 · 参考数据实验 | NIST WebBook 的 75–95 °C 参考值和 CSV，比较中心差分、克拉佩龙方程、理想蒸气近似和 Antoine 拟合。 | [专题](topics/measured-thermodynamics/index.html) · [资料说明](topics/measured-thermodynamics/README.md) |
| CHMB23 · 第一定律 | 热与功 · 测验讲解 | 26 道选择题和 27 道判断题，两份中英对照 PDF，附两条膨胀路径的比较和逐题补充。 | [专题](topics/heat-work-quizzes/index.html) · [讲义说明](topics/heat-work-quizzes/README.md) |
| CHMB23 · 第二与第三定律 | 熵、第二定律与自由能 · 测验讲解 | 26 道选择题和 26 道判断题。判断题有中文版和英文版，共三份 PDF，附自由膨胀与热机自测及用式条件。 | [专题](topics/entropy-quizzes/index.html) · [讲义说明](topics/entropy-quizzes/README.md) |
| CHMB23 · 分步习题 | 熵、第三定律与吉布斯能 · 习题精讲 | 等温膨胀的两条路径、冰至过热蒸汽、液态汞的标准摩尔熵、等温膨胀的吉布斯能变，网页推导与一份 14 页双语 PDF。 | [专题](topics/entropy-gibbs-worked-problems/index.html) · [讲义说明](topics/entropy-gibbs-worked-problems/README.md) |
| CHMB20／CHMB23 · 相平衡 | 相平衡与单组分相变 | Focus 4 课堂讲义，吉布斯能曲线、克拉佩龙方程、水的相图与饱和沸点。附一份 18 页 PDF。 | [专题](topics/phase-equilibria-lecture/index.html) · [讲义说明](topics/phase-equilibria-lecture/README.md) |
| CHMB23 · 复习 | 第 1–3 章 · 复习速查 | 三份一页纸，包括要点清单、公式表和中英双语公式表，附公式选用指南和 NIST 数据算例。 | [专题](topics/chmb23-review-sheets/) · [讲义说明](topics/chmb23-review-sheets/README.md) |

共有 **8 个专题和 10 份 PDF**，PDF 合计 181 页。热与功、熵两组旧测验合计 **105 道不同的题目**（53 + 52）。熵判断题的中文与英文讲义含同一套题。另有独立的四道习题精讲和相平衡课程例题。

## 按目标选学习路径

| 目标 | 建议顺序 | 给自己留一项检查 |
| --- | --- | --- |
| 从微观概率出发 | [气柱](topics/gravity-ideal-gas/index.html) → [Ising](topics/ising-model/index.html) | 气柱模型中，为什么把局域计算用的有效化学势写成 μ − mgz？磁模型中的 `exp(−ΔE/T)` 在什么条件下用于接受翻转？ |
| 复习第一定律与过程计算 | [热与功](topics/heat-work-quizzes/index.html) → [熵与 Gibbs 习题](topics/entropy-gibbs-worked-problems/index.html) → [速查表](topics/chmb23-review-sheets/) | 写下体系边界、初末态和外压条件；用 `ΔU = q + w` 检查能量收支。 |
| 复习第二与第三定律 | [熵测验](topics/entropy-quizzes/index.html) → [熵与 Gibbs 习题](topics/entropy-gibbs-worked-problems/index.html) → [相平衡](topics/phase-equilibria-lecture/index.html) | 分别写出体系与环境熵变，再用总体熵变判断可逆性，并注明自由能判据的约束。 |
| 对照实验数据与课堂近似 | [水的相平衡与沸点](topics/phase-equilibria-lecture/index.html) → [数据核对](topics/measured-thermodynamics/index.html) | 把单位、来源版本、适用范围和近似结果的偏差写在同一份记录里。 |

讲义沿用化学热力学常用约定，流入体系的热为正，外界对体系做功为正。在仅有体积功的过程中写作 `w = −∫P_ext dV`。膨胀使这项功为负。先明确符号约定再比较不同教材的答案。

- 按题号查讲义时，先读专题网页里的勘误与补充。例如，刚性封闭体系若有电功输入，仍须把电功写进第一定律。有限变温过程的熵变要沿可逆路径积分，恒温公式 `ΔS = q_rev/T` 才可把温度提出。 [热与功补充](topics/heat-work-quizzes/index.html#notes) · [熵专题勘误](topics/entropy-quizzes/index.html#notes)
- 想从公式表直接做一道带物性数据的题，可用 NIST 的液相热容拟合，核对 1 mol 水在 1 bar 下由 298.15 K 升到 323.15 K 时的焓变与熵变。在题设热库条件下，水和热库的总熵变约为 +0.238 J/K。 [液态水算例](topics/chmb23-review-sheets/index.html#water-example)

## 数学模型与数值核验

### 等温气柱

对单一组分的经典理想气体，在均匀重力场和固定温度下，一个分子从参考高度移到 `z` 的势能增量为 `mgz`。在巨正则权重里它与化学势合并为 `μ_eff(z) = μ − mgz`。于是数密度和压强同乘一个指数因子。

```math
\beta=\frac{1}{k_\mathrm{B}T},\qquad
H=\frac{k_\mathrm{B}T}{mg},\qquad
\frac{p(z)}{p(0)}=\exp(-z/H),\qquad
z_{1/2}=H\ln 2.
```

- 选择 N₂ 和 288 K，在 8.85 km 读出 `p/p₀ ≈ 0.362`。同温改成 CO₂ 之后，分子质量增大，标高减小。保持 N₂，将温度从 288 K 调到 576 K，标高应加倍。
- 切换到 `z/H` 轴并把探针设为 `H`，应读到 `p/p₀ ≈ 0.3679`。此时更换分子或温度，探针对应的公里数会变化，压强比仍为 `1/e`。
- 墨点是按相对数密度绘制的静态抽样示意，可选轻微摆动。真实地球大气有温度层结，也含多种气体。页面另提供 1976 年美国标准大气的位势高度模型作为比较。 [气柱推导和常数](topics/gravity-ideal-gas/README.md)

### 二维 Ising 模型

方格上每个自旋取 $`s_i\in\{-1,+1\}`$，外场取零。边长为 L，自旋数为 N = L²。哈密顿量对每条最近邻键求和一次。代码使用约化温度 $`T^*=k_\mathrm{B}T/J`$ 和约化能量 $`E^*=E/J`$，因此一次翻转的接受概率可写成下面的形式。

```math
E=-J\sum_{\langle i,j\rangle}s_is_j,\qquad
m=\frac{\sum_i s_i}{N},\qquad
P_\mathrm{accept}=\min\bigl(1,e^{-\Delta E^*/T^*}\bigr).
```

- 在 16、32、48、64 的边长中任选其一，温度可设为 1–4，初态可选随机或全同向。记录网格、温度、初态、无符号 32 位种子和 sweep 数。每个 sweep 进行 N 次随机翻转尝试。应用参数后，可连续运行、暂停或手动推进 50 个 sweep。先热化 400 个 sweep，再每隔 5 个 sweep 采样，最多保存 600 个样本。CSV 每行记录带正负号的每自旋磁化和每自旋能量，可用这些采样值重新计算统计量。
- 在同一边长和相同初态下，依次运行 1.5、2.27、3.5 三种温度。比较平均每自旋能量、平均磁化绝对值和由能量涨落估计的每自旋热容，用 CSV 留下采样记录。用多个种子重复，可观察种子引入的统计波动。
- 用约化温度 $`T^*_c=2/\ln(1+\sqrt{2})\approx2.269185`$ 作参考。它是零场、无限正方格、最近邻均一耦合模型的精确临界点。有限网格的过渡、热容极大值和短时间结果会随尺寸、热化和采样长度变化。 [Ising 专题说明](topics/ising-model/README.md) · [Onsager（1944）](https://doi.org/10.1103/PhysRev.65.117)

根据采样的无量纲每自旋能量 $`e=E/(NJ)`$，每自旋热容用能量涨落估计。

```math
\frac{c}{k_\mathrm{B}} \approx
\frac{N}{(T^*)^2}\left(\left\langle e^2\right\rangle
-\left\langle e\right\rangle^2\right).
```

以下值由仓库里的模型实际运行得到。固定边长 32、种子 2026、随机初态，每个温度各运行 3,400 个 sweep，采样 600 次。

| 约化温度 | 平均每自旋能量（J 为单位） | 平均磁化绝对值 | 每自旋热容（k_B 为单位） |
| ---: | ---: | ---: | ---: |
| 1.50 | −1.9516 | 0.9866 | 0.1854 |
| 2.27 | −1.4147 | 0.6214 | 1.7881 |
| 3.50 | −0.6622 | 0.0611 | 0.2368 |

<details>
<summary>用 Node.js 复现表中结果</summary>

```bash
node <<'JS'
const { Experiment } = require('./topics/ising-model/model.js');

for (const temperature of [1.5, 2.27, 3.5]) {
  const experiment = new Experiment({ side: 32, temperature, seed: 2026, initial: 'random' });
  experiment.advance(3400);
  console.log(
    temperature,
    experiment.samples.length,
    experiment.meanEnergy.toFixed(4),
    experiment.meanAbsMagnetization.toFixed(4),
    experiment.heatCapacity.toFixed(4)
  );
}
JS
```

</details>

### 相平衡、水的沸点与物性来源

纯物质两相共存时摩尔 Gibbs 能相等。沿着共存线，摩尔熵差和摩尔体积差决定斜率，在气液共存且摩尔汽化焓已知时可写作克拉佩龙方程。

```math
\frac{\mathrm{d}P_\mathrm{sat}}{\mathrm{d}T}
=\frac{\Delta S_\mathrm{m}}{\Delta V_\mathrm{m}}
=\frac{\Delta H_\mathrm{m}}{T\,\Delta V_\mathrm{m}}.
```

用理想蒸汽、忽略液相体积并近似汽化焓为常数，可以得到积分形式的 Clausius–Clapeyron 关系。水的相平衡专题提供该近似和 IAPWS SR1-86(1992) 饱和曲线的对照。比较时用绝对压强和热力学温度，记录离参考点的距离，并注明压强来自饱和曲线、标准模型还是实地测量。水的参考数据实验收录了 75、80、85、90、95 °C 五点。85 °C 的表值约 57.867 kPa，可用 80 °C 和 90 °C 的压强做中心差分，估计该处斜率约 2.277 kPa/K。 [相平衡讲义](topics/phase-equilibria-lecture/index.html) · [数据实验](topics/measured-thermodynamics/index.html) · [水的饱和参考值 CSV](topics/measured-thermodynamics/water-saturation-nist.csv) · [NIST Chemistry WebBook](https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4)

## 站点如何组织

```mermaid
flowchart LR
    A["统计力学专题目录"] --> B["统计力学实验"]
    A --> C["热力学课程复习"]
    B --> D["气柱 · 状态模型、探针与压强"]
    B --> E["Ising · 随机更新、统计与 CSV"]
    B --> H["数据核对 · 来源、单位、适用范围"]
    C --> F["测验、公式表与四道分步习题"]
    C --> G["相平衡讲义与沸点计算"]
    G --> H
    F --> I["仓库内的课程 PDF"]
    G --> I
```

```text
statistical-mechanics/
├── index.html                   # 网站目录
├── README.md                    # 项目概览、操作指南、验证
├── assets/                     # 共用样式与 Ising 模拟快照
├── topics/
│   ├── gravity-ideal-gas/       # 解析模型、交互图与模型说明
│   ├── ising-model/             # 近邻模型、可交互模拟、实验说明
│   ├── measured-thermodynamics/ # 物性数据及来源
│   ├── heat-work-quizzes/       # 第一定律测验与 PDF
│   ├── entropy-quizzes/         # 熵与自由能测验与 PDF
│   ├── entropy-gibbs-worked-problems/ # 四道精讲与 PDF
│   ├── phase-equilibria-lecture/ # 相平衡讲义、计算工具与 PDF
│   └── chmb23-review-sheets/    # 三份一页速查表
├── .github/workflows/check-site.yml # 推送与合并请求的自动检查
├── scripts/check_site.py        # 静态站点的结构、链接和资源检查
└── tests/ising.test.js          # Ising 模型的数值与可复现性测试
```

站点用静态 HTML、CSS、JavaScript 和 PDF 发布。网页的链接使用相对路径，适配个人域名下的 GitHub Pages 项目子路径。在线站点当前从 `main` 分支根目录发布，本地分支的更新要合入发布分支后才会出现在公开站点。 [在线目录](https://felixjiashengfu.github.io/statistical-mechanics/) · [GitHub Pages 配置](https://api.github.com/repos/FelixJiashengFu/statistical-mechanics/pages)

## 从源码验证与维护

### 本地检查

```bash
# Python 3.10+
python3 scripts/check_site.py

# Node.js 20+
node --test tests/ising.test.js
```

站点检查覆盖本地网页链接、资源路径、HTML 元数据、重复 ID、页面片段和部分 Markdown 链接。模拟测试覆盖 Ising 模型的能量和磁化更新、固定种子复现以及温度与热容的基本行为。GitHub Actions 对推送和合并请求运行检查。 [检查脚本](scripts/check_site.py) · [Ising 测试](tests/ising.test.js) · [工作流](.github/workflows/check-site.yml)

在浏览器中复查目录的所有专题链接、专题返回入口、PDF 打开、键盘操作和窄屏布局。调整温度、气体或模拟参数后，核对状态标签、读数、单位和导出数据。对照上面的计算点来验证结果，再断开外网或拦截外部请求，确认本地内容仍可读取。

### 新增或修订专题

1. 在 `topics/<slug>/` 中使用稳定的全小写英文路径，提供 `index.html` 和 `README.md`。入口和资源使用相对链接，网页标注适用目标和推荐先修内容。
2. 给交互注明输入范围、默认值、单位、物理假设和一个可复算例子。模拟另记随机种子、初态、热化和采样方式。比较真实数据时，写明版本、有效范围及数据与导出列的含义。
3. 给课程讲义记录课程、主题、语言、题数或页数及日期。同题多语种共享题目计数，讲义勘误注明页码或题号、原式、修正式和条件。
4. 更新根目录入口、这份索引和相关专题的交叉链接。运行本地检查并打开受影响的页面。原文件改名会影响直达链接，提交时说明路径变更。

## 来源、版本与许可

- `k_B = 1.380649 × 10⁻²³ J/K` 是 SI 定义的精确值。统一原子质量单位与千克的换算采用 2022 CODATA 推荐值。 [BIPM SI 定义常数](https://www.bipm.org/en/measurement-units/si-defining-constants/) · [NIST CODATA 原子质量常数](https://physics.nist.gov/cgi-bin/cuu/Value?u)
- 课程讲义保留原文件日期和版本。标准大气、水的饱和曲线、Ising 临界温度均按各自的参考模型和适用条件引用。 [气柱](topics/gravity-ideal-gas/README.md) · [物性资料](topics/measured-thermodynamics/index.html) · [Ising](topics/ising-model/index.html)
- 项目目录沿用作者的 `pde-visualization` 专题组织方式。本页借鉴作者 `particle-rust` 中文 README 的实验、数学模型和复现说明结构。 [pde-visualization](https://github.com/FelixJiashengFu/pde-visualization) · [particle-rust 中文 README](https://github.com/FelixJiashengFu/particle-rust/blob/4cacc6502d7a558b41c3056cf1c2412037faea13/README.zh-CN.md)
- 课程资料归属按讲义内的注明信息。仓库当前没有单独的许可证文件。
