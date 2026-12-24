# 结合、协同与滴定

[打开专题](index.html) · [返回专题库](../../README.md)

把巨正则系综用于一个多位点分子。同一个结合多项式给出 Langmuir 等温式、协同结合、滴定曲线和缓冲容量。

## 参数与读数

| 控制项 | 范围与默认值 | 含义 |
| --- | --- | --- |
| 结合模型 | MWC、环上近邻耦合、独立位点 | 默认 MWC，n = 4，L = 10⁴，c = 0.01 |
| 近邻作用能 J | −4 至 4 kT，默认 −2 | 负值为吸引，只用于环模型 |
| 酸 | 乙酸、碳酸、磷酸、柠檬酸、甘氨酸 | 25 °C、零离子强度的 pKa |
| 浓度、pH | 10⁻³–1 mol/L，0–14 | 默认 0.1 mol/L，pH 7.4 |

每幅图都可用鼠标、触摸或键盘左右键读点，展开「数值表与 CSV」可查看并下载曲线数据。

## 模型

- Ξ(x) = Σβ<sub>j</sub>x<sup>j</sup>。平均结合数与方差由占据概率直接求和。
- Hill 斜率按 Var(N)/[nθ(1 − θ)] 计算，等于 ln[θ/(1 − θ)] 对 ln x 的斜率。
- 环模型枚举全部 2<sup>n</sup> 个占据构型。
- 缓冲容量 β = ln10·([H⁺] + [OH⁻] + C·Var(n))，pK<sub>w</sub> = 13.995。忽略稀释与活度系数。
- MWC 参数是教学取值，释氧量按 x₅₀ = 27 mmHg 换算。

## 核对点

- 默认 MWC 参数的半饱和 Hill 斜率为 3.008，此时 Lc² = 1。
- 磷酸在 pH 7.4 时 ⟨n⟩ = 1.386，Var = 0.237，0.1 mol/L 时 β = 0.0546 mol/L。
- 测试中将 β 与滴定曲线的数值斜率逐点比较。

从仓库根目录运行对应测试：

```sh
node --test tests/binding-and-work.test.js
```

## 来源

- Goldberg、Kishore 与 Lennen（2002），缓冲剂电离热力学。[Journal of Physical and Chemical Reference Data](https://doi.org/10.1063/1.1416902)
- Monod、Wyman 与 Changeux（1965）。[Journal of Molecular Biology](<https://doi.org/10.1016/S0022-2836(65)80285-6>)
- Langmuir（1918）。[Journal of the American Chemical Society](https://doi.org/10.1021/ja02242a004)
