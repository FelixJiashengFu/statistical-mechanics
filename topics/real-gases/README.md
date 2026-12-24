# 实际气体与气液共存

[打开专题](index.html) · [返回专题库](../../README.md)

由分子对势能积分第二维里系数，与氩的参考状态方程对照。对 van der Waals 流体作 Maxwell 等面积构造。

## 参数与读数

| 控制项 | 范围与默认值 | 含义 |
| --- | --- | --- |
| 势能 | Lennard-Jones、方阱（宽 1.5σ）、硬球 | 默认 LJ |
| ε/k、σ | 20–250 K，2.5–4.5 Å | 默认 120 K、3.40 Å |
| 温度 | 100–700 K，默认 300 K | B₂ 与 10 bar 下的压缩因子 |
| T/Tc | 0.7–1.2，默认 0.85 | van der Waals 等温线 |

每幅图都可用鼠标、触摸或键盘左右键读点，展开「数值表与 CSV」可查看并下载曲线数据。

## 模型

- B₂ = −2πN<sub>A</sub>∫(e<sup>−u/kT</sup> − 1)r²dr。LJ 势在 r = 6σ 以外用解析尾项，方阱与硬球用闭式。
- van der Waals 流体以临界量约化。共存压强由 ∫p dv = p(v<sub>g</sub> − v<sub>l</sub>) 二分求解，失稳边界由 ∂p/∂v = 0 求得。
- 模型为经典统计，不含量子修正。

## 核对点

- LJ 流体的约化 Boyle 温度为 3.4179。
- 氩在 200–700 K 的 B₂ 与参考状态方程相差不超过 0.4 cm³/mol，100 K 时相差约 10 cm³/mol。
- T/Tc = 0.85 时 p/pc = 0.5045，v/vc = 0.553 与 3.128。

从仓库根目录运行对应测试：

```sh
node --test tests/quantum-and-matter.test.js
```

## 来源

- Tegeler、Span 与 Wagner（1999），氩的参考状态方程。[Journal of Physical and Chemical Reference Data](https://doi.org/10.1063/1.556037)。参考点由 [CoolProp](https://doi.org/10.1021/ie4033999) 8.1.0 在 10 Pa 计算
- Rahman（1964），氩的 LJ 参数。[Physical Review](https://doi.org/10.1103/PhysRev.136.A405)
- Guggenheim（1945），对应态原理。[The Journal of Chemical Physics](https://doi.org/10.1063/1.1724033)
