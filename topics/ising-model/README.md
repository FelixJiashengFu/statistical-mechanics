# 二维 Ising 模型

[打开交互实验](index.html) · [返回专题库](../../README.md)

页面在浏览器本地运行二维零外场 Ising 模型。可比较自旋区域、每自旋能量、有符号磁化、平均绝对磁化与由能量涨落估算的热容，并与同尺寸晶格的精确值对照。温度扫描在 13 个温度上重复实验，叠加 Onsager 解。

## 参数与操作

| 参数 | 可选值 | 含义 |
| --- | --- | --- |
| 晶格边长 L | 16、32、48、64 | 自旋总数为 L²，边缘周期相接 |
| 温度 T | 1.00–4.00，步进 0.01 | 以 J/k<sub>B</sub> 为单位 |
| 随机种子 | 0–4294967295 | 相同参数产生相同的伪随机序列 |
| 初始自旋 | 随机、全部向上 | 比较初态对预热和采样的影响 |
| 更新算法 | Metropolis、Wolff | 逐个自旋或整簇翻转 |

填写参数后按「应用参数并重置」。用「运行」或「推进 50 扫描」演化，自动运行可暂停。预热为 400 扫描，第 405 次扫描记下第一组，之后每 5 扫描取一次，共 600 组，最后一组在第 3400 次扫描记录。「下载采样 CSV」也可导出尚未跑完的实验。

| CSV 列 | 内容 |
| --- | --- |
| `side,temperature,seed,initial` | 晶格边长、约化温度、种子、初态（`random` 或 `aligned`） |
| `warmup,interval,sweep` | 预热长度、采样间隔、该行的扫描序号 |
| `energy_per_spin,magnetization_per_spin` | 每自旋能量和有符号磁化 |
| `algorithm` | `metropolis` 或 `wolff` |

## 推导与复现

Hamiltonian 为 E = −J Σ⟨i,j⟩ sᵢsⱼ，每条周期近邻边计一次。一次翻转的能量差为 2J sᵢ Σⱼ sⱼ，其中 j 遍历 i 的四个近邻。Metropolis 接受率为 min{1, exp[−ΔE/(k<sub>B</sub>T)]}。一次扫描指 L² 次有放回位置抽取。代码以 J = k<sub>B</sub> = 1 计算，热容估计为 N Var(e)/T²，其中 e = E/N，Var 使用已采样序列的总体中心二阶矩。

零外场无限晶格的精确临界温度为 2/ln(1 + √2) ≈ 2.269185。可用不同种子、不同初态、不同边长作重复对照。

## 精确值与误差

- 无限晶格的能量、热容用 Onsager 解，自发磁化用 Yang 的公式，椭圆积分用算术–几何平均求值。
- 有限 L × L 周期晶格的 ln Z 用 Kaufman 公式，能量与热容由数值导数得到。测试以 4 × 4 晶格的 2¹⁶ 个组态完全枚举核对。
- 能量与 |m| 的标准误为 √(2τσ²/n)，积分自相关时间 τ 自洽截断于 6τ。热容误差用 20 块 jackknife。L = 16 的 40 组独立种子给出的方均根偏离为 0.93–1.15 倍标准误。
- 一次 Wolff 扫描是固定数目的簇，数目在预热期按平均翻转约 N 个自旋确定，之后冻结。

L = 32、T = 2.27、种子 2026、随机初态时，Metropolis 的磁化自相关时间约 70 次扫描，Wolff 不超过采样间隔 5。

首页快照取 L = 64、T = 2.27、种子 2026、随机初态下第 800 次扫描的中间 32 行。应用参数后连续按 16 次「推进 50 扫描」即可在晶格图中找到同一图案。

从仓库根目录运行单元测试：

```sh
node --test tests/ising.test.js
```

- Onsager（1944），零外场二维方晶格精确结果。[Physical Review](https://doi.org/10.1103/PhysRev.65.117)
- Kaufman（1949），有限晶格的配分函数。[Physical Review](https://doi.org/10.1103/PhysRev.76.1232)
- Yang（1952），自发磁化。[Physical Review](https://doi.org/10.1103/PhysRev.85.808)
- Wolff（1989），集团更新。[Physical Review Letters](https://doi.org/10.1103/PhysRevLett.62.361)
- Metropolis 等（1953），原始蒙特卡洛算法。[The Journal of Chemical Physics](https://doi.org/10.1063/1.1699114) · [美国能源部档案报告](https://www.osti.gov/biblio/4390578)
