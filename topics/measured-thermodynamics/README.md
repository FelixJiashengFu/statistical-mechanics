# 水的饱和蒸气压 · 参考数据实验

用真实水物性的参考表值，检查纯水液–汽共存线上压力随温度变化的速率。可以比较两种近似造成的偏差，练习把相平衡方程与工程物性表对应起来。

- [打开实验页](index.html)
- [下载水的饱和物性 CSV](water-saturation-nist.csv)
- [复习相平衡、克拉佩龙方程与沸点计算](../phase-equilibria-lecture/index.html)

## 数据说明

CSV 收录 75、80、85、90 和 95 °C 五个饱和温度点。每个温度下，饱和液相和饱和汽相共用一个饱和压力 p<sub>sat</sub>，各有自己的比焓 h 和比体积 v。压力从 bar 乘以 100 转为 kPa，其余列保留源表的单位和显示位数。表值由 NIST Chemistry WebBook 根据 IAPWS-95 状态方程计算。它们是参考值，数值验证也共用这一物性来源。

| CSV 列名 | 量 | 单位 |
| --- | --- | --- |
| `temperature_c` | 饱和温度 t | °C |
| `pressure_kpa` | 饱和蒸气压 p<sub>sat</sub> | kPa |
| `liquid_enthalpy_kj_per_kg` | 饱和液相比焓 h<sub>f</sub> | kJ/kg |
| `vapor_enthalpy_kj_per_kg` | 饱和汽相比焓 h<sub>g</sub> | kJ/kg |
| `liquid_specific_volume_m3_per_kg` | 饱和液相比体积 v<sub>f</sub> | m³/kg |
| `vapor_specific_volume_m3_per_kg` | 饱和汽相比体积 v<sub>g</sub> | m³/kg |

## 操作和复算

1. 在网页上选择 80、85 或 90 °C。每个中心温度的两侧各有一个间隔 5 K 的表值。75 和 95 °C 用作差分端点。
2. 用两端压力差除以 10 K，得到中心差分斜率。用当前行的绝对温度 `T = t + 273.15`、两相比焓差 `Δh = h_g − h_f`、比体积差 `Δv = v_g − v_f`，按克拉佩龙方程求 `Δh / (T × Δv)`。
3. 用当前行的 Δh 和 p<sub>sat</sub> 求 `Δh × p_sat / (R_v × T²)`，以量化忽略液体体积并把蒸汽作为理想气体造成的总偏差。采用 IAPWS-95 的水蒸气比气体常数 `R_v = 0.46151805 kJ/(kg·K)`。这一步仍使用对应温度的汽化焓。
4. 以克拉佩龙斜率为基准计算 `100 × (估算斜率 − 基准斜率) / 基准斜率`。把 NIST 的步长改为 1 °C，以 84 和 86 °C 两点复算 85 °C 的有限差分，得到约 2.269078 kPa/K，与 ±5 K 的结果比较。

85 °C 时，Δh 为 2295.3131 kJ/kg，Δv 约为 2.82480647 m³/kg。克拉佩龙斜率为 2.268759 kPa/K，±5 K 的中心差分为 2.276729 kPa/K（+0.351%），理想蒸汽近似为 2.243645 kPa/K（−1.107%）。近似结果的偏差反映本数据区间与所选模型假设。

可以进一步试用 NIST 公布的 Bridgeman 与 Aldrich（1964）水的 Antoine 系数 `A = 5.08354`、`B = 1663.125`、`C = −45.622`。在其 344–373 K 标示范围内，以 K 为温度数值求 `p_sat (bar) = 10^(A − B/(T + C))`。85 °C 时约为 57.811842 kPa，相比该温度的 IAPWS-95 表值 57.866972 kPa 低约 0.095%。标准大气压 101.325 kPa 下的沸点已超过这组系数的上限，可到[纯水平衡沸点计算器](../phase-equilibria-lecture/index.html#boiling-calculator)比较。

## 参考资料

2026-12-10 核对以下来源。重新查询物性时，在流体入口选择 Water、摄氏度、bar、kg/m³、kJ/kg 和默认参考态，在 “Saturation properties — temperature increments” 下取 75 到 95 °C、步长 5 °C，分别查看 Liquid Phase Data 和 Vapor Phase Data。

- NIST Chemistry WebBook，Standard Reference Database 69。此处保存了相同的温度设置及 8 位输出精度。[流体物性入口](https://webbook.nist.gov/chemistry/fluid/) · [原始查询](https://webbook.nist.gov/cgi/fluid.cgi?TLow=75&THigh=95&TInc=5&Digits=8&ID=C7732185&Action=Load&Type=SatP&TUnit=C&PUnit=bar&DUnit=kg%2Fm3&HUnit=kJ%2Fkg&WUnit=m%2Fs&VisUnit=uPa*s&STUnit=N%2Fm&RefState=DEF)
- Wagner, W. 与 Pruß, A.（2002），*The IAPWS Formulation 1995 for the Thermodynamic Properties of Ordinary Water Substance for General and Scientific Use*。相关发布文件的式（3）给出比气体常数。[原文 DOI](https://doi.org/10.1063/1.1461829) · [IAPWS R6-95(2018)](https://iapws.org/documents/release/IAPWS-95)
- Bridgeman, O. C. 与 Aldrich, E. W.（1964），*Vapor Pressure Tables for Water*。这里使用 NIST 根据该文资料拟合的 344–373 K 参数。[原文 DOI](https://doi.org/10.1115/1.3687121) · [NIST 相变数据](https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4#Thermo-Phase)
