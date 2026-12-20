<div align="center">

# 若愚 · 玻璃器皿互动博物馆

**Glass Vessel Interactive Museum**

把平时喜欢的声音、图像和一些细小念头，安放在七件透明器皿里。安静陈列，慢慢添置。

[在线访问 · doki.top](https://doki.top)

![React](https://img.shields.io/badge/React-19-5d6156?style=flat-square&logo=react&logoColor=f4efe5)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-5d6156?style=flat-square&logo=typescript&logoColor=f4efe5)
![Vite](https://img.shields.io/badge/Vite-6-5d6156?style=flat-square&logo=vite&logoColor=f4efe5)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-5d6156?style=flat-square&logo=tailwindcss&logoColor=f4efe5)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-5d6156?style=flat-square&logo=framer&logoColor=f4efe5)

</div>

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/preview-day.webp" alt="黄金午后展厅预览" width="100%" />
      <sub><strong>黄金午后 · Afternoon</strong> — 斜阳折射彩虹光谱与金色水底焦散</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/preview-night.webp" alt="微蓝夜幕展厅预览" width="100%" />
      <sub><strong>微蓝夜幕 · Night</strong> — 棱镜灭虹、琥珀茶瓶暖光互染、月珠与休眠嫩芽</sub>
    </td>
  </tr>
</table>

---

## 核心特色 · Highlights

- **四时物理光影与昼夜因果**：由统一光影状态机（`src/physics/lightPhysics.ts`）连续驱动晨曦、午后、黄昏、夜幕的入射角、阴影拉伸与分层渲染。白天呈现棱镜右侧棱面羽化色散与金色水底焦散；入夜后直射阳光归零、棱镜严格灭虹，画面转由银白月珠、琥珀茶瓶暖光互染、唱机播放微灯与休眠嫩芽的露珠高光主宰。
- **纯 Web Audio 五声音阶合成**：不依赖外部音效包，原生合成玻璃风铃、温暖木琴、八音盒、低频心音、木质邮戳与水雾滴落，严格遵循浏览器首次手势唤醒策略。
- **独立三轨音频总线隔离**：黑胶唱片（`music`）、雨窗环境声（`ambient`）与交互音效（`sfx`）各走独立 `GainNode` 汇入全局 `masterGain`，切歌、停播或离厅时互不干扰、零残留底噪。
- **全视口无缝舞台与内容哈希打包**：桌面端采用 `3072×1440` 四向无缝延展展厅底图与 `src/assets/museum/` Vite 内容哈希高分屏器皿资源，兼顾 16:10 / 16:9 / 21:9 超宽屏零拼缝与 2× DPI 清晰度；侧边入口微标具备 `320ms` 离开宽限期、隐形桥接热区与动态层级提权；移动端五层木石陈列架共享同一套光影物理状态，5 个深度展厅均通过 `React.lazy()` 独立拆包加载。

---

## 七件器皿导览 · Collection

| 编号 | 器皿 | 展厅直接交互 | 独立展厅 / 弹窗 |
| :---: | :--- | :--- | :--- |
| `01` | **日光钟罩**（若愚） | 沿黄铜弧轨拖拽太阳珠调节四时光温（带惯性阻尼，入夜转为银白月珠） | [`#/about`](https://doki.top/#/about) · 馆藏名片 |
| `02` | **琥珀茶瓶**（脉搏） | 瓶腹实时流动心电光丝，快划或长按加速心率；入夜转为暖光小夜灯并照亮邻近器皿 | [`#/pulse`](https://doki.top/#/pulse) · 琥珀脉搏示波台 |
| `03` | **光学棱镜**（画廊） | 白天悬停微倾横扫彩虹光谱；黑夜无阳光时彻底灭虹，左切面承接茶瓶暖光余晕 | [`#/gallery`](https://doki.top/#/gallery) · 光与色暗室画廊 |
| `04` | **水波风铃钵**（水琴） | 划过 8 根真实单摆玻璃音条奏响五声音阶，水面荡开光影涟漪，支持旋律回放 | [`#/chimes`](https://doki.top/#/chimes) · 水波玻璃琴阵 |
| `05` | **微缩唱片罩**（听音） | 轻点黑胶播停 7 首馆藏原声、左右拖动调进度；夜间仅播放时亮起暖橘电源微灯 | [`#/rain`](https://doki.top/#/rain) · 雨窗听音室 |
| `06` | **软木塞信封瓶**（寄信） | 悬停微浮泛火漆高光，轻点复制邮箱并触发邮戳印记与软木塞微弹 | [`#/letter`](https://doki.top/#/letter) · 瓶中信笺 |
| `07` | **生态嫩芽罐**（慢写） | 白天向光微倾、夜晚双叶垂拢休眠并凝结冷月露珠；轻点洒水雾记录照看天数 | [`#/notes`](https://doki.top/#/notes) · 生长日志 |

---

## 目录结构 · Structure

```text
ruoyu/
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建与发布
├── docs/                          # README 昼/夜桌面高清预览图 (WebP)
├── public/assets/                 # 静态馆藏素材
│   ├── acg/                       # 10 张 5:7 画廊海报 (WebP)
│   ├── gallery/                   # 原创氛围画 (WebP)
│   ├── footprints/                # 旅途记影与雨窗底景 (WebP)
│   ├── avatar.jpg                 # 馆主头像
│   └── *.mp3                      # 7 首馆藏黑胶音频
├── src/
│   ├── assets/museum/             # 7 件高分屏透明器皿与 3072×1440 无缝展厅底图（Vite 内容哈希打包）
│   ├── audio/                     # museumAudio.ts：纯 Web Audio 三总线合成引擎
│   ├── components/
│   │   ├── hall/                  # 桌面/移动主舞台、HUD、微尘光束与嫩芽 SVG
│   │   ├── modals/                # 馆藏名片与瓶中信轻弹窗
│   │   └── vessels/               # 7 件互动玻璃器皿与分层材质基座组件
│   ├── context/                   # MuseumContext.tsx：全局光影、音频与交互状态
│   ├── data/                      # museum.ts：馆藏目录、曲目、画廊与光温配置
│   ├── hooks/                     # useMuseumRoute.ts：Hash 路由状态管理
│   ├── physics/                   # lightPhysics.ts：四时物理光影状态机
│   ├── rooms/                     # 5 个 React.lazy() 独立拆包展厅页
│   ├── styles/                    # index.css：全局样式、物理阴影变量与动效
│   ├── App.tsx                    # 应用壳层与懒加载路由分发
│   └── main.tsx                   # 入口文件
├── index.html
├── LICENSE
├── package.json
└── vite.config.ts
```

---

## 本地开发 · Development

需要 Node.js 20+：

```bash
npm install
npm run dev      # 本地开发预览
npm run build    # TypeScript 类型校验与生产构建
```

---

## 许可与说明 · Credits & License

- 本项目源代码采用 [MIT License](./LICENSE) 开源；界面图标使用 [lucide-react](https://lucide.dev/)，中文字体优先调用系统衬线与无衬线字体栈。
- `src/assets/museum/` 与 `public/assets/` 下的器皿图像、画廊作品与 `.mp3` 音频素材仅作个人网站展示用途，不包含在代码开源许可范围内。
