# 《代入算》12 篇真实知乎回答无缓存冷编译盲测报告

- 运行时间：2026-12-06T05:06:55.994Z
- 实测通道：`grok-cli`（无缓存、单次用户请求、真实知乎回答正文）
- 可算回答通过：**3/8**｜缺参/纯观点正确处置：**3/4**｜总正确处置：**6/12**
- 耗时：成功样本 P50 = **31.8s**，全量 12 篇 P95 = **45.0s**
- 状态分布：`{"blocked":5,"http_504":4,"verified":3}`

| ID | 类别 | 题材 | 答主 | 状态 | 耗时(s) | 算得差额 | 缺参/原因 | 判定 |
|---|---|---|---|---|---:|---|---|---|
| bt-01 | missing_param | loan | [风芝微笑](https://www.zhihu.com/question/2011761794591504314/answer/2012147725634917914) | blocked | 33.2 | 290000 | mismatch:每年省利息对不上：原文 2900，算得 290000 | PASS |
| bt-02 | calculable | car | [你看我还有机会吗](https://www.zhihu.com/question/2078379707381310758/answer/2078806955662090387) | blocked | 41.1 | — | dimension:saveHome的乘积单位应为可乘结果，声明为 1 | FAIL |
| bt-03 | calculable | air_conditioner | [淡定的飘过](https://www.zhihu.com/question/601063590/answer/3105951034) | http_504 | 45.0 | — | — | FAIL |
| bt-04 | calculable | membership | [pansz](https://www.zhihu.com/question/396569531/answer/1918957129974407979) | verified | 35.2 | 370 | derived:原例指标吻合范围之外的净差额是推演所得 | PASS |
| bt-05 | calculable | coffee | [乔克叔叔](https://www.zhihu.com/question/2053081223438902469/answer/2053441050275058639) | http_504 | 45.0 | — | — | FAIL |
| bt-06 | calculable | housing | [在路上](https://www.zhihu.com/question/512473020/answer/3421998667) | http_504 | 45.0 | — | — | FAIL |
| bt-07 | calculable | coffee | [庙堂之外](https://www.zhihu.com/question/2091950686372093952/answer/2093318823114028209) | verified | 34.4 | 34 | — | PASS |
| bt-08 | calculable | fitness | [范逸超](https://www.zhihu.com/question/1968273044230346068/answer/1994855903007109680) | verified | 31.8 | 600 | derived:原例指标吻合范围之外的净差额是推演所得 | PASS |
| bt-09 | calculable | fitness | [Neooo](https://www.zhihu.com/question/283996130/answer/2106397694579185275) | blocked | 43.0 | — | dimension:ticketSpend的乘积单位应为可乘结果，声明为 1 | FAIL |
| bt-10 | missing_param | car | [亲姐没有干姐好](https://www.zhihu.com/question/2040887249366210304/answer/2084317790006142398) | http_504 | 45.0 | — | — | FAIL |
| bt-11 | opinion_only | car | [伏罗希洛夫射手](https://www.zhihu.com/question/623677546/answer/3234302347) | blocked | 4.8 | — | no_relation:这段没有可复算的数量关系 | PASS |
| bt-12 | opinion_only | car | [用户名必填](https://www.zhihu.com/question/504476372/answer/2060066247568577281) | blocked | 5.4 | — | no_relation:这段没有可复算的数量关系 | PASS |
