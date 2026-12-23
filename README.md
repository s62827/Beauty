# AI 虛擬試妝（初版）

用鏡頭試擦唇妝和底妝的網頁，是試妝專案的第一個版本。

**線上試用：** https://s62827.github.io/Beauty/

後續版本在 [Beaut](https://github.com/s62827/Beaut)，加入了眼妝、更自然的上色和 AI 建議。

## 技術

- 臉部偵測：TensorFlow.js Face Landmarks Detection（MediaPipe Face Mesh 模型）
- 介面：HTML、Tailwind CSS、原生 JavaScript

## 執行

瀏覽器要在 `localhost` 或 HTTPS 底下才能使用鏡頭：

```bash
npx serve .
```

## 授權

[MIT License](LICENSE)
