# 非平衡功与 Jarzynski 等式

[打开专题](index.html) · [返回专题库](../../README.md)

在有限时间内拉紧布朗粒子的简谐势阱，从功的分布恢复平衡自由能差，并检验 Crooks 定理。

## 参数与读数

| 控制项 | 范围与默认值 | 含义 |
| --- | --- | --- |
| 刚度比 k₁/k₀ | 1.5–16，默认 4 | ΔF = ½ ln(k₁/k₀) |
| 过程时长 | 10⁻²–10²，单位 γ/k₀，默认 1 | 越短耗散越大 |
| 重复次数 | 500–20000，默认 5000 | 正、反向各一组 |
| 随机种子 | 默认 2026 | 反向过程用种子 + 1 |

每幅图都可用鼠标、触摸或键盘左右键读点，展开「数值表与 CSV」可查看并下载曲线数据。

## 模型

- 协议分 100 步。每步先在固定位置改变刚度并记功 ½Δk·x²，再用 Ornstein–Uhlenbeck 精确传播子弛豫。Jarzynski 等式对该离散协议严格成立。
- 平均功由位置方差的递推精确计算，与模拟平均并列显示。
- ΔF 估计的标准误用 delta 方法，适用于 e<sup>−W</sup> 方差有限的情形（拉紧过程满足，快速放松且 k₁ > 2k₀ 时不满足）。

## 核对点

- 刚度比 4、时长 1、种子 2026、2 万次：⟨W⟩ 解析值 0.9361，Jarzynski 估计 0.6943 ± 0.0035，精确 ΔF = 0.6931（均以 kT 计）。
- 测试同时检验正反向数据满足 Bennett 接受比条件。

从仓库根目录运行对应测试：

```sh
node --test tests/binding-and-work.test.js
```

## 来源

- Jarzynski（1997）。[Physical Review Letters](https://doi.org/10.1103/PhysRevLett.78.2690)
- Crooks（1999）。[Physical Review E](https://doi.org/10.1103/PhysRevE.60.2721)
- Liphardt 等（2002）。[Science](https://doi.org/10.1126/science.1071152)
