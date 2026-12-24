# 统计力学综合习题

[打开习题](index.html) · [公式速查](../statmech-formula-sheet/index.html) · [返回专题库](../../README.md)

16 道计算题，分为计数与系综、气体与分子、化学平衡与结合、凝聚态与非平衡四组。每题可填数自测，附提示、解答和相关专题链接。

## 核对规则

- 接受普通小数、`1.05e-12` 和 `1.05×10^-12`。按相对误差判定，每题的允许误差写在 [`answers.js`](answers.js)。
- 答案为手算值。测试用站内模型独立重算，要求偏差不超过允许误差的一半，避免把正确的高精度答案判错。
- 答题进度只留在当前页面，刷新后清空，不上传。

```sh
node --test tests/problems.test.js
```

## 新增题目

在 `answers.js` 添加答案，在 `index.html` 添加同名的 `data-problem` 表单，再在 `tests/problems.test.js` 写出独立的重算式。三处编号不一致时测试会失败。
