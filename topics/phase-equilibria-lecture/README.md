# 相平衡与单组分相变 · 精讲讲义

本专题用摩尔吉布斯能解释纯物质的相稳定性，用水的饱和蒸气压关联式复算高海拔课堂例题。PDF 扉页注明它依据 CHMB20H3 / CHMB23H3 Focus 4（Physical Transformations）的 2026-11-09 课堂录像整理。

[在线专题](https://felixjiashengfu.github.io/statistical-mechanics/topics/phase-equilibria-lecture/) · [网页源文件](index.html)

| 文件 | 内容 | 规模 |
| --- | --- | --- |
| [精讲讲义](CHMB20_23_%E7%9B%B8%E5%B9%B3%E8%A1%A1%E4%B8%8E%E5%8D%95%E7%BB%84%E5%88%86%E7%9B%B8%E5%8F%98%E7%83%AD%E5%8A%9B%E5%AD%A6_%E7%B2%BE%E8%AE%B2%E8%AE%B2%E4%B9%89_2026-11-10.pdf) | 克劳修斯不等式、吉布斯能的全微分、相稳定性、克拉佩龙方程、冰 Ih 与水的相图、Andrews 等温线及 Lennard-Jones 模型。第 16–18 页有三道编号习题。 | 18 页 · 2026-11-10 |

## 跟着例题复算

1. 先用第 3–10 页的关系比较各相的摩尔吉布斯能。沿相界线设两相化学势相等，推导 dp/dT = ΔH<sub>m</sub>/(T ΔV<sub>m</sub>)。
2. 在[纯水平衡沸点计算](https://felixjiashengfu.github.io/statistical-mechanics/topics/phase-equilibria-lecture/#boiling-calculator)选择 **0.5 atm**，对应习题 2 给定的 50.6625 kPa。IAPWS 参考关联式给出 **81.64 °C**，讲义的恒气化焓近似给出 **81.27 °C**。再用 **1 bar**、**1 atm** 检查单位换算。
3. 琢磨冰刀题时，先用 ΔT ≈ (−0.074 K/MPa) Δp 估算近三相点的熔点移动，再说清压力和相线的适用范围。网页列出了微分功、临界温度、蒸发冷却和等温结线的[勘误与适用条件](https://felixjiashengfu.github.io/statistical-mechanics/topics/phase-equilibria-lecture/#errata)。
4. 用参考表的饱和焓和体积进一步检验克拉佩龙斜率。[饱和蒸气压数据实验](../measured-thermodynamics/)

计算器输入绝对压力 0.612–22 064 kPa。凡在 20–200 kPa 的课程比较区间内，同时显示两种温度和差值。浏览器禁用 JavaScript 时，模型说明仍提供四个对算实例。[计算器代码](boiling.js)

## 数据出处

- 饱和蒸气压使用式 (1)，在 273.16–647.096 K 之间二分求逆。[IAPWS SR1-86(1992)](https://iapws.org/technical-guidance/release/Supp-sat)
- 冰 Ih 的熔化与升华曲线可用来核对固相边界。[IAPWS R14-08(2011)](https://iapws.org/technical-guidance/release/MeltSub)
- IAPWS-95 给出普通水参考状态方程及 647.096 K、22.064 MPa 临界参数。[IAPWS R6-95(2018)](https://iapws.org/technical-guidance/release/IAPWS-95)
