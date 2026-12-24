# 从光谱到平衡常数

[打开专题](index.html) · [返回专题库](../../README.md)

用配分函数与离解能计算六个气相反应的标准平衡常数，与 NASA TM-4513 参考值对照，并给出解离度。

## 参数与读数

| 控制项 | 范围与默认值 | 含义 |
| --- | --- | --- |
| 反应 | I₂、H₂、O₂、N₂ 解离，HI 合成，H₂/D₂ 交换 | 默认 I₂ ⇌ 2 I |
| 温度 | 200–8000 K，默认 1200 K | 切换反应时自动移到合适的温度 |
| 总压 | 10⁻⁴–10² bar，默认 0.01 bar | 只影响解离度 |

每幅图都可用鼠标、触摸或键盘左右键读点，展开「数值表与 CSV」可查看并下载曲线数据。

## 模型

- K° = Π(q°/N<sub>A</sub>)<sup>ν</sup> exp(−ΔE₀/RT)，标准压强 1 bar，各分子的能量从自身基态量起。
- 解离反应的 ΔE₀ 取离解能 D₀。H₂/D₂ 交换的 ΔE₀ = 0.655 kJ/mol 由 ω<sub>e</sub>/2 − ω<sub>e</sub>x<sub>e</sub>/4 的零点能差得到。
- 纯 X₂ 出发时 α = [K/(K + 4p/p°)]<sup>1/2</sup>。
- 分子模型与[分子配分函数专题](../molecular-partition-functions/README.md)相同。

## 核对点

- log₁₀K° 与参考值在 298–3000 K 的偏差不超过 0.1。最大偏差来自 N₂ 离解能取值不同。
- I₂ 在 1200 K、1 bar 的解离度为 0.131，0.01 bar 时为 0.798。
- H₂ + D₂ ⇌ 2 HD 的 K 在 298.15 K 为 3.261，高温趋于 4。

从仓库根目录运行对应测试：

```sh
node --test tests/molecules.test.js
```

## 来源

- Barklem 与 Collet（2016），D₀ 与光谱常数。[Astronomy & Astrophysics](https://doi.org/10.1051/0004-6361/201526961)
- McBride、Gordon 与 Reno（1993）。[NASA TM-4513](https://ntrs.nasa.gov/citations/19940013151)
- Urey（1947）。[Journal of the Chemical Society](https://doi.org/10.1039/JR9470000562)
