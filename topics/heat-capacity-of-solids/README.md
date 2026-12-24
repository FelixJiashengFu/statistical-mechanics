# 固体热容：Einstein 与 Debye

[打开专题](index.html) · [返回专题库](../../README.md)

用 NIST 低温数据库的铜比热拟合检验 Einstein 与 Debye 模型，讨论 T³ 律、电子热容与第三定律熵。

## 参数与读数

| 控制项 | 范围与默认值 | 含义 |
| --- | --- | --- |
| Θ<sub>D</sub> | 150–500 K，默认 307 K | 对 20 个温度点的最佳拟合 |
| Θ<sub>E</sub> | 100–400 K，默认 224 K | 同上 |
| 电子项 | 默认加入 | γ = 0.695 mJ/(mol·K²) |

每幅图都可用鼠标、触摸或键盘左右键读点，展开「数值表与 CSV」可查看并下载曲线数据。

## 模型

- Einstein 与 Debye 函数按定义求值，Debye 积分用复合 Gauss–Legendre 求积。
- 铜数据为 NIST 对 OFHC 铜给出的 log₁₀–log₁₀ 多项式（4–300 K），乘以 63.546 g/mol。图中圆点是拟合式取值，不是测量点。
- 等效 Debye 温度由 C<sub>p</sub> − γT 反解，未扣除 C<sub>p</sub> − C<sub>v</sub>，所以高温端向下弯。

## 核对点

- C<sub>Debye</sub>(T = Θ<sub>D</sub>)/3R = 0.95173。
- 拟合式积分得 S°(298.15 K) = 33.45 J/(mol·K)，CODATA 为 33.15 ± 0.08。拟合的热容比 NIST-JANAF 高 1.2%–1.3%，这解释了差值。

从仓库根目录运行对应测试：

```sh
node --test tests/quantum-and-matter.test.js
```

## 来源

- [NIST 低温材料数据库，OFHC Copper](https://trc.nist.gov/cryogenics/materials/OFHC%20Copper/OFHC_Copper_rev1.htm)
- [NIST-JANAF 铜表](https://janaf.nist.gov/tables/Cu-001.html) · [NIST WebBook 铜的标准熵](https://webbook.nist.gov/cgi/cbook.cgi?ID=C7440508&Mask=2)
- Einstein（1907）。[Annalen der Physik](https://doi.org/10.1002/andp.19063270110) · Debye（1912）。[Annalen der Physik](https://doi.org/10.1002/andp.19123441404)
