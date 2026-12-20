<div align="center">

# 若愚 · 玻璃器皿互动博物馆

玻璃器皿互动博物馆个人主站。把平时喜欢的声音、图像和一些细小念头，安放在七件透明器皿里。

[https://doki.top](https://doki.top)

</div>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/preview-day.webp" alt="黄金午后展厅预览" width="100%" />
      <sub><strong>黄金午后 · Afternoon</strong> — 斜阳折射羽化光谱、水影焦散与台面微倒影</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/preview-night.webp" alt="微蓝夜幕展厅预览" width="100%" />
      <sub><strong>微蓝夜幕 · Night</strong> — 棱镜灭虹、琥珀茶瓶暖光互染、月珠与休眠嫩芽</sub>
    </td>
  </tr>
</table>

---

## 七件器皿导览

| No. | 器皿 | 主厅直接交互 | 物理光影表现 | 对应展厅路由 |
| :---: | :--- | :--- | :--- | :--- |
| `01` | **日光钟罩**<br><sub>若愚</sub> | 沿黄铜弧轨拖拽太阳珠调节四时光温（带惯性阻尼） | 入夜由金黄太阳珠转为银白月珠，罩顶泛冷月边光 | [`#/about`](https://doki.top/#/about)<br><sub>馆藏名片</sub> |
| `02` | **琥珀茶瓶**<br><sub>脉搏</sub> | 瓶腹实时流动心电光丝，快划或长按加速心率 | 白昼在石板投下琥珀透射影，入夜转为暖光主光源并照亮邻近器皿 | [`#/pulse`](https://doki.top/#/pulse)<br><sub>琥珀脉搏示波台</sub> |
| `03` | **光学棱镜**<br><sub>画廊</sub> | 悬停微倾联动右棱面折射光束 | 白昼/黄昏向右侧墙面投射低饱和羽化色散，夜幕直射光归零彻底灭虹 | [`#/gallery`](https://doki.top/#/gallery)<br><sub>光与色暗室画廊</sub> |
| `04` | **水波风铃钵**<br><sub>水琴</sub> | 划过 8 根单摆玻璃音条奏响五声音阶，轻点水面荡涟漪，支持回放 | 白昼投出通透浅蓝水影与暖金焦散，入夜转为冷银月光水波 | [`#/chimes`](https://doki.top/#/chimes)<br><sub>水波玻璃琴阵</sub> |
| `05` | **微缩唱片罩**<br><sub>听音</sub> | 轻点黑胶播停 7 首馆藏原声，左右拖拽调节播放进度 | 烟熏亚克力台面微磨砂倒影，夜间仅播放时亮起暖橘微灯 | [`#/rain`](https://doki.top/#/rain)<br><sub>雨窗听音室</sub> |
| `06` | **软木塞信封瓶**<br><sub>寄信</sub> | 悬停微浮，轻点复制邮箱并触发邮戳印记与软木塞回弹 | 玻璃底缘与亚克力桥面贴合微倒影，夜间肩部承接茶瓶暖光余晕 | [`#/letter`](https://doki.top/#/letter)<br><sub>瓶中信笺</sub> |
| `07` | **生态苔藓罐**<br><sub>慢写</sub> | 轻点洒水雾记录照看天数，悬停嫩芽跟随光标微倾 | 白昼向光偏转，入夜双叶垂拢休眠并在内壁凝结冷月露珠 | [`#/notes`](https://doki.top/#/notes)<br><sub>生长日志</sub> |

---

## 核心特性

- **四时物理光影与贴地融合**：由统一状态机（`src/physics/lightPhysics.ts`）连续驱动晨曦、午后、黄昏、夜幕的入射角、阴影拉伸与昼夜因果；全部 7 件器皿配备弧底透视贴合的三层阴影（Contact AO + 材质定向投射影 + 环境底影）与裁切在台面边界内的微磨砂倒影。
- **纯 Web Audio 五声音阶合成与三总线隔离**：原生合成风铃、木琴、八音盒、心音、邮戳与水雾声；黑胶音乐（`music`）、雨窗环境声（`ambient`）与交互音效（`sfx`）各走独立 `GainNode`，切歌、停播或离厅互不干扰、零残留底噪。
- **实拍摄影画廊与雨窗听音室**：`#/gallery` 陈列 10 张 `5:7` 动画海报与 6 张已剥离 EXIF/GPS 的实拍摄影作品（支持原比例灯箱与主色染光），`#/rain` 采用实拍「云隙水光」作为可擦雾雨窗底景。
- **全视口无缝舞台与内容哈希打包**：桌面端采用 `3072×1440` 四向无缝延展展厅底图，器皿与实拍图置于 `src/assets/` 下经 Vite 内容哈希打包；侧边入口微标具备 `320ms` 离开宽限期、隐形桥接走廊与动态层级提权；5 个深度展厅均通过 `React.lazy()` 独立拆包。

---

## 目录结构

```text
ruoyu/
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建与发布
├── docs/                          # 双态高清预览图 (WebP，无 EXIF/XMP)
├── public/assets/                 # 静态馆藏资源
│   ├── acg/                       # 10 张 5:7 动画海报 (WebP)
│   ├── avatar.jpg                 # 馆主头像
│   └── *.mp3                      # 7 首馆藏黑胶音频
├── src/
│   ├── assets/
│   │   ├── gallery/               # 6 张去 EXIF/GPS 实拍摄影（Vite 内容哈希打包）
│   │   └── museum/                # 7 件透明器皿与 3072×1440 无缝底图（Vite 内容哈希打包）
│   ├── audio/museumAudio.ts       # 纯 Web Audio 三总线合成引擎
│   ├── components/
│   │   ├── hall/                  # 桌面/移动主舞台、HUD、微尘光束与嫩芽 SVG
│   │   ├── modals/                # 馆藏名片与瓶中信弹窗
│   │   └── vessels/               # 7 件互动器皿、材质基座、贴地阴影/倒影与悬停微标
│   ├── context/MuseumContext.tsx  # 全局光影、音频与交互状态
│   ├── data/museum.ts             # 馆藏目录、曲目、画廊与光温预设
│   ├── hooks/useMuseumRoute.ts    # Hash 路由管理
│   ├── physics/lightPhysics.ts    # 四时物理光影状态机
│   ├── rooms/                     # 5 个 React.lazy() 独立拆包展厅页
│   └── styles/index.css           # 全局样式、字体栈与动效
├── LICENSE                        # MIT 开源协议
├── package.json
└── vite.config.ts
```

---

## 技术栈与本地运行

- **技术栈**：React 19 · TypeScript 5.7 · Vite 6 · Tailwind CSS 4 · lucide-react · Web Audio API

需要 Node.js 20+：

```bash
npm install
npm run dev      # 启动本地开发预览
npm run build    # TypeScript 类型校验与生产构建
npm run preview  # 预览构建产物 dist/
```

---

## 开源协议与说明

- 本项目源代码采用 [MIT License](./LICENSE) 开源（Copyright (c) 2026 若愚 / Ruoyu）。
- `src/assets/` 与 `public/assets/` 下的器皿图像、摄影作品、画廊海报与 `.mp3` 音频仅作个人网站展示用途，不包含在代码开源许可范围内。
