# NolanVideo · 使用说明

[NolanVideo](https://aipmandy.github.io/NolanVideo/) · [JSON 示例](https://aipmandy.github.io/NolanVideo/assets/usage.json)

## 还没有结果证据，能先排 60 秒分镜吗？

NolanVideo 用主题、目标、障碍和行动生成五镜拍摄计划，支持 Markdown 和 JSON 导出。证据可暂留空，计划会标明缺少证据，不能据此宣称结果已验证。

## 输入与预期结果

这是可离线核对的静态示例。只读取示例无需登录、上传或调用接口。

```json
{
  "input": {
    "topic": "整理读书笔记",
    "audience": "读者",
    "goal": "按标签筛选",
    "obstacle": "笔记没有分类",
    "action": "给笔记添加标签",
    "evidence": "",
    "duration": 60,
    "aspect": "9:16",
    "mode": "linear"
  },
  "expected": {
    "shotCount": 5,
    "ranges": [
      [
        0,
        6
      ],
      [
        6,
        16
      ],
      [
        16,
        34
      ],
      [
        34,
        51
      ],
      [
        51,
        60
      ]
    ],
    "evidenceStatus": "缺少证据，不可宣称已验证",
    "files": [
      "nolanvideo-plan.md",
      "nolanvideo-plan.json"
    ]
  }
}
```

## 操作顺序

1. 只读核对五段的起止时间，确认从第 0 秒连续到第 60 秒。
2. 试用时填写四项必填信息，选 60 秒、9:16 和线性推进，保持证据为空。
3. 生成后核对五镜和缺证提示，再选择 Markdown 或 JSON。

## 限制与排错

文本每项最多 240 个字符。支持 15、30、60、90、120 秒，横屏 16:9 或竖屏 9:16。可选线性推进、结果先行或双线交错。导出的是计划，拍摄和证据核查另行完成。

必填项不能只有空格。修改简报后导出会暂停，请重新生成，再检查首尾时间和证据提示。

## Can I plan a 60-second video before I have evidence?

Enter a topic, goal, obstacle and action to get a five-shot plan in Markdown or JSON. Evidence may be blank. The plan flags missing evidence and does not verify outcomes.

1. Check that the intervals cover seconds 0 to 60 without gaps.
2. For a live test, fill the four required fields and choose 60 s, 9:16 and linear order. Leave evidence blank.
3. Generate and check the evidence flag before exporting Markdown or JSON.

Each text field accepts up to 240 characters. Choose 15, 30, 60, 90 or 120 seconds, 16:9 or 9:16, and linear, reveal-first or parallel order. Filming and verification are separate tasks.

Required fields must contain text. After editing, regenerate the plan to enable export and review its timing and evidence status.

## 来源与下一步 · References

- [导演工作台](https://aipmandy.github.io/NolanVideo/#studio)
- [拍摄手册](https://aipmandy.github.io/NolanVideo/docs/production-playbook.md)
- [输入与分镜规则](https://github.com/AIPMAndy/NolanVideo/blob/e810d953aec5e9c62dc41c49c1bc875afb9cc659/director.js)
