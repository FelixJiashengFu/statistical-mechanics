# 微观态、熵与温度

[打开专题](index.html) · [返回专题库](../../README.md)

两块 Einstein 固体交换能量量子。页面精确计算每种能量分配的微观态数，并用可逆的随机交换演示趋向平衡。

## 参数与读数

| 控制项 | 范围与默认值 | 含义 |
| --- | --- | --- |
| N<sub>A</sub>、N<sub>B</sub> | 5–1000，步长 5，默认 30 | 每块固体的振子数 |
| q/N | 0.2–4，默认 1 | 每个振子的平均能量份数，总份数取整 |
| 随机种子 | 0–4294967295，默认 2026 | 只影响随机交换的轨迹 |

每幅图都可用鼠标、触摸或键盘左右键读点，展开「数值表与 CSV」可查看并下载曲线数据。

## 模型

- 微观态数 Ω(N, q) = C(q + N − 1, q)，用对数 Γ 函数计算，不做 Stirling 近似。
- A 分得 q<sub>A</sub> 份的概率为 Ω<sub>A</sub>Ω<sub>B</sub>/Ω<sub>总</sub>，是 β-二项分布，均值 qN<sub>A</sub>/N，方差 qN<sub>A</sub>N<sub>B</sub>(N + q)/[N²(N + 1)]。
- kT/ε 由 ln Ω 的中心差分给出，大系统极限为 1/ln(1 + N/q)。
- 随机交换每次任选有序的一对振子，若前者非零就搬一份给后者。正反跃迁概率相同，故微观态的平稳分布均匀。横轴是尝试次数，不是物理时间。

## 核对点

- N<sub>A</sub> = N<sub>B</sub> = 100、q = 200 时，相对宽度约 9.98%，能量全在 A 的概率约 2.7 × 10⁻³⁸。
- N<sub>A</sub> = 200、N<sub>B</sub> = 800、q = 1000 时，⟨q<sub>A</sub>⟩ = 200，σ ≈ 17.9。

从仓库根目录运行对应测试：

```sh
node --test tests/ensembles.test.js
```

## 来源

- Einstein（1907）。[Annalen der Physik](https://doi.org/10.1002/andp.19063270110)
- Moore 与 Schroeder（1997）。[American Journal of Physics](https://doi.org/10.1119/1.18490)
