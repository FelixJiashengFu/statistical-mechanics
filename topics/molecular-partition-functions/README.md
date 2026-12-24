# 分子配分函数与标准熵

[打开专题](index.html) · [返回专题库](../../README.md)

由光谱常数计算原子与双原子分子的标准熵和热容，与 NASA TM-4513 参考值对照，并讨论氢的自旋异构体。

## 参数与读数

| 控制项 | 范围与默认值 | 含义 |
| --- | --- | --- |
| 分子 | Ar、H₂、D₂、HD、N₂、O₂、CO、HCl、Cl₂、HI、I₂ | 默认 N₂ |
| 温度 | 100–2000 K，默认 298 K | 理想气体 |
| 压强 | 10⁻³–10² bar，默认 1 bar | 只影响平动熵 |
| 自旋异构体 | H₂ 或 D₂，10–450 K | 转动热容与平衡占比 |

每幅图都可用鼠标、触摸或键盘左右键读点，展开「数值表与 CSV」可查看并下载曲线数据。

## 模型

- 平动用 Sackur–Tetrode 方程。转动逐级求和，用 B₀ = B<sub>e</sub> − α<sub>e</sub>/2。振动为谐振子，频率取基频 ω<sub>e</sub> − 2ω<sub>e</sub>x<sub>e</sub>，从 v = 0 量起。电子项包含 O₂ 的 a¹Δ<sub>g</sub> 以及 O、I 原子的精细结构。
- H₂、D₂ 用核自旋统计权重的奇偶 J 求和，再除以总核自旋简并度，与热化学表的惯例一致。
- 忽略非谐性、离心伸长与振转耦合，因此熵系统性偏低。
- 模型代码在 [`assets/molecules.js`](../../assets/molecules.js)，参考值在 [`assets/molecule-reference.js`](../../assets/molecule-reference.js)，与[化学平衡专题](../chemical-equilibrium/README.md)共用。

## 核对点

- 298.15 K 的标准熵：Ar 154.85（参考 154.85），N₂ 191.60（191.61），O₂ 205.13（205.15），I₂ 260.58（260.69），单位 J/(mol·K)。
- 平衡仲氢占比：298.15 K 为 25.07%，77 K 为 50.7%，20 K 为 99.8%。

从仓库根目录运行对应测试：

```sh
node --test tests/molecules.test.js
```

## 来源

- Barklem 与 Collet（2016），光谱常数。[Astronomy & Astrophysics](https://doi.org/10.1051/0004-6361/201526961) · [数据](https://github.com/barklem/public-data)
- Irikura（2007），H₂、HD、D₂。[Journal of Physical and Chemical Reference Data](https://doi.org/10.1063/1.2436891)
- McBride、Gordon 与 Reno（1993），NASA TM-4513。[NTRS](https://ntrs.nasa.gov/citations/19940013151)，系数取自 [Cantera 的 nasa_gas.yaml](https://github.com/Cantera/cantera/blob/main/data/nasa_gas.yaml)
- Dennison（1927）。[Proceedings of the Royal Society A](https://doi.org/10.1098/rspa.1927.0105)
