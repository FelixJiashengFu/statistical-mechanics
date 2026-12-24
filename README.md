# Statistical Mechanics · 统计力学专题库

**简体中文** · [在线目录](https://felixjiashengfu.github.io/statistical-mechanics/) · [专题索引](#专题索引) · [本地阅读](#快速开始) · [计算与核验](#数学模型与数值核验) · [维护指南](#从源码验证与维护)

这个专题库把统计力学与 CHMB20／CHMB23 热力学课程放在同一个学习入口。统计力学主线从数清微观态开始，经配分函数、化学平衡、相变和量子气体，走到非平衡功的 Jarzynski 等式。每篇都可以调整参数、读图、导出数据，并与参考数据或精确解对账。讲义部分提供双语测验、分步习题、公式表和相平衡课堂整理。

## 从几个可以复算的现象开始

![二维 Ising 模型模拟快照。橙色和深绿色标记两种自旋，形成尺寸不一的区域。](assets/ising-snapshot.webp)

图为 64 × 64 周期方格在约化温度 2.27、随机种子 2026、随机初态下运行 800 个 sweep 后的中间 32 行。 [图像复现步骤](topics/ising-model/index.html#reproduce)

| 实验 | 可核验的结果 | 入口 |
| --- | --- | --- |
| 同温换气体 | 288 K 时，氮气的等温压强标高约 8.72 km，二氧化碳约 5.55 km。在距基准面 8.85 km 处，两者的理想气体模型压强比分别约为 0.362 和 0.203。 | [气柱实验](topics/gravity-ideal-gas/index.html) |
| 翻转一个自旋 | 周期方格上的全同向初态满足每自旋能量 E/N = −2J，磁化强度的绝对值为 1。翻转单个自旋打破四条原本同向的近邻键，使总能量增加 8J。 | [Ising 模型](topics/ising-model/index.html) |
| 从光谱算熵 | 只用光谱常数和分子量，N₂ 在 298.15 K、1 bar 的标准熵算得 191.60 J/(mol·K)，NASA TM-4513 参考值为 191.61。 | [分子配分函数](topics/molecular-partition-functions/index.html) |
| 不进实验室算 K | I₂ ⇌ 2 I 在 1000 K 的 log₁₀K° 算得 −2.498，参考值 −2.511。H₂ + D₂ ⇌ 2 HD 的 K 在室温为 3.26，高温趋于 4，差别来自零点能。 | [从光谱到平衡常数](topics/chemical-equilibrium/index.html) |
| 从不可逆功取回自由能 | 把势阱刚度快速拉到 4 倍，平均功 0.936 kT 大于 ΔF，指数平均却给出 0.694 ± 0.004 kT，精确值为 ½ ln 4 = 0.693 kT。 | [Jarzynski 等式](topics/nonequilibrium-work/index.html) |
| 核对水的常压沸点 | IAPWS 饱和曲线在 100 °C 给出约 101.42 kPa，标准大气压 101.325 kPa 对应的沸点约为 99.97 °C。平衡沸点满足饱和蒸气压等于外界压强。 | [相平衡讲义与计算](topics/phase-equilibria-lecture/index.html) · [IAPWS 饱和关联式](https://iapws.org/technical-guidance/release/Supp-sat) |

气柱、配分函数与量子气体报告指定假设下的解析或数值积分结果。Ising、硬盘气体与 Jarzynski 实验是随机或分子动力学模拟，带种子和误差。水、铜、氩与分子热力学的参考值来自对测量的关联式。对应的假设、参数和出处见各专题。

## 快速开始

1. 打开[在线目录](https://felixjiashengfu.github.io/statistical-mechanics/)，按统计力学主线或热力学复习路线进入。也可以在线打开单篇专题，沿页内目录到达实验、推导或 PDF。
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
| 统计力学 · 计数 | 微观态、熵与温度 | 两块 Einstein 固体的精确微观态计数，熵最大、温度相等与涨落变窄，随机交换演示。 | [专题](topics/microstates-entropy/index.html) · [模型说明](topics/microstates-entropy/README.md) |
| 统计力学 · 计数 | 正则系综与配分函数 | 四种能谱的占据、状态函数与热容，Schottky 峰、NMR 极化、负温度。 | [专题](topics/canonical-ensemble/index.html) · [模型说明](topics/canonical-ensemble/README.md) |
| 统计力学 · 计数 | 速率分布与硬盘气体 | 事件驱动分子动力学，Maxwell–Boltzmann 分布的自发形成，硬盘状态方程，真实气体速率。 | [专题](topics/maxwell-boltzmann/index.html) · [模型说明](topics/maxwell-boltzmann/README.md) |
| 统计力学 · 分子 | 分子配分函数与标准熵 | 11 种气体的平动、转动、振动与电子贡献，与 NASA 参考值对照，正氢与仲氢。 | [专题](topics/molecular-partition-functions/index.html) · [模型说明](topics/molecular-partition-functions/README.md) |
| 统计力学 · 分子 | 从光谱到平衡常数 | 六个气相反应的 K°、反应焓熵与解离度，同位素交换与零点能。 | [专题](topics/chemical-equilibrium/index.html) · [模型说明](topics/chemical-equilibrium/README.md) |
| 统计力学 · 开放体系 | 重力场中的理想气体 | 巨正则配分函数、化学势平移与气压公式，六种气体的温度扫描、归一化高度、压强探针及标准大气比较。 | [专题](topics/gravity-ideal-gas/index.html) · [模型说明](topics/gravity-ideal-gas/README.md) |
| 统计力学 · 开放体系 | 结合、协同与滴定 | 结合多项式、Langmuir 等温式、MWC 变构、五种酸的滴定曲线与缓冲容量。 | [专题](topics/binding-and-titration/index.html) · [模型说明](topics/binding-and-titration/README.md) |
| 统计力学 · 相互作用 | 实际气体与气液共存 | 三种对势能的第二维里系数，与氩参考状态方程对照，van der Waals 等面积构造。 | [专题](topics/real-gases/index.html) · [模型说明](topics/real-gases/README.md) |
| 统计力学 · 相互作用 | 二维 Ising 模型 | Metropolis 与 Wolff 更新、含自相关的误差、温度扫描、Onsager 解与有限晶格精确值、CSV。 | [专题](topics/ising-model/index.html) · [模型说明](topics/ising-model/README.md) |
| 统计力学 · 量子 | 固体热容：Einstein 与 Debye | 铜的 NIST 低温热容、T³ 律、电子热容、等效 Debye 温度与第三定律熵。 | [专题](topics/heat-capacity-of-solids/index.html) · [模型说明](topics/heat-capacity-of-solids/README.md) |
| 统计力学 · 量子 | 量子气体：玻色与费米 | 三种统计的占据数，化学势、热容、凝聚分数，真实体系的简并判据。 | [专题](topics/quantum-gases/index.html) · [模型说明](topics/quantum-gases/README.md) |
| 统计力学 · 非平衡 | 非平衡功与 Jarzynski 等式 | 简谐势阱中的布朗粒子，功分布、Crooks 定理与自由能估计的收敛。 | [专题](topics/nonequilibrium-work/index.html) · [模型说明](topics/nonequilibrium-work/README.md) |
| 统计力学 · 自测 | 综合习题 | 16 道计算题，填数核对，附提示、解答与相关专题。 | [专题](topics/statmech-problems/index.html) · [说明](topics/statmech-problems/README.md) |
| 统计力学 · 速查 | 公式速查与中英术语 | 系综、配分函数、量子统计、涨落关系、常用积分，54 条术语，可打印。 | [专题](topics/statmech-formula-sheet/index.html) · [说明](topics/statmech-formula-sheet/README.md) |
| 热力学 · 数据 | 水的饱和蒸气压 · 参考数据实验 | NIST WebBook 的 75–95 °C 参考值和 CSV，比较中心差分、克拉佩龙方程、理想蒸气近似和 Antoine 拟合。 | [专题](topics/measured-thermodynamics/index.html) · [资料说明](topics/measured-thermodynamics/README.md) |
| CHMB23 · 第一定律 | 热与功 · 测验讲解 | 26 道选择题和 27 道判断题，两份中英对照 PDF，附两条膨胀路径的比较和逐题补充。 | [专题](topics/heat-work-quizzes/index.html) · [讲义说明](topics/heat-work-quizzes/README.md) |
| CHMB23 · 第二与第三定律 | 熵、第二定律与自由能 · 测验讲解 | 26 道选择题和 26 道判断题。判断题有中文版和英文版，共三份 PDF，附自由膨胀与热机自测及用式条件。 | [专题](topics/entropy-quizzes/index.html) · [讲义说明](topics/entropy-quizzes/README.md) |
| CHMB23 · 分步习题 | 熵、第三定律与吉布斯能 · 习题精讲 | 等温膨胀的两条路径、冰至过热蒸汽、液态汞的标准摩尔熵、等温膨胀的吉布斯能变，网页推导与一份 14 页双语 PDF。 | [专题](topics/entropy-gibbs-worked-problems/index.html) · [讲义说明](topics/entropy-gibbs-worked-problems/README.md) |
| CHMB20／CHMB23 · 相平衡 | 相平衡与单组分相变 | Focus 4 课堂讲义，吉布斯能曲线、克拉佩龙方程、水的相图与饱和沸点。附一份 18 页 PDF。 | [专题](topics/phase-equilibria-lecture/index.html) · [讲义说明](topics/phase-equilibria-lecture/README.md) |
| CHMB23 · 复习 | 第 1–3 章 · 复习速查 | 三份一页纸，包括要点清单、公式表和中英双语公式表，附公式选用指南和 NIST 数据算例。 | [专题](topics/chmb23-review-sheets/) · [讲义说明](topics/chmb23-review-sheets/README.md) |

共有 **20 个专题和 10 份 PDF**，PDF 合计 181 页。其中统计力学 14 个（12 个实验专题、1 套习题、1 份速查），热力学与课程 6 个。热与功、熵两组旧测验合计 **105 道不同的题目**（53 + 52）。熵判断题的中文与英文讲义含同一套题。另有独立的四道习题精讲和相平衡课程例题。统计力学部分有 16 道综合习题，各实验专题页末另附概念与计算练习。

## 按目标选学习路径

| 目标 | 建议顺序 | 给自己留一项检查 |
| --- | --- | --- |
| 从头学统计力学 | [微观态](topics/microstates-entropy/index.html) → [正则系综](topics/canonical-ensemble/index.html) → [速率分布](topics/maxwell-boltzmann/index.html) → [综合习题](topics/statmech-problems/index.html) | 为什么两块固体接触后相等的是温度，而能量不必相等？热容为什么等于能量涨落除以 kT²？ |
| 物理化学方向 | [分子配分函数](topics/molecular-partition-functions/index.html) → [平衡常数](topics/chemical-equilibrium/index.html) → [气柱](topics/gravity-ideal-gas/index.html) → [结合与滴定](topics/binding-and-titration/index.html) | 不查热力学表，能否由光谱常数估出一个反应的 K？气柱里的 μ − mgz 与滴定里的 −pH 各扮演什么角色？ |
| 凝聚态方向 | [实际气体](topics/real-gases/index.html) → [Ising](topics/ising-model/index.html) → [固体热容](topics/heat-capacity-of-solids/index.html) → [量子气体](topics/quantum-gases/index.html) | 平均场给出的临界行为错在哪里？磁模型中的 `exp(−ΔE/T)` 在什么条件下用于接受翻转？ |
| 涨落与非平衡 | [正则系综](topics/canonical-ensemble/index.html) → [Ising](topics/ising-model/index.html) → [非平衡功](topics/nonequilibrium-work/index.html) | 单次过程的功可以小于 ΔF 吗？这为什么不违反第二定律？ |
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

- 在 16、32、48、64 的边长中任选其一，温度可设为 1–4，初态可选随机或全同向，算法可选 Metropolis 或 Wolff。记录网格、温度、初态、无符号 32 位种子和 sweep 数。Metropolis 的每个 sweep 进行 N 次随机翻转尝试。应用参数后，可连续运行、暂停或手动推进 50 个 sweep。先热化 400 个 sweep，再每隔 5 个 sweep 采样，最多保存 600 个样本。CSV 每行记录带正负号的每自旋磁化和每自旋能量，可用这些采样值重新计算统计量。
- 在同一边长和相同初态下，依次运行 1.5、2.27、3.5 三种温度。比较平均每自旋能量、平均磁化绝对值和由能量涨落估计的每自旋热容，用 CSV 留下采样记录。用多个种子重复，可观察种子引入的统计波动。
- 用约化温度 $`T^*_c=2/\ln(1+\sqrt{2})\approx2.269185`$ 作参考。它是零场、无限正方格、最近邻均一耦合模型的精确临界点。有限网格的过渡与热容峰随尺寸变化，页面用 Kaufman 公式给出同尺寸晶格的精确值，与模拟并列。 [Ising 专题说明](topics/ising-model/README.md) · [Onsager（1944）](https://doi.org/10.1103/PhysRev.65.117)

根据采样的无量纲每自旋能量 $`e=E/(NJ)`$，每自旋热容用能量涨落估计。

```math
\frac{c}{k_\mathrm{B}} \approx
\frac{N}{(T^*)^2}\left(\left\langle e^2\right\rangle
-\left\langle e\right\rangle^2\right).
```

以下值由仓库里的模型实际运行得到。固定边长 32、种子 2026、随机初态、Metropolis 更新，每个温度各运行 3,400 个 sweep，采样 600 次。误差为计入自相关的一倍标准误，精确值指同尺寸周期晶格。

| 约化温度 | 每自旋能量（模拟） | 精确值 | 每自旋热容（模拟） | 精确值 | 平均磁化绝对值 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1.50 | −1.9516 ± 0.0010 | −1.9511 | 0.185 ± 0.011 | 0.1973 | 0.9866 ± 0.0003 |
| 2.27 | −1.4147 ± 0.0185 | −1.4322 | 1.788 ± 0.184 | 1.8503 | 0.6214 ± 0.0352 |
| 3.50 | −0.6622 ± 0.0023 | −0.6601 | 0.237 ± 0.016 | 0.2478 | 0.0611 ± 0.0023 |

临界点附近 Metropolis 的磁化自相关时间约 70 个 sweep，误差随之放大。换用 Wolff 算法后，同样长度的运行把能量误差从 0.0185 降到 0.0040。

<details>
<summary>用 Node.js 复现表中结果</summary>

```bash
node <<'JS'
const { Experiment, finiteLattice } = require('./topics/ising-model/model.js');

for (const temperature of [1.5, 2.27, 3.5]) {
  const experiment = new Experiment({ side: 32, temperature, seed: 2026, initial: 'random' });
  experiment.advance(3400);
  const { errors } = experiment;
  const exact = finiteLattice(32, temperature);
  console.log(
    temperature,
    experiment.meanEnergy.toFixed(4), errors.energy.toFixed(4), exact.energy.toFixed(4),
    experiment.heatCapacity.toFixed(4), errors.heatCapacity.toFixed(4), exact.heatCapacity.toFixed(4),
    experiment.meanAbsMagnetization.toFixed(4), errors.magnetization.toFixed(4)
  );
}
JS
```

</details>

### 分子配分函数与平衡常数

刚性转子加谐振子模型，光谱常数与离解能取自 Barklem 与 Collet（2016）的汇编，标准压强 1 bar。

```math
\frac{S_\mathrm{m}}{R}=\ln\frac{kT}{p\Lambda^3}+\frac52+\frac{S_\mathrm{rot}+S_\mathrm{vib}+S_\mathrm{el}}{R},\qquad
K^\circ=\prod_i\left(\frac{q_i^\circ}{N_\mathrm{A}}\right)^{\nu_i}e^{-\Delta E_0/RT}.
```

| 核对量 | 模型 | 参考值 | 参考来源 |
| --- | ---: | ---: | --- |
| Ar 的 S°(298.15 K)，J/(mol·K) | 154.85 | 154.85 | NASA TM-4513 |
| O₂ 的 S°(298.15 K)，J/(mol·K) | 205.13 | 205.15 | NASA TM-4513 |
| I₂ 解离 log₁₀K°(1000 K) | −2.498 | −2.511 | NASA TM-4513 |
| Ar 的 B₂(300 K)，cm³/mol | −15.50 | −15.18 | Tegeler 等（1999）状态方程 |
| LJ 流体的约化 Boyle 温度 | 3.4179 | — | 数值积分 |
| 玻色气体在 T<sub>c</sub> 的 C<sub>v</sub>/Nk | 1.92567 | 15ζ(5/2)/4ζ(3/2) | 解析式 |
| 铜的 S°(298.15 K)，J/(mol·K) | 33.45 | 33.15 ± 0.08 | CODATA |

双原子分子的熵系统性偏低，因为模型忽略非谐性与振转耦合。铜的偏差来自 NIST 低温拟合式本身：它给出的热容比 NIST-JANAF 高 1.2%–1.3%。两处偏差都在专题页里解释。[分子](topics/molecular-partition-functions/README.md) · [平衡](topics/chemical-equilibrium/README.md) · [实际气体](topics/real-gases/README.md) · [固体](topics/heat-capacity-of-solids/README.md)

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
    A["统计力学专题目录"] --> B["统计力学主线"]
    A --> C["热力学课程复习"]
    B --> D["计数与系综<br>微观态 · 正则系综 · 速率分布"]
    D --> E["分子与化学<br>配分函数 · 平衡常数 · 气柱 · 结合"]
    D --> F["相互作用<br>实际气体 · Ising"]
    D --> G["量子与非平衡<br>固体热容 · 量子气体 · Jarzynski"]
    E --> H["综合习题与公式速查"]
    F --> H
    G --> H
    C --> I["测验、公式表与分步习题"]
    C --> J["相平衡讲义、沸点与物性数据"]
    F -. 同一条共存线 .-> J
```

```text
statistical-mechanics/
├── index.html                   # 网站目录
├── README.md                    # 项目概览、操作指南、验证
├── assets/
│   ├── site.css · lab.css       # 全站样式，实验页样式与打印样式
│   ├── numerics.js              # SI 常数、对数 Γ、求积、求根、可复现随机数
│   ├── lab-kit.js               # 控件绑定、可访问的 SVG 图表、CSV 导出
│   ├── molecules.js             # 分子配分函数与平衡常数模型
│   └── molecule-reference.js    # NASA TM-4513 参考值
├── topics/<slug>/
│   ├── index.html · README.md   # 专题页与模型说明
│   ├── model.js                 # 纯计算，浏览器与 Node.js 共用
│   └── lab.js                   # 页面交互
├── .github/workflows/check-site.yml # 推送与合并请求的自动检查
├── scripts/check_site.py        # 结构、链接、资源与目录收录检查
├── scripts/render_math.mjs      # 维护用：把页面里的 TeX 转成 MathML
└── tests/*.test.js              # 与精确解、恒等式和参考数据对照的数值测试
```

站点用静态 HTML、CSS、JavaScript 和 PDF 发布。网页的链接使用相对路径，适配个人域名下的 GitHub Pages 项目子路径。在线站点当前从 `main` 分支根目录发布，本地分支的更新要合入发布分支后才会出现在公开站点。 [在线目录](https://felixjiashengfu.github.io/statistical-mechanics/) · [GitHub Pages 配置](https://api.github.com/repos/FelixJiashengFu/statistical-mechanics/pages)

## 从源码验证与维护

### 本地检查

```bash
# Python 3.10+
python3 scripts/check_site.py

# Node.js 20+
node --test tests/*.test.js
```

站点检查覆盖本地网页链接、资源路径、HTML 元数据、重复 ID、页面片段和部分 Markdown 链接，并要求每个专题都有 README 且被首页与本索引收录。数值测试按四类依据核对模型：精确解（4 × 4 Ising 完全枚举、Onsager 与 Kaufman 解、多重对数）、热力学恒等式（C = dU/dT、van ’t Hoff 斜率、涨落与响应）、参考数据（NASA、NIST、氩状态方程）以及带误差棒的模拟。习题答案由模型独立重算。GitHub Actions 对推送和合并请求运行检查。 [检查脚本](scripts/check_site.py) · [数值测试](tests) · [工作流](.github/workflows/check-site.yml)

在浏览器中复查目录的所有专题链接、专题返回入口、PDF 打开、键盘操作和窄屏布局。调整温度、气体或模拟参数后，核对状态标签、读数、单位和导出数据。对照上面的计算点来验证结果，再断开外网或拦截外部请求，确认本地内容仍可读取。

### 新增或修订专题

1. 在 `topics/<slug>/` 中使用稳定的全小写英文路径，提供 `index.html` 和 `README.md`。入口和资源使用相对链接，网页标注适用目标和推荐先修内容。
2. 计算写进 `model.js`，不碰 DOM，浏览器用全局变量、Node.js 用 `module.exports`。界面用 `assets/lab-kit.js`，图表会自动带有悬停读数、键盘操作、数值表和 CSV。公式可先用 `\(…\)` 与 `\[…\]` 写 TeX，再运行 `npm install --no-save temml && node scripts/render_math.mjs <页面>` 转成 MathML，TeX 源保留在 `annotation` 里。
3. 给交互注明输入范围、默认值、单位、物理假设和一个可复算例子。模拟另记随机种子、初态、热化和采样方式。比较真实数据时，写明版本、有效范围及数据与导出列的含义。
4. 给课程讲义记录课程、主题、语言、题数或页数及日期。同题多语种共享题目计数，讲义勘误注明页码或题号、原式、修正式和条件。
5. 更新根目录入口、这份索引和相关专题的交叉链接。运行本地检查并打开受影响的页面。原文件改名会影响直达链接，提交时说明路径变更。

## 来源、版本与许可

- `k_B = 1.380649 × 10⁻²³ J/K` 是 SI 定义的精确值。统一原子质量单位与千克的换算采用 2022 CODATA 推荐值。 [BIPM SI 定义常数](https://www.bipm.org/en/measurement-units/si-defining-constants/) · [NIST CODATA 原子质量常数](https://physics.nist.gov/cgi-bin/cuu/Value?u)
- 分子常数取自 Barklem 与 Collet（2016）及 Irikura（2007），热力学参考值取自 NASA TM-4513，氩取自 Tegeler 等（1999），铜取自 NIST 低温材料数据库，酸的 pKa 取自 Goldberg 等（2002）。各专题 README 列出 DOI 与取值条件。 [分子](topics/molecular-partition-functions/README.md) · [实际气体](topics/real-gases/README.md) · [固体](topics/heat-capacity-of-solids/README.md) · [结合与滴定](topics/binding-and-titration/README.md)
- 课程讲义保留原文件日期和版本。标准大气、水的饱和曲线、Ising 临界温度均按各自的参考模型和适用条件引用。 [气柱](topics/gravity-ideal-gas/README.md) · [物性资料](topics/measured-thermodynamics/index.html) · [Ising](topics/ising-model/index.html)
- 项目目录沿用作者的 `pde-visualization` 专题组织方式。本页借鉴作者 `particle-rust` 中文 README 的实验、数学模型和复现说明结构。 [pde-visualization](https://github.com/FelixJiashengFu/pde-visualization) · [particle-rust 中文 README](https://github.com/FelixJiashengFu/particle-rust/blob/4cacc6502d7a558b41c3056cf1c2412037faea13/README.zh-CN.md)
- 课程资料归属按讲义内的注明信息。仓库当前没有单独的许可证文件。
