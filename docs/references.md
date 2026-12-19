# Graphite / 石墨：参考依据与选型记录

基础与许可检索日期：2026-09-05；视觉参考复核日期：2026-09-06。仅采用产品方、维护者和规范组织的公开来源。以下区分“已观察的界面”“已核实的能力”和“本项目设计决策”。参考图可用于本地比对，产品资产、字体文件、主题文件或受限制组件源码不进入本库的实现与分发包。

**后续源码审计与实施：**同日进一步取得 Multica 固定提交、本机 Cursor 3.19.7 的 IDE 主题与 desktop/glass CSS，以及 Claude 官方 MCP Apps 的具体样式变量。完整证据见 [源码审计总报告](research/ui-source-analysis.md)。0.3 已实施 shadcn / Base UI / Tailwind 重建；[生成来源清单](shadcn-provenance.json)记录固定 CLI 和上游修正。以下保留 0.2 的选型历史，不应把当时“未取得完整官方 token 包”解读为“完全没有任何可分析主题或公开样式变量”。

## 设计结论

本项目以 **Cursor 的紧凑工作面与清晰任务结构**为主参考，命名为原创设计语言 **Graphite / 石墨**。Claude Desktop 用于输入区、阅读空间与条件出现的产物面板参考；Multica 用于任务、属性、状态和活动流的结构参考。

0.2 的原创取舍是中性灰阶、安静的短工具栏、轻量侧栏行、可读内容流和一体 composer。默认例工程展示 Agent 工作区，组件工作台是独立工具入口；设置、表格和其他页面仍采用适合其工作的结构。普通边界柔和，焦点明确，蓝色限于焦点、链接和必要的信息强调。尺寸与当前数值见 [design-language.md](design-language.md) 和 token 源，避免多份文档各自定义一套数值。

本次检索没有取得 Cursor 或 Claude Desktop 官方发布的、允许作为个人组件库直接使用的完整 design-token 包。因此，本项目应把产品外观作为参考，把自身 tokens、组件 API、状态矩阵和布局规则作为可维护的唯一依据。

## 已实际查看的视觉参考

以下图像已打开检查，不是仅凭产品功能文字推断样式。它们覆盖不同版本与工作场景，不能组合成一份虚构的“官方统一设计规范”。

| 来源与类型 | 实际观察 | 用于 Graphite 的判断 |
| --- | --- | --- |
| [Cursor 2.0 发布文章，2025-10-29](https://cursor.com/blog/2-0) · [官方应用截图](https://cursor.com/marketing-static/_next/image?q=70&url=https%3A%2F%2Fptht05hbb1ssoooe.public.blob.vercel-storage.com%2Fassets%2Fblog%2F2-0-1.jpg&w=1920) | 浅色界面中，会话与 diff 以细线分栏；正文直接排在工作面上；composer 位于会话底部，附带模式与模型工具。 | 让任务内容、阅读与审查成为主体，减轻非必要的卡片和窗口装饰。该图不证明当前暗色主题的准确颜色。 |
| [Cursor Agents Window 文档](https://cursor.com/docs/agent/agents-window) · [官方应用截图](https://cursor.com/docs-static/_next/image?dpl=dpl_BE7JrPtMFjyJpGDLW3rL4fSbTdWR&q=75&url=%2Fdocs-static%2Fimages%2Fagent%2Fopen-editor-window-final.png&w=1920) | 图中会话、变更视图和命令弹层共同工作；上方工具栏短而克制。弹层背景变暗，因此不能从背景像素推断普通表面的颜色。 | 主任务与上下文按需组合，命令入口保留清楚的键盘语义；不把常驻三栏当作所有场景的要求。 |
| [Cursor 产品页](https://cursor.com/product) · 官网交互演示，实际渲染查看暗色 | 演示侧栏按任务状态分组，行含标题与次级状态；选中底色轻微。会话底部是 composer，右侧是产物；展示的暗色偏暖黑，蓝色使用很少。 | 参考任务行节奏与内容层级。它是营销页面中的交互演示，不是安装版桌面应用截图，更不是可直接提取的官方 tokens。 |
| [Claude Desktop 导览](https://academy.claude.com/tutorials/navigating-the-claude-desktop-app) · [Chat 官方图](https://academy.claude.com/assets/media/6fcef3fffebbdcc24dfe51c43e57196dcec0402c986c32bb803a2bd6a6fcdffc.png) | 近暖白画布、大面积留白、居中宽 composer；附件、模型与发送位于同一输入容器底部，招呼语使用衬线字。 | 吸收输入区整体性与阅读空间。默认仍遵循 Cursor 方向，不把 Claude 品牌字体、招呼语或标志推广成全库要求。 |
| 同一 Claude Desktop 导览 · [Code 官方图](https://academy.claude.com/assets/media/40fbc77a34b0790f53acda7cc3b7ed0476ac386e6ca57f6131800573f424fb32.png) | 输入下方附着仓库与环境选择；模式切换位于窗口上方。 | 上下文控件应贴近相关输入，场景不同可调整组合；不照搬点阵背景或品牌角色。 |

本次未取得可靠的 Cursor 桌面暗色截图来确认其精确色值。Graphite 的深色灰阶、浅色暖白、圆角与密度均为本项目原创选择，不使用截图采样值作为“官方 tokens”。图像优化地址可能随部署变化，失效时从关联官方页面重新取得；本地调研图放在 `.logs/references/`，不作为组件包资产。

风格确认需比对相同的工作场景：Agent 页面与任务会话比较，设置页与表单结构比较。单组件状态、构建和无障碍测试另行验证。能运行、有很多组件或通过测试，均不能代替整体视觉相似度的判断。

## 产品参考：事实与取舍

| 参考 | 已核实事实 | Graphite 的原创取舍 |
| --- | --- | --- |
| Cursor | 官方主题文档支持浅色、深色、跟随系统和主题预览；2.0 公告与 Agents Window 文档均保留任务工作面与经典 IDE 的不同入口。 | 让主题、侧栏、主工作区、辅助面板、命令入口和密度成为系统级能力；按工作内容选择组合，不把某一版本的窗口布局当作永久规范。 |
| Multica | 官网展示任务看板、属性编辑、人与 agent 的统一活动流、任务状态和运行进度。 | 采用紧凑行、属性列表、状态标签、时间线和可展开执行详情等通用模式，自己实现布局和样式。 |
| Claude Desktop | 官方 Artifacts 文档说明：独立内容在主会话右侧的专用窗口中查看、迭代、切换版本、复制或下载。 | 将阅读与操作面板分开；输入区、消息内容、产物预览各自承担明确职责。保留阅读空间，不把所有内容都压成 IDE 字号。 |

来源：[Cursor 主题与外观](https://cursor.com/help/customization/themes)、[Cursor 2.0 产品公告，2025-10-29](https://cursor.com/blog/2-0)、[Multica 产品页](https://multica.ai/)、[Claude Artifacts 官方说明](https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them)。

### Multica 源码的具体限制

检索时仓库的 `LICENSE` 明确是 **Multica License：Apache License 2.0 加 Part I 附加条件**，不是纯 Apache-2.0。Part I 对向第三方提供 hosted service、商业嵌入和派生 UI 的品牌保留另有条件，且明确覆盖 `apps/web/`、`packages/ui/` 等 UI 源码，以及把这些代码抽到其他包或仓库的情形。本项目不以提取 Multica UI 代码或主题文件的方式建立可独立复用的组件库。

来源：[Multica 仓库](https://github.com/multica-ai/multica)、[检索时的 LICENSE 原文](https://raw.githubusercontent.com/multica-ai/multica/main/LICENSE)。该链接指向可变主分支；以后若确实需要引入代码，应核对拟引入版本的完整许可。

## 组件基础的选择

**当前实施（本地源码核对，0.4）：**本库已采用固定 shadcn CLI 的 Base UI / `base-nova` 基础与 Tailwind 4，包含 50 个官方 CLI 生成族和 20 个本地组合族，复杂与 AI 层消费这套基础。具体来源与本地修正见 [生成来源清单](shadcn-provenance.json)；公开分层见 [组件契约](component-layering.md)。这是当前仓库实施情况，不是对以下外部文档的一次新联网复核。Radix 仍是早期评估过的候选，表中“第一版”指 0.2 阶段，不代表当前推荐迁回 Radix。

下表保留**0.2 早期候选评估与历史判断**，原来源链接不变。

| 候选 | 官方定位和已核实能力 | 适用判断 |
| --- | --- | --- |
| Radix Primitives | 无预设样式的 React 基础组件，封装复杂交互和无障碍行为；样式由使用方控制，状态可经 `data-state` 表达。MIT。 | 推荐作为第一版交互基础，在自己的组件边界内包装 Dialog、Menu、Popover、Tabs、Tooltip 等；品牌和密度由 Graphite tokens 控制。 |
| Base UI | 无样式、不携带 CSS；可组合、遵循 WAI-ARIA 模式；官方组件目录含 Combobox、Autocomplete、Number Field 等。MIT。 | 可作为另一套统一基础，尤其在复杂表单占比较高时评估。不要只为个别小组件随意混入第二套弹层/焦点体系。 |
| React Aria | 无样式的交互基础，官方强调输入方式支持、国际化、日期和数字本地化。Apache-2.0。 | 如果后续需求重心变为复杂表格、日期、选择和多语言，值得重新评估；第一版不需要同时引入所有候选。 |
| shadcn/ui | 官方定位包括开放组件源码、组合接口、registry schema 和 CLI 分发；用户取得并修改组件源码。MIT。 | 适合参考“如何分发自己的组件”，但它与 headless primitive 不在同一层。先建立一个统一包与 token 来源，避免多个项目复制后各自改出不同版本。 |

来源：[Radix Primitives](https://www.radix-ui.com/primitives)、[Radix 样式机制](https://www.radix-ui.com/primitives/docs/guides/styling)、[Radix 许可](https://raw.githubusercontent.com/radix-ui/primitives/main/LICENSE)、[Base UI 官方概览与组件目录](https://base-ui.com/react/overview/about)、[Base UI 许可](https://raw.githubusercontent.com/mui/base-ui/master/LICENSE)、[React Aria](https://react-aria.adobe.com/)、[React Aria 许可](https://raw.githubusercontent.com/adobe/react-spectrum/main/LICENSE)、[shadcn/ui 定位与分发](https://ui.shadcn.com/docs)、[shadcn/ui 许可](https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md)。

## CodeBlock 语法引擎（2026-11-01 复核）

早期使用的 `refractor@5.0.0` 已从当前依赖移除。现在固定使用 `sugar-high@2.6.4` 的 core 和 14 个选定语言预设，保留原先 32 个语言别名。本库读取结构化 token 并生成 React 文本/span，不使用包的 HTML 渲染器。依据：[Sugar High 官方仓库](https://github.com/huozhi/sugar-high)、[API 文档](https://github.com/huozhi/sugar-high/blob/main/docs/API.md)及实际安装包的 exports/声明。包元数据与 README 声明 MIT；当前 tarball 没有独立 LICENSE 文件，不虚构额外版权声明，记录见 `packages/ui/THIRD_PARTY_NOTICES.md`。

语法色彩仍集中定义在 `tokens.json`。本轮按 affectUI 公开页面的实际文字节点调整 keyword/string/type/property/punctuation 和行号色；没有取得商业源码。公开 token 标记与 Sugar High 的词法类别相符，只能作为技术选型线索，不能据此断言对方的私有实现或版本。默认等宽代码与文档 Inter 呈现是两个可独立覆盖的字体角色。

## RichTextEditor 内容引擎（2026-09-07 工作区增量）

使用固定版本 `@tiptap/react@3.31.3`、`@tiptap/starter-kit@3.31.3` 与 `@tiptap/markdown@3.31.3`，安装包均标注 MIT，并保留各自 `LICENSE.md`。能力与内容边界核对 [Nuxt UI Editor](https://ui.nuxt.com/docs/components/editor)、[Tiptap 内容模型](https://tiptap.dev/docs/editor/core-concepts/introduction)、[持久化](https://tiptap.dev/docs/editor/core-concepts/persistence)与 [Markdown](https://tiptap.dev/docs/editor/markdown)。Ring UI 使用自己的 React 受控适配、Graphite tokens、状态、错误和 Story；没有复制 Nuxt UI 的 Vue 源码、样式、模板或资源。JSON 是严格 schema 文档，HTML/Markdown 会按已安装扩展规范化；Markdown 扩展当前仍是 Beta，不能承诺任意方言逐字往返。

EDIT-02 继续核对 Nuxt UI 4.11.0 当前 Editor/EditorToolbar 文档、[Tiptap Link](https://tiptap.dev/docs/editor/extensions/marks/link)、[Undo/Redo](https://tiptap.dev/docs/editor/extensions/functionality/undo-redo)与[快捷键](https://tiptap.dev/docs/editor/core-concepts/keyboard-shortcuts)。参考把 marks、heading、lists、blockquote、link、undo/redo 和 clear formatting 建模为可判断 `active / disabled` 的 handler，并提供 fixed/bubble/floating 布局。Ring 首版只实现适合桌面工作面的 fixed 工具栏与内联链接 Popover；bubble/floating、扩展 handler 和块菜单仍归后续 EDIT 项。所有按钮、布局和交互均为本项目 React 实现。

EDIT-03 增加固定版本 `@tiptap/extension-list@3.31.3`、`@tiptap/extension-text-align@3.31.3` 与 `@tiptap/extension-emoji@3.31.3`，均由安装包确认为 MIT。实现边界逐项核对 [TaskList](https://tiptap.dev/docs/editor/extensions/nodes/task-list)、[TaskItem](https://tiptap.dev/docs/editor/extensions/nodes/task-item)、[TextAlign](https://tiptap.dev/docs/editor/extensions/functionality/textalign) 与 [Emoji](https://tiptap.dev/docs/editor/extensions/nodes/emoji) 的当前官方声明和安装源码：任务列表声明 Markdown parse/render 与嵌套快捷键；TextAlign 只添加 paragraph/heading 属性；Emoji 声明 shortcode 输出与输入规则，但没有 Markdown parse hook。Ring UI 只使用公开扩展 API，并用自己的紧凑工具栏、token 样式、选择器和 Story 说明这些差异。

EDIT-04 增加固定版本 `@tiptap/core@3.31.3`、`@tiptap/pm@3.31.3`、`@tiptap/extension-mention@3.31.3` 与 `@tiptap/suggestion@3.31.3`，安装包均标注 MIT。实现核对 [Mention](https://tiptap.dev/docs/editor/extensions/nodes/mention)、[Suggestion](https://tiptap.dev/docs/editor/api/utilities/suggestion) 与安装源码：Suggestion 负责触发匹配、异步 items、AbortSignal、装载定位和退出事务；Mention 提供 inline 节点及 HTML/Markdown parse/render。Ring UI 自行实现 Graphite 菜单、ARIA 关联、本地/异步数据契约、命令集合和 React 受控适配，没有复制 Nuxt UI 的 Vue 菜单、样式或资产。

EDIT-05 增加固定版本 `@tiptap/extension-drag-handle-react@3.31.3`，并由其同版本运行依赖 `@tiptap/extension-drag-handle` 提供 ProseMirror 插件；安装包均标注 MIT。实现逐项核对 [Tiptap Drag Handle](https://tiptap.dev/docs/editor/extensions/functionality/drag-handle)、[React Node Views](https://tiptap.dev/docs/editor/extensions/custom-extensions/node-views/react) 与安装源码：官方插件负责命中顶层节点、原生 drag/drop、拖后选择恢复和文档位置映射；Ring UI 自行实现 Graphite 句柄、块菜单、受控移动/转换/删除事务、键盘等价操作和 Story，没有复制 Nuxt UI 的 Vue 模板、样式或资产。首版范围是顶层块，嵌套块句柄和跨编辑器拖放未声明支持。

EDIT-06 增加固定版本 `@tiptap/extension-image@3.31.3`，安装包标注 MIT。实现核对 [Image](https://tiptap.dev/docs/editor/extensions/nodes/image)、[FileHandler](https://tiptap.dev/docs/editor/extensions/functionality/filehandler) 与安装源码：Image 声明自己只渲染节点、不上传文件，并提供 JSON/HTML/Markdown 解析与输出；FileHandler 同样只把 paste/drop 交给回调。Ring UI 因此让宿主 `uploadImage` 完整持有网络、鉴权与持久化，只组合进度、取消、错误、重试和 image 节点插入。AI 能力仅参考 [Tiptap AI Suggestion](https://tiptap.dev/docs/content-ai/capabilities/suggestion/use-with-content-ai-cloud) 的“上下文由应用发送并审阅结果”边界；该扩展属于单独的 Pro/Cloud 产品且仍有 Beta 版本，本库没有安装或仿冒它，而是公开 provider-neutral 的文本候选回调与本地 Story，避免把模型、密钥或数据流锁入 UI 包。

## MarkdownContent / RichMessage 内容渲染（2026-09-07 工作区增量）

MARKDOWN-01 使用固定版本 [`react-markdown@10.1.0`](https://github.com/remarkjs/react-markdown/blob/main/readme.md) 与 [`remark-gfm@4.0.1`](https://github.com/remarkjs/remark-gfm)，安装包均标注 MIT。react-markdown 提供 CommonMark AST 到 React 元素的映射、元素过滤、URL 转换和插件入口，并默认不使用危险的 `innerHTML`；remark-gfm 增加表格、任务列表、自动链接和删除线。能力分层参考 [Nuxt UI Components](https://ui.nuxt.com/docs/components/) 中 ChatMessage / ChatMessages 与 Editor 分离的做法，只用于确认“阅读消息”和“编辑文档”是不同表面。

Ring UI 使用自己的 React API、Graphite tokens、紧凑排版、表格滚动、CodeBlock 组合与 Story。默认原始 HTML 只显示为文本或显式移除，危险 URL 由 react-markdown 默认转换过滤；宿主一旦提供自定义 `urlTransform`、rehype 插件或节点渲染器，就同时接管相应的安全与可访问性责任。没有安装原始 HTML 执行插件，没有复制 Nuxt UI 的 Vue 源码、样式、模板、品牌资源或外部产品消息布局。

## MessageParts / StructuredMessage（2026-09-08 工作区增量）

AI-PARTS-01 实际查看 Nuxt UI 4.11.1 当前 [ChatMessage](https://ui.nuxt.com/docs/components/chat-message) 深色桌面文档，视口 1265 × 712。页面用 `article` 承载角色消息，推荐以稳定 ID 的 `parts` 渲染内容；助手默认保持裸正文，用户消息使用轻量背景，parts 之间只留内容间距。能力与数据边界同时核对 Vercel AI SDK 当前 [UIMessage](https://ai-sdk.dev/docs/reference/ai-sdk-core/ui-message)、[Reading UIMessage Streams](https://ai-sdk.dev/docs/ai-sdk-ui/reading-ui-message-streams)、[Stream Protocol](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol) 与 [Streaming Custom Data](https://ai-sdk.dev/docs/ai-sdk-ui/streaming-data)：UI 消息以 parts 渲染，文本流有 start/delta/end ID，同 ID 的自定义 data part 用于更新已有内容。

Ring UI 使用自己的 `MessagePart` 判别联合、Graphite tokens 和现有 `Message` / `MarkdownContent` / `ToolCall` / `Sources` / `AttachmentList` / `ArtifactPanel`。对比官方页面，Ring 保留同样的自然助手正文与轻量用户消息，但在一个本地 Story 中同时展示更多桌面工作信息，因此纵向内容更长；没有采用头像、品牌色、Provider 泛型、Vue API、源码、CSS 或资源。宿主适配层负责把任意 SDK part 映射到公共联合，未知 payload 默认不展示。

MARKDOWN-02 增加固定版本 [`remend@1.3.1`](https://github.com/vercel/streamdown/tree/main/packages/remend)，安装包标注 Apache-2.0。能力边界核对 Streamdown 官方 [流式/静态模式与 Remend 说明](https://github.com/vercel/streamdown/blob/main/skills/streamdown/references/features.md) 以及 remend README：流式渲染会临时闭合未完成的强调、行内代码、删除线和链接；块级渲染仍由 Markdown 解析器负责。Ring UI 只引入小型预处理包，没有引入 Streamdown 的样式、代码高亮、数学、图表或交互控件，并使用 `linkMode="text-only"` 防止半成品 URL 变成可点击链接。表格阶段、fenced code 当前源码、React 节点身份与新流重置由本库自己的组件契约和测试定义。

## SplitButton 组合（2026-09-07 工作区增量）

COMBO-SPLIT-01 实际查看 PrimeVue 当前 [SplitButton](https://primevue.org/splitbutton/) 浅色桌面文档示例，并核对其“默认命令 + 相关命令弹层”、两个原生按钮、显式菜单按钮标签、方向键与 Escape 支持。菜单行为同时核对当前安装 Base UI 1.8 的 [Menu](https://base-ui.com/react/components/menu) 文档和本地类型：Menu 提供方向键、Home / End、类型查找、关闭与焦点管理，Trigger 支持自定义 Button 组合。

Ring UI 只采用共享外轮廓和两个独立焦点按钮的通用结构。实现复用自己的 ButtonGroup、Graphite tokens 和 Base UI Menu，增加主操作/菜单/单条目的独立 loading 与 disabled、受控弹层、空状态、复合标签 typeahead 文字和宿主快捷键声明。没有复制 PrimeVue 的 Vue 源码、MenuModel、CSS、品牌色、字体、模板或资源。

## ConfirmPopover 组合（2026-09-07 工作区增量）

COMBO-CONFIRM-01 实际查看 PrimeVue 当前 [ConfirmPopup](https://primevue.org/confirmpopup/) 浅色桌面文档示例：确认面相对触发器定位，使用短说明和取消/确认两项操作；截图保存在 `.logs/references/primevue-confirm-popup-2026-09-07.png`。焦点与弹层契约同时核对当前安装 Base UI 1.8 的 [Popover](https://base-ui.com/react/components/popover) 文档：modal 弹层包含 Close、默认聚焦首个可操作项，并在关闭时恢复触发器焦点。

Ring UI 使用自己的声明式异步状态、无箭头 Graphite 浮层和原创 tokens，增加外部 pending/error、Promise 成功关闭、失败 alert 与重试、重复提交保护。没有复制 PrimeVue 服务 API、Vue 源码、CSS、品牌颜色、图标、字体、模板或资源。

## User 信息行组合（2026-09-07 工作区增量）

COMBO-USER-01 实际查看 Nuxt UI 4.1.1 当前 [User](https://ui.nuxt.com/docs/components/user) 浅色桌面文档，视口 1280 × 900。官方示例将 name、description 与 Avatar 组合为紧凑信息行，并列出 chip、size、orientation 和 link 配方；截图保存在 `.logs/references/nuxt-ui-user-2026-09-07.png` 与 `.logs/references/nuxt-ui-user-avatar-2026-09-07.png`。头像基础能力同时核对 PrimeVue 当前 [Avatar](https://primevue.org/avatar/) 的图片、文本、图标、尺寸和可访问名称边界。

Ring UI 采用同类信息层级，但使用自己的静态 React 容器、Graphite Avatar/Button 和语义 tokens，增加可读状态、独立动作 loading/disabled、整行禁用与长文本 title。没有复制 Nuxt UI / PrimeVue 的 Vue API、源码、CSS、品牌色、字体、chip、链接、纵向模板或示例资源。

## Banner 组合（2026-09-07 工作区增量）

COMBO-BANNER-01 实际查看 Nuxt UI 4.1.1 当前 [Banner](https://ui.nuxt.com/docs/components/banner) 浅色桌面文档，核对 title、icon、color、actions 与 close 的组合，截图为 `.logs/references/nuxt-ui-banner-2026-09-07.png`。Ring UI 复用自己的 Alert/Button 和语义 tokens，补充明确的 live region 边界与受控关闭；未复制 Vue API、源码、CSS、品牌色、动画或资源。

## Toolbar 组合（2026-09-07 工作区增量）

COMBO-TOOLBAR-01 实际查看 Nuxt UI 4.11.1 当前 [DashboardToolbar](https://ui.nuxt.com/docs/components/dashboard-toolbar) 与 PrimeVue 5.0.1 当前 [Toolbar](https://primevue.org/toolbar/) 浅色桌面文档，视口 1280 × 900；截图为 `.logs/references/nuxt-ui-dashboard-toolbar-2026-09-07.png` 与 `.logs/references/primevue-toolbar-2026-09-07.png`。参考只用于核对短横向操作容器、Dashboard header 位置和 start/center/end 分区。Ring UI 使用自己的 React 数据契约、Graphite tokens 与 Button/Separator/DropdownMenu，增加 action/toggle、never/auto/always 溢出优先级、滚动策略和 roving focus；未复制 Vue API、源码、CSS、品牌色、字体、图标或资源。

## InlineEdit 组合（2026-09-07 工作区增量）

COMBO-INLINE-01 实际查看 PrimeVue 5.0.1 当前 [Inplace](https://primevue.org/inplace/) 浅色桌面文档，视口 1280 × 900；截图为 `.logs/references/primevue-inplace-2026-09-07.png`。参考只用于核对 display/content 两态、受控 active、显示按钮键盘入口与关闭入口。Ring UI 使用自己的 React 单值事务与 Graphite Input/Button/Field，增加显式保存/取消、文本/数字校验、可取消异步提交、失败保留草稿、中文输入法保护和焦点恢复；未复制 Vue API、默认 live region、源码、CSS、品牌色、字体、图标或资源。

## OverlayProvider 组合（2026-09-08 工作区增量）

COMBO-OVERLAY-01 实际查看 Nuxt UI 4.11.1 当前 [useOverlay](https://ui.nuxt.com/docs/composables/use-overlay)、PrimeVue 当前 [DynamicDialog](https://primevue.dev/dynamicdialog/) 与 Base UI 当前 [Dialog](https://base-ui.com/react/components/dialog) 浅色桌面文档，视口 1280 × 900；截图为 `.logs/references/nuxt-ui-use-overlay-2026-09-08.png`、`.logs/references/primevue-dynamic-dialog-2026-09-08.png` 与 `.logs/references/base-ui-dialog-2026-09-08.png`。参考只用于核对共享服务、实例句柄、Promise 结果、动态内容、patch/closeAll、受控状态、焦点与嵌套语义。Ring UI 使用自己的 React Provider、判别结果联合和 Graphite Dialog/Sheet/AlertDialog，增加父层关闭与 Provider 卸载的明确收口；未复制 Vue 插件 API、源码、CSS、品牌色、字体、图标或资源。

## Workspace / Sidebar 状态（2026-09-08 工作区增量）

SHELL-STATE-01 实际查看 Nuxt UI 4.11.1 当前 [DashboardPanel](https://ui.nuxt.com/docs/components/dashboard-panel) 与 [DashboardSidebar](https://ui.nuxt.com/docs/components/dashboard-sidebar)，并核对固定依赖 `react-resizable-panels@4.12.3` 对应的 [Group / Panel / Separator API](https://github.com/bvaughn/react-resizable-panels)。截图为 `.logs/references/nuxt-ui-dashboard-panel-4.11.1-2026-09-08.png`、`.logs/references/nuxt-ui-dashboard-sidebar-4.11.1-2026-09-08.png` 与 `.logs/references/react-resizable-panels-4.12.3-2026-09-08.png`。参考只用于核对保存位置、百分比尺寸、折叠、最终布局回调、用户输入来源和键盘分隔线。

Ring UI 使用自己的版本化 React 状态记录、Graphite tokens 与现有 Base UI / shadcn Sidebar，统一保存侧栏和分栏并显式处理旧配置、非法尺寸与不可用存储。没有复制 Nuxt UI 的 Vue API、源码、CSS、品牌色、字体、图标或资源。服务端首屏读取和账号偏好同步仍由宿主负责。

## Workspace 布局预设（2026-09-08 工作区增量）

SHELL-PRESET-01 实际查看 Nuxt UI 4.11.1 当前 [DashboardGroup](https://ui.nuxt.com/docs/components/dashboard-group)、[DashboardPanel](https://ui.nuxt.com/docs/components/dashboard-panel)、[DashboardSidebar](https://ui.nuxt.com/docs/components/dashboard-sidebar) 与 [DashboardSidebarToggle](https://ui.nuxt.com/docs/components/dashboard-sidebar-toggle)。DashboardGroup 文档明确把固定溢出容器、Sidebar/Panel 组合、响应式界面和尺寸持久化放在同一 dashboard 上下文中。截图为 `.logs/references/nuxt-ui-dashboard-group-4.11.1-2026-09-08.png`，本地宽布局与窄布局截图为 `.logs/workspace-preset/wide-dark-compact.png`、`.logs/workspace-preset/dark-compact.png` 和 `.logs/workspace-preset/light-comfortable.png`。

Ring UI 使用自己的 React 三槽数据契约、Graphite tokens、Base UI Button 与现有 WorkspacePane，按组件容器切换宽/窄结构，并把视图状态和基础分栏状态分开保存。没有复制 Nuxt UI 的 Vue context、源码、CSS、品牌色、字体、图标或资源；路由、业务内容、账号同步和任意 docking 仍由宿主负责。

## 应用搜索（2026-09-08 工作区增量）

SHELL-SEARCH-01 实际查看 Nuxt UI 4.11.1 当前 [DashboardSearch](https://ui.nuxt.com/docs/components/dashboard-search) 与 [CommandPalette](https://ui.nuxt.com/docs/components/command-palette) 深色桌面文档。截图为 `.logs/references/nuxt-ui-dashboard-search-4.11.1-2026-09-08.png`、`.logs/references/nuxt-ui-command-palette-4.11.1-2026-09-08.png` 和 `.logs/references/nuxt-ui-dashboard-search-open-4.11.1-2026-09-08.png`。参考只用于核对顶部搜索入口、全局快捷键、分组结果、行尾快捷键、异步状态与受控打开方式。

Ring UI 使用自己的 React `CommandSearch` / `ApplicationSearch` 契约、Graphite tokens 与现有 Base UI / shadcn Command/Dialog，增加当前工作范围、动作标签、中文 IME 保护、异步动作失败恢复和焦点归还。没有复制 Nuxt UI 的 Vue API、源码、CSS、品牌色、字体、图标或资源；搜索索引、远程请求和命令效果仍由宿主负责。

## 文档导航联动（2026-09-08 工作区增量）

CONTENT-NAV-01 实际查看 Nuxt UI 4.11.1 当前 [ContentNavigation](https://ui.nuxt.com/docs/components/content-navigation) 与 [ContentToc](https://ui.nuxt.com/docs/components/content-toc) 深色桌面文档。前者提供层级折叠导航，后者提供随当前锚点变化的页内目录。截图为 `.logs/references/nuxt-ui-content-navigation-2026-09-08.png` 与 `.logs/references/nuxt-ui-content-toc-2026-09-08.png`。参考只用于核对层级目录、当前锚点、长页面滚动和内容工作面中的导航位置。

Ring UI 使用自己的 React `ContentNavigationSection` 数据契约、Graphite tokens、TreeView 与 WorkspacePreset，增加受控路由/滚动原因、程序化滚动隔离、底部章节判定、目录显隐和窄布局。没有复制 Nuxt Content 模块、Vue API、源码、CSS、品牌色、字体、图标或资源；Markdown 解析、路由历史、内容加载和搜索仍由宿主负责。

## Dashboard 应用配方（2026-09-08 工作区增量）

DASHBOARD-RECIPE-01 实际查看 Nuxt UI 4.11.1 当前 [DashboardGroup](https://ui.nuxt.com/docs/components/dashboard-group)、[DashboardPanel](https://ui.nuxt.com/docs/components/dashboard-panel)、[DashboardSidebar](https://ui.nuxt.com/docs/components/dashboard-sidebar)、[DashboardSearch](https://ui.nuxt.com/docs/components/dashboard-search) 与 [DashboardToolbar](https://ui.nuxt.com/docs/components/dashboard-toolbar)。参考只用于核对应用导航、短工具栏、主任务面、辅助检查器、搜索入口与响应式收口。官方 DashboardGroup 截图为 `.logs/references/nuxt-ui-dashboard-group-4.11.1-2026-09-08.png`；本地组合截图为 `.logs/dashboard-recipe/dark-compact.png`、`.logs/dashboard-recipe/light-comfortable.png` 与 `.logs/dashboard-recipe/narrow-dark-compact.png`。

Ring UI 使用自己的 Storybook React 配方、Graphite tokens 和现有公共组件，所有任务、动作和偏好均为本地示例。没有复制 Nuxt UI 的 Vue context、源码、CSS、品牌色、字体、图标或资源；后端数据、账号偏好同步与路由仍由宿主负责。

## Content 应用配方（2026-09-08 工作区增量）

CONTENT-RECIPE-01 实际查看 Nuxt UI 4.11.1 当前 [ContentNavigation](https://ui.nuxt.com/docs/components/content-navigation)、[ContentToc](https://ui.nuxt.com/docs/components/content-toc)、[ContentSearch](https://ui.nuxt.com/docs/components/content-search) 与 [ContentSurround](https://ui.nuxt.com/docs/components/content-surround)。ContentSurround 官方页面明确用一对前后链接承载相邻内容，并在完整页面示例中与正文和 ContentToc 组合。已有截图为 `.logs/references/nuxt-ui-content-navigation-2026-09-08.png` 与 `.logs/references/nuxt-ui-content-toc-2026-09-08.png`；本地组合截图为 `.logs/content-recipe/dark-compact.png`、`.logs/content-recipe/light-comfortable.png` 与 `.logs/content-recipe/narrow-dark-compact.png`。

Ring UI 使用自己的 React 状态契约、Graphite tokens 与现有 ResourceView、ContentNavigation、MarkdownContent、Toolbar 和 ApplicationSearch。相邻文档采用紧凑固定底栏，文档集合保留列表/网格与状态控制；没有复制 Nuxt Content 查询接口、Vue API、源码、CSS、品牌色、字体、图标或资源。路由、文档获取、收藏、复制与缓存仍由宿主负责。

## Tokens：格式与架构分开

**已核实：**DTCG 的首个稳定版本是 2025.10，发布于 2025-10-28；格式模块定义跨工具交换 tokens 的 JSON 表达，包括类型、值、描述、组和引用。规范自己明确声明它不是 W3C Standard。

**本项目决策：**以版本化 JSON 为源，生成 CSS 自定义属性和供文档展示的数据。原始色阶/尺寸 → 语义角色 → 必要的组件级别名；业务组件优先消费语义角色。深浅主题只切换语义值，密度只切换尺寸与间距。不要仅因 JSON 使用了 `$type` / `$value` 就声称完全符合规范，构建和校验必须支持实际采用的类型与引用。

具体角色建议覆盖 canvas、panel、elevated、hover、selected、text、muted、border、focus、accent、success、warning、danger，以及 spacing、radius、typography、control-size、motion、z-index。这些名字与分层是 Graphite 的架构选择，格式规范没有替项目决定风格或组件 API。

来源：[DTCG 技术报告列表](https://www.designtokens.org/technical-reports/)、[DTCG 2025.10 Format Module](https://www.designtokens.org/tr/2025.10/format/)。

## Storybook：成为验收与复用入口

**已核实：**Storybook 的 globals、toolbar 与 decorator 可共同控制全局渲染上下文；Controls 可修改组件参数；`play` 在 story 渲染后执行交互；a11y addon 基于 axe-core，可配合测试执行，并以 `parameters.a11y.test: 'error'` 让违规导致测试失败。自动无障碍检查只覆盖部分问题，不能替代键盘和视觉检查。

**本项目决策：**Storybook 用 Foundations、Components、Patterns 等目录组织可发现的例子，具体目录以当前工程为准。toolbar 统一控制深浅主题与紧凑/舒适密度；语言内容按实际能力验证，不据此声称完整国际化。每个组件展示实际支持的默认、hover、focus-visible、active、disabled、loading、error、empty 等状态。弹层必须验证打开后焦点、Escape 关闭、焦点回到触发器；输入区验证提交、禁用与错误反馈；整页验证长中文、长文件名、小视口与 200% 缩放。

Storybook 用来逐个确认组件和状态；例工程必须直接消费同一组件包，展示完整工作流和面板组合。只做截图画廊无法证明组件可复用；只做单组件也无法证明多个面板放在一起仍有一致的间距与层级。

来源：[Toolbars & globals](https://storybook.js.org/docs/essentials/toolbars-and-globals)、[Controls](https://storybook.js.org/docs/api/doc-blocks/doc-block-controls)、[Play function](https://storybook.js.org/docs/writing-stories/play-function)、[Accessibility tests](https://storybook.js.org/docs/writing-tests/accessibility-testing)。

## 给 agent 的约束建议

以下是本项目原创工作约束，供项目 Skill 与开发说明引用：

1. 先查看已有组件、tokens、对应 story，再添加页面；已有能力优先组合。
2. 全局视觉调整只改共享 token、组件 variant 或布局原语；不要在单页写补丁覆盖。
3. 不在业务组件中新增十六进制颜色、任意阴影、孤立字号或未登记的间距。
4. 新交互组件必须有明确语义、可见键盘焦点、状态 story 和至少一个真实组合示例。
5. 紧凑度、主题、弹层容器和滚动归属由统一机制处理；中文与窄屏是正常输入。
6. Skill 负责约束与入口，自动检查负责可检测规则；不能把一份 prose Skill 当作已经执行的验证。
7. 视觉调整先实际查看参考与本地完整工作面，比较结构、灰阶、边界、字重、输入区与阅读空间。普通控件弱边界、可见焦点与准确交互分别检查。
8. 提交前报告实际执行过的构建、交互、无障碍和视觉检查，保留未验证事项；测试通过不能作为外观接近参考产品的证明。

本文件记录参考与建议，不代表这些组件、检查或能力已在工程中实现；实际完成状态以当前源码、Storybook 和验证记录为准。

## 组件能力对照（2026-09-06）

[Nuxt UI / PrimeReact / PrimeVue 缺口清单](research/component-gap-audit-2026-09-06.md)记录当前 88 个本地组件族与三家官方 API 的对应、缺少的富功能组件、已有组件的增强点和建议顺序。对照版本为 Nuxt UI 4.11.0、PrimeReact 11.1.0、PrimeVue 5.0.1；组件、组合示例、商业扩展与 roadmap 分开标注。

本次只借鉴公开 API 和交互能力，没有复制源码、样式或资源。许可来源：[Nuxt UI v4.11.0 MIT](https://github.com/nuxt/ui/blob/v4.11.0/LICENSE.md)、[PrimeReact v11 迁移与 Pro 边界](https://primereact.dev/docs/styled/guides/migration/updating-to-v11)、[PrimeVue v5 Community / Commercial 许可与迁移](https://primevue.dev/migration/v5/)。Nuxt 的 Vue 实现仅用于设计参考；不会直接作为 React 组件依赖。

## Form 行为引擎（2026-09-06 工作区增量）

新增 Form 使用固定的 `react-hook-form@7.87.0`、`@hookform/resolvers@5.9.1` 和 `@standard-schema/spec@1.1.0`，均已读取安装包 MIT 许可。`zod@4.5.4` 仅用于开发期 catalog / Storybook 演示，不在 UI 运行依赖内；消费方可选择支持 Standard Schema 的验证库。来源：[React Hook Form](https://github.com/react-hook-form/react-hook-form)、[resolvers](https://github.com/react-hook-form/resolvers)、[Standard Schema](https://github.com/standard-schema/standard-schema)、[Zod](https://github.com/colinhacks/zod)。

本库的适配器保留字段路径和输入/输出类型，将无路径 schema 错误从 RHF 会清除的 `root` 移到保留的 `_form`，并把 validator 异常转为可重试的全表单错误。对应复现和源码见 [Form 文档](components/form.md)；外观继续使用现有 Field 与 Graphite tokens。

### VirtualList · 2026-09-06

Uses @tanstack/react-virtual 3.14.10 with virtual-core 3.17.8 (MIT); versions and license read from installed packages. API reference: https://tanstack.com/virtual/latest/docs/framework/react/react-virtual and https://tanstack.com/virtual/latest/docs/api/virtualizer. The installed TypeScript APIs are authoritative where latest documentation differs. Neutral rows use this library's original tokens; no upstream CSS copied.

### VirtualGrid · 2026-09-07

Uses the same fixed TanStack Virtual packages for independent horizontal and vertical windows. Capability and visual comparison uses the grid direction example on https://primevue.dev/virtualscroller/ and the installed TanStack `horizontal` API. Ring UI adds original Graphite tokens, ARIA grid structure and keyboard activity; no upstream CSS or example source copied.

### TreeView · 2026-09-07

Behavior follows the W3C WAI-ARIA APG Tree View Pattern at https://www.w3.org/WAI/ARIA/apg/patterns/treeview/. Capability and light documentation-surface comparison uses PrimeVue 5 Tree at https://primevue.dev/tree/, including Basic, Controlled, Checkbox and Accessibility sections. TREE-02 adds an original tri-state normalization model, disabled cascade barriers, range selection and batch selection. Ring UI keeps its own compact Graphite rows and implements the React state/keyboard model locally; no PrimeVue source, CSS or assets copied.

### AsyncTreeView · 2026-09-07

Capability comparison uses PrimeVue 5 Tree Lazy at https://primevue.dev/tree/ and Nuxt UI Tree documentation at https://ui.nuxt.com/docs/components/tree. Ring UI composes its own TreeView with AbortController cancellation, refresh keys, request-identity stale guards and node-level status controls; no upstream source, CSS or assets copied.

### ReorderableTreeView · 2026-09-07

Capability comparison uses the DragDrop and Multiple sections of PrimeVue 5 Tree at https://primevue.dev/tree/. Ring UI adds original controlled move helpers, scope matching, cycle and disabled-target guards, native pointer drop zones, Alt+Arrow equivalents and focus restoration; no upstream source, CSS or assets copied.

### TreeSelect · 2026-09-07

Capability scope uses PrimeVue 3 [TreeSelect](https://v3.primevue.org/treeselect/) for controlled single selection, checkbox selection and partial checked states, and PrimeVue 3 [Tree](https://v3.primevue.org/tree/) for lenient/strict filtering and lazy loading. Nuxt UI's current catalog exposes [Tree](https://ui.nuxt.com/docs/components/tree), [Popover](https://ui.nuxt.com/docs/components/popover) and [SelectMenu](https://ui.nuxt.com/docs/components/select-menu), but no dedicated TreeSelect. Ring UI composes its own TreeView, AsyncTreeView and Popover with an original search projection, controlled state, repeated form values and Graphite tokens; no upstream source, CSS, examples or assets copied.

### Cascader · 2026-09-07

Capability and keyboard scope uses PrimeVue 3 [CascadeSelect](https://v3.primevue.org/cascadeselect/) for arbitrary nested options, combobox/tree semantics, closed-state opening and popup arrow/Home/End/Escape behavior. The current Nuxt UI [component catalog](https://ui.nuxt.com/docs/components/) has advanced SelectMenu and Tree components but no dedicated cascader. Ring UI implements its own column listbox model, complete ID paths, explicit leaf/branch boundary, lazy request cancellation and Graphite tokens; no upstream source, CSS, examples or assets copied.

### TreeTable 基础 · 2026-09-07

Semantics and keyboard behavior follow the W3C WAI-ARIA APG [Treegrid Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/). Capability scope uses PrimeVue 3 [TreeTable](https://v3.primevue.org/treetable/) for treegrid rows, expansion metadata and checkbox selection. Ring UI implements its own generic node/column model, row-focused keyboard navigation, tri-state normalization, disabled cascade barriers and Graphite table tokens; no upstream source, CSS, examples or assets copied.

### TreeTable 高级 · 2026-09-07

Filtering, lazy nodes and root pagination capability scope uses PrimeVue 3 [TreeTable](https://v3.primevue.org/treetable/), while row and hierarchy semantics continue to follow the W3C WAI-ARIA APG [Treegrid Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/). Ring UI defines its own controlled query/column/page state, ancestor/subtree projection rules, fixed structural first column, AbortSignal request isolation and stable-ID selection normalization; no upstream source, CSS, examples or assets copied.

### Transfer · 2026-09-07

Capability scope uses PrimeVue 5 [PickList](https://primevue.dev/picklist/) and PrimeReact v11 [PickList](https://primereact.dev/docs/styled/components/picklist) for dual collections, filtering and transfer controls. Ring UI composes its own Listbox with ordered stable IDs, separately controlled selections and queries, current-result bulk rules, disabled-item barriers, responsive Graphite layout and Alt+Arrow equivalents; no upstream source, CSS, examples or assets copied.

### SortableList · 2026-09-07

Capability scope uses PrimeVue 5 [OrderList](https://primevue.dev/orderlist/) and PrimeReact v11 [OrderList](https://primereact.dev/docs/styled/components/orderlist). Ring UI defines its own stable order normalization, batch movement, disabled segment barriers, Alt+Arrow controls, native drag feedback and Graphite layout; no upstream source, CSS, examples or assets copied.

### ResourceList 数据规模 · 2026-09-07

能力范围核对 PrimeVue 5 [VirtualScroller](https://primevue.dev/virtualscroller/) 的大数据窗口、loading 与 lazy 分块，以及 Nuxt UI 当前[组件目录](https://ui.nuxt.com/docs/components/)中 Listbox 的搜索、虚拟化和富项目定位。ResourceList 复用本项目已验证的 TanStack Virtual 适配层，定义自己的本地/远程边界、已加载/总量文案、手动或滚动增量、稳定 ID 选择与 Graphite 行布局；网络请求、缓存和取消由宿主实现。未复制上游源码、CSS、示例或资源。PrimeVue DataView 的列表/网格切换属于后续 RESOURCE-02，不混入本项。

### ResourceView / DataView · 2026-09-07

能力范围核对 PrimeVue 5 [DataView](https://primevue.dev/dataview/) 的列表/网格布局、分页、排序、loading 和带 `aria-pressed` 的布局按钮。Ring UI 定义自己的单一集合投影、受控布局偏好、查询复位页码、稳定 ID 跨布局选择、当前页批量范围和 Graphite 响应式卡片；网格自定义只替换内容槽，不另建业务状态。未复制上游源码、CSS、示例或资源。

### LogViewer 大数据与跟随 · 2026-09-07

实现核对当前安装 `@tanstack/react-virtual@3.14.10` 和官方 [Virtualizer API](https://tanstack.com/virtual/latest/docs/api/virtualizer)：动态 `measureElement`、稳定 `getItemKey`、末尾锚点、追加跟随、初始偏移、范围与末尾定位构成日志虚拟窗口。能力范围同时核对 PrimeVue 5 [VirtualScroller](https://primevue.dev/virtualscroller/) 的大数据、lazy 与 loading 状态。Ring UI 复用自己的 VirtualList，定义结构化等级/查询、宿主历史分页、用户滚动暂停、完整受控视图偏好和 Graphite 紧凑日志行；不解析 ANSI、不执行终端命令，也不复制上游源码、CSS、示例或资源。

### FileUpload 生命周期 · 2026-09-07

能力范围核对 PrimeVue 5 [FileUpload](https://primevue.dev/fileupload/) 的 drag/drop、multi、progress、validation、cancel 与 custom upload，以及 MDN [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) 的 AbortSignal 和异步取消语义。Ring UI 保留原有本地校验，定义自己的受控队列项、逐文件状态/错误、宿主 transport 与迟到结果隔离；不内置上传地址、鉴权、分片或存储协议。图片预览属于后续 UPLOAD-02，本项没有复制上游源码、CSS、模板或资源。

### FileUpload 本地预览 · 2026-09-07

能力存在性核对 Nuxt UI 当前组件目录中的 FileUpload，以及 PrimeVue 5 [FileUpload Image Preview](https://primevue.dev/fileupload/#image-preview) 的缩略图队列。资源语义依据 MDN [URL.createObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static) 与 [URL.revokeObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static)：临时 Blob URL 在文件移除、替换和组件卸载时释放。Ring UI 使用自己的紧凑行、状态独立预览、解码失败回退和非图片表示；不复制上游网格模板、源码、CSS、图像或品牌资源，也不在 FileUpload 内实现全屏 Gallery。

### ImageGallery 能力边界（2026-09-07）

基础集合能力核对 PrimeVue [Galleria](https://primevue.org/galleria/) 的活动项、缩略图、前后导航与无障碍结构，以及 PrimeVue [Image](https://primevue.org/image/) 的预览按钮、模态层、缩放、旋转和关闭键盘语义。Ring UI 以 React、Base UI Dialog 和 Graphite tokens 独立实现受控图片集合、加载/失败/重试、焦点恢复、有界变换与切图/关闭复位；全屏使用浏览器 Fullscreen API 的实际状态，下载只提供当前条目的宿主回调。示例图是仓库内生成的抽象 SVG data URI，不复制上游图片、模板、CSS、源码或品牌资产。

### Carousel 能力边界（2026-09-07）

能力范围核对 PrimeVue [Carousel](https://primevue.org/carousel/) 的活动页、可见/移动项、响应式、循环、自动播放与无障碍结构，以及 Nuxt UI [Carousel](https://ui.nuxt.com/docs/components/carousel) 的滑动与内容插槽定位。Ring UI 以独立 React 状态、Pointer Events、ResizeObserver 和 Graphite tokens 实现；自动播放具有显式暂停按钮，并在悬停或焦点进入时暂缓。没有复制上游源码、Vue 模板、CSS、示例内容或品牌资产，也未将未安装的 Embla 声称为实现依赖。

### ImageCompare 能力边界（2026-09-07）

能力范围与键盘契约核对 PrimeVue [ImageCompare](https://primevue.dev/imagecompare/) 的重叠图层、响应式容器、原生 range 语义与方向键/Home/End/PageUp/PageDown 支持。Ring UI 以独立 React 状态、Pointer Events、横纵裁剪和 Graphite tokens 实现，并增加两侧独立 loading/error 与稳定的宿主重试回调；没有复制上游源码、Vue 模板、CSS 或示例图片。

### PropertyList 字段适配 · 2026-09-07

能力范围核对 Nuxt UI 当前组件目录中的 Input、InputNumber、Switch、Select、InputDate 与 FormField，并核对 Base UI [Input](https://base-ui.com/react/components/input)、[Switch](https://base-ui.com/react/components/switch) 和 [Select](https://base-ui.com/react/components/select) 对可访问名称与受控值的约束。Ring UI PropertyList 将自己的 Field、Input、NativeSelect 与 Switch 组合成同步保存行，增加嵌套路径、草稿通知、逐项禁用/只读和焦点恢复；没有复制上游源码、CSS、模板或资源，也不把这个同步属性列表称为完整 Form 引擎。

### KeyValueEditor 字段适配 · 2026-09-07

沿用 PropertyList 的 Nuxt UI 表单字段目录与 Base UI Input/Switch/Select 可访问契约，KeyValueEditor 继续保留字符串草稿，以便无效数字和不完整值不会在输入中丢失；布尔、选项与日期只改变编辑控件，宿主仍获得稳定的字符串配置值。Ring UI 增加显式嵌套路径、草稿通知、逐项禁用/只读和 Field 错误结构；没有复制上游源码、CSS、模板或资源，也不把文本遮罩称为安全存储。

### DataTable 受控远程状态 · 2026-09-07

行为引擎使用固定的 `@tanstack/react-table@8.21.3`（MIT，许可已从安装包读取）。官方分页文档明确 manual pagination 接收已经分页的数据，并需要 `rowCount` 或 `pageCount` 得知远程总量；排序文档要求客户端/服务端筛选、排序和分页保持一致，受控排序通过 state 与回调交给宿主；行选择文档说明受控 selection 可以保留当前 `data` 中不存在的稳定 ID。来源：[Pagination Guide](https://tanstack.com/table/v8/docs/guide/pagination)、[Sorting Guide](https://tanstack.com/table/v8/docs/guide/sorting)、[Row Selection Guide](https://tanstack.com/table/v8/docs/guide/row-selection)。

Ring UI 用单一 `manual` 边界统一这三项远程处理，并新增本地/受控双模式、筛选与排序回到第 1 页、跨页选择计数和当前页全选范围。Graphite 的紧凑表格布局、状态文案、Story 和宿主契约均为本项目实现；未复制 TanStack、PrimeReact 或 PrimeVue 的 CSS、示例源码或资源。

### DataTable 列筛选 · 2026-09-07

TanStack Table v8 的 [Column Filtering Guide](https://tanstack.com/table/v8/docs/guide/column-filtering) 定义了多列筛选状态、受控回调、manual server-side filtering 和列级 filter functions；安装版本 8.21.3 的类型与 API 已同时核对。PrimeVue 5 [DataTable Filter](https://primevue.dev/datatable/) 用 filter model 和自定义 editor 支持行内/菜单两种表现、匹配方式、清除/应用与远程 lazy 数据，作为能力范围和轻色表面视觉参考。

Ring UI 选择紧凑表头菜单，公开自己的 `text` / `select` / `number` / `date` 判别联合与稳定 JSON 子句。不同列是 AND，同列枚举值是 OR，区间包含端点；网络、数据库表达式和时区解释留给宿主。没有复制参考实现的源码、CSS、模板或资源。

### DataTable 列管理 · 2026-09-07

实现核对 TanStack Table v8 的 [Visibility](https://tanstack.com/table/v8/docs/guide/column-visibility)、[Ordering](https://tanstack.com/table/v8/docs/guide/column-ordering)、[Sizing](https://tanstack.com/table/v8/docs/guide/column-sizing) 与 [Pinning](https://tanstack.com/table/v8/docs/guide/column-pinning) 状态/API。Ring UI 用原有 Graphite tokens 实现管理菜单、sticky 单表布局、指针 separator 和键盘操作；未复制上游示例代码或 CSS。

### DataTable 行展开与分组 · 2026-09-07

实现核对 TanStack Table v8 的 [Expanding Guide](https://tanstack.com/table/v8/docs/guide/expanding) 与 [Grouping Guide](https://tanstack.com/table/v8/docs/guide/grouping)：展开状态是 `true | Record<rowId, boolean>`，层级数据由 `getSubRows` 提供，自定义详情可通过 `getRowCanExpand` 开放；行分组由有序字段数组、grouped/aggregated/placeholder 单元格状态与列聚合函数组成。Ring UI 在此行为引擎上实现自己的紧凑菜单、组头/汇总插槽、稳定叶行选择和 Graphite 样式；未复制上游示例代码、CSS 或资源。

### DataTable 单元格与行编辑 · 2026-09-07

能力范围核对 PrimeVue 5 [DataTable Editing](https://primevue.dev/datatable/) 的 cell / row 两种模式、editor 插槽、完成/保存事件、稳定 dataKey 与行编辑按钮可访问名称。Ring UI 实现独立的 React 草稿事务：同步列校验、异步宿主提交、失败保留与重试、受控草稿、IME 保护和焦点归还；数据成功写回仍由宿主负责。编辑器复用本库 Input / NativeSelect 与 Graphite tokens，没有复制上游源码、CSS、模板或资源。

### DataTable 导出与视图偏好 · 2026-09-07

状态边界核对 TanStack Table v8 [Fully Controlled](https://tanstack.com/table/v8/docs/framework/react/examples/fully-controlled) 示例：table state 可由宿主统一接管，再从该状态派生行为。导出能力范围核对 PrimeVue 5 [DataTable](https://primevue.dev/datatable/) 的 CSV 导出与表格状态能力。Ring UI 不复制实现，而是公开带范围、格式、可见列、稳定 ID、查询和远程数据标记的宿主请求，并定义带 schema 版本和列兼容校验的原创视图快照；组件不访问 DOM、localStorage 或网络。

### DataTable 行虚拟化 · 2026-09-07

实现核对 TanStack Virtual [Virtualizer API](https://tanstack.com/virtual/latest/docs/api/virtualizer)：总量、滚动元素、估算尺寸、稳定 item key、overscan、动态 `measureElement`、可见范围与 `scrollToIndex` 构成虚拟窗口契约；安装版本 3.13.23 的类型和运行时也已核对。PrimeVue 5 [DataTable Virtual Scroll](https://primevue.dev/datatable/) 作为表格大数据、lazy 页边界与固定列组合的能力范围参考。Ring UI 复用自己的 Table 行模型、Graphite tokens 与固定列规则，公开稳定行 ID 定位和范围回调，并把详情/汇总作为独立测量项；未复制上游示例源码、CSS、模板或资源。

### InputTags · 2026-09-07

能力范围核对 Nuxt UI 4 [InputTags](https://ui.nuxt.com/docs/components/input-tags) 的任意标签、分隔符、重复值、数量上限与拖放/删除方向，以及 PrimeVue 3 [Chips](https://v3.primevue.org/chips/) 的受控数组、分隔输入、模板与键盘说明。Ring UI 实现独立的 React 受控/非受控契约、三种去重策略、批量粘贴、IME、原位编辑、标签级状态、删除焦点恢复、原生重复表单值和 Graphite 紧凑 tokens；未复制上游源码、CSS、模板或资源。

TAGS-02 的建议查询复用本库 AsyncCombobox 的 AbortSignal / 请求序号状态机，并按 Base UI [Combobox](https://base-ui.com/react/components/combobox) 的输入、listbox 和活动项语义实现可选弹层；异步创建保持宿主回调边界。它不是 Nuxt 或 PrimeVue 组件的 React 移植。

### AsyncCombobox · 2026-09-07

能力范围核对 Nuxt UI 4 [SelectMenu](https://ui.nuxt.com/docs/components/select-menu) 的可搜索高级选择器、PrimeVue [AutoComplete](https://v3.primevue.org/autocomplete/) 的 suggestions / complete 查询边界，以及当前安装 Base UI 1.8 的 [Combobox](https://base-ui.com/react/components/combobox) 受控输入、筛选和键盘契约。Ring UI 把数据获取留给宿主 `loadOptions`，本地实现 AbortSignal 取消、请求序号保护、重试、状态呈现和标签缓存；未复制上游源码、CSS、模板或资源。

### AsyncMultiSelect · 2026-09-07

能力范围继续核对 Nuxt UI 4 [SelectMenu](https://ui.nuxt.com/docs/components/select-menu) 的 multiple / searchable 组合、PrimeVue 3 [AutoComplete Multiple](https://v3.primevue.org/autocomplete/) 的多值 chips 与查询建议，以及 Base UI [Combobox](https://base-ui.com/react/components/combobox) 的 multiple、Chips、Value 和原生表单契约。Ring UI 与 AsyncCombobox 共享原创请求状态机，另行实现受控多值、选择后查询清空、已选标签生命周期缓存和紧凑 Graphite chips；未复制上游源码、CSS、模板或资源。

SELECT-02 继续核对 Nuxt UI 4 [SelectMenu](https://ui.nuxt.com/docs/components/select-menu) 的可搜索多选与创建定位、PrimeVue 5 [MultiSelect](https://primevue.org/multiselect/) 的分组、全选/半选、禁用选项和 header/footer 批量动作，以及 PrimeReact [MultiSelect](https://primereact.org/multiselect/) 的 grouped / optionDisabled / selectAll 能力边界。Ring UI 定义自己的扁平 `group` 选项模型、当前结果范围、禁用值保留规则和宿主创建回调，并复用 Base UI Combobox 语义与 Graphite tokens；未复制上游源码、CSS、模板或资源。

SELECT-03 核对 Base UI 1.8 [Combobox](https://base-ui.com/react/components/combobox) 的 `virtualized`、外部筛选窗口与已选记录保留规则，TanStack Virtual [Virtualizer API](https://tanstack.com/virtual/latest/docs/api/virtualizer) 的稳定 key、overscan、`rangeExtractor`、`scrollToIndex`、动态 `measureElement` 和滚动位置校正，以及 PrimeVue 5 [MultiSelect](https://primevue.org/multiselect/) 的大集合 virtual scroller 能力范围。Ring UI 把活动项保持在实际渲染范围，用可变 DOM 高度校正滚动锚点，并将增量请求、取消、过期响应隔离与重试定义为宿主 API；未复制上游源码、CSS、模板或资源。

### ColorPicker / ColorInput · 2026-09-07

能力范围核对 Nuxt UI [ColorPicker](https://ui.nuxt.com/docs/components/color-picker) 的表单选择器定位，以及 PrimeVue [ColorPicker](https://v3.primevue.org/colorpicker/) 的受控值、弹出/内联模式和 HEX/RGB/HSB 格式。Ring UI 实现独立 React 契约，选择 HEX/RGB/HSL 文本输出，并增加无效草稿恢复、透明度边界、可见 RGB(A) 通道、预设、原生表单值和提交事件。颜色空间端点与色相渐变进入本库 token 源；未复制上游源码、CSS、模板或资源。

### InputDate · 2026-09-07

能力范围核对 Nuxt UI [InputDate](https://ui.nuxt.com/docs/components/input-date) 的分段日期输入定位、PrimeVue 3 [Calendar](https://v3.primevue.org/calendar/) 的受控值、格式、locale、手工输入与日期上下限，以及 Base UI [Input](https://base-ui.com/react/components/input) 的可访问名称要求。Ring UI 实现独立的本地日历日 React 契约、locale 顺序推导、提交值恢复、范围/禁用日校验、分段键盘操作、Calendar 联动和 `YYYY-MM-DD` 表单序列化；未复制上游源码、CSS、模板或资源。

### InputTime · 2026-09-07

能力范围核对 Nuxt UI [InputTime](https://ui.nuxt.com/docs/components/input-time) 的专用时间输入定位，以及 PrimeVue 5 [DatePicker Time](https://primevue.dev/datepicker/#time) 的 timeOnly、12/24 小时格式和时间微调按钮可访问名称。Ring UI 使用独立的纯时间对象、分段输入、步进/范围状态机、AM/PM 映射和稳定表单值；没有复制上游源码、CSS、模板或资源。

### DateTimePicker · 2026-09-07

能力范围核对 Nuxt UI [InputDate](https://ui.nuxt.com/docs/components/input-date) 与 [InputTime](https://ui.nuxt.com/docs/components/input-time) 的专用分段字段，以及 PrimeVue 5 [DatePicker](https://primevue.dev/datepicker/) 的 `showTime`、`hourFormat`、日期上下限和输入可访问性。Ring UI 直接组合自己的 InputDate / InputTime 状态机，公开无时区的本地日期时间对象、跨日边界、完整值提交和稳定表单文本；未复制上游源码、CSS、模板或资源。

### DateRangePicker 预设与 locale · 2026-09-07

DATERANGE-01 核对 Nuxt UI [Calendar](https://ui.nuxt.com/docs/components/calendar) 的 range 选择定位、PrimeVue 5 [DatePicker](https://primevue.dev/datepicker/) 的 range / locale / minDate / maxDate 能力，以及 React DayPicker [Range Mode](https://daypicker.dev/selections/range-mode) 和 [PropsBase locale](https://daypicker.dev/api/react/interfaces/PropsBase) 的范围、禁用日与本地化契约。Ring UI 定义自己的预设回调、超界禁用、草稿提交和可替换格式/文案 API，保留现有清除语义与 Graphite tokens；未复制上游源码、CSS、模板或资源。

### DateTimeRangePicker · 2026-09-07

DATERANGE-02 核对 PrimeVue 5 [DatePicker](https://primevue.dev/datepicker/) 的 range、showTime、12/24 小时和 min/max 能力，Nuxt UI [InputDate](https://ui.nuxt.com/docs/components/input-date) / [InputTime](https://ui.nuxt.com/docs/components/input-time) 的分段字段定位，以及 MDN [`datetime-local`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/datetime-local) 的本地值、稳定文本和时区分离边界。Ring UI 复用自己的 DateTimePicker，定义独立起止对象、完整范围校验、固定键序 JSON 与显式 IANA 时区元数据；没有复制上游源码、CSS、模板或资源。

### PasswordInput · 2026-09-07

能力范围核对 PrimeVue 3 [Password](https://v3.primevue.org/password/) 的强度、显隐、可替换反馈和 `aria-live` 说明，以及 Base UI [Input](https://base-ui.com/react/components/input) 与 [Forms](https://base-ui.com/react/handbook/forms) 的可访问名称、描述、错误和 ref 要求。Ring UI 使用宿主传入的规则与强度算法，保留原生 password、autocomplete 和 FormData 语义；未复制上游源码、CSS、模板或资源。

### InputMask · 2026-09-07

能力范围核对 PrimeVue 3 [InputMask](https://v3.primevue.org/inputmask/) 的 `9 / a / *` 槽位、格式字面量、`?` 可选尾段、slot placeholder、未完成值策略与原生输入可访问名称。Ring UI 公开独立 raw/display 值与三个格式工具，实现 React 受控/非受控状态、格式化粘贴、格式符删除、光标恢复、Unicode composition 和 raw FormData；未复制上游源码、CSS、模板或资源。

### Listbox · 2026-09-07

能力范围核对 Nuxt UI 4 [Listbox](https://ui.nuxt.com/docs/components/listbox) 与 PrimeVue 5 [Listbox](https://primevue.org/listbox/) 的常驻单/多选、分组、搜索、禁用、模板化选项和虚拟滚动；键盘与焦点语义按 W3C WAI-ARIA APG [Listbox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) 实现。窗口化复用已安装 TanStack Virtual 的 [Virtualizer API](https://tanstack.com/virtual/latest/docs/api/virtualizer)，保留活动索引并公开渲染/可见范围。Ring UI 使用独立 React 状态、`aria-activedescendant`、Shift 连选、批量选择、受控活动项、重复表单值、宿主加载边界与 Graphite 紧凑 tokens；富选项不允许嵌入交互控件，未复制上游源码、CSS、模板或资源。

### MeterGroup / ProgressGroup · 2026-09-07

能力范围核对 PrimeVue 5 [MeterGroup](https://primevue.org/metergroup/) 的多段测量、标签模板与 meter 语义，以及 Nuxt UI [ProgressGroup](https://ui.nuxt.com/docs/components/progress-group) 的多段任务进度定位。范围属性按 W3C WAI-ARIA APG [Range-Related Properties](https://www.w3.org/WAI/ARIA/apg/practices/range-related-properties/) 和 [Meter Example](https://www.w3.org/WAI/ARIA/apg/patterns/meter/examples/meter/) 处理：测量量始终提供当前值，不确定任务进度可以省略当前值。Ring UI 使用独立 React 结构、Graphite tokens、可读图例、零值与超额反馈；没有复制上游源码、CSS、模板或资源。

### Rating · 2026-09-07

能力范围核对 Nuxt UI [InputRating 发布说明](https://github.com/nuxt/ui/releases) 的步长、长度、清除、悬停预览和自定义图标，以及 PrimeVue 5 [Rating](https://primevue.dev/rating/) 的半星、受控值、级数、只读/禁用、表单与原生 radio 键盘模型。Ring UI 采用独立 React 受控/非受控状态、隐藏原生 radio 选项、Graphite 三档尺寸和语义色；没有复制上游源码、CSS、模板或资源。横向评分是组件契约，纵向展示由宿主布局组合。

### Knob · 2026-09-07

能力范围核对 PrimeVue 5 [Knob](https://primevue.dev/knob/) 的受控值、min/max/step、格式化、尺寸、轨道、颜色、外部控制、只读/禁用、表单和 slider 键盘模型。Ring UI 实现独立 React 环形指针映射与 270° SVG 轨道，提供 Graphite 三档尺寸/线宽和语义色；没有复制上游源码、CSS、模板或资源。Slider 继续负责线性单值/范围，NumberField 负责精确文本编辑。

## Composer 结构化草稿参考（2026-09-08）

本轮查看 Nuxt UI v4.11.1 [ChatPrompt](https://ui.nuxt.com/docs/components/chat-prompt) 的 With an Editor 示例：输入、命令/提及与工具区组合提供能力参考。Nuxt UI 页面注明 MIT；本项目未复制其 Vue/Tiptap 实现或品牌资源，采用现有 React 原生 Textarea 和原创 Graphite tokens。实现边界及视觉差异见 [Composer 验收](validation-composer.md)。

## Composer 附件组合（2026-09-08）

继续以 [Nuxt UI ChatPrompt / With an Editor](https://ui.nuxt.com/docs/components/chat-prompt#with-an-editor) 的输入、附件与工具同容器结构为参考。截图 `.logs/composer-reference.png` 在本轮 Composer 工作中实际查看。Ring 的附件复用本库 FileUpload，不复制 Nuxt 的 Vue/Tiptap 实现；本地文件和宿主上传状态分开。360px 的四种主题密度截图见 `.logs/composer-attachments-*.png`，实际查看深色紧凑、浅色舒适：附件名称可截断并保留 title，移除动作保持可见。相比参考的附件预览布局，本实现采用文件行、明确校验提示与受控队列，待验收记录汇总。

## ChatOverlay（2026-09-08）

参考 [Nuxt UI ChatPalette / Within a Modal](https://ui.nuxt.com/docs/components/chat-palette#within-a-modal) 的消息滚动区与底部输入组合。查看 v4.11.1 深色文档示例，并与本地四种主题密度小窗口截图比较；具体边界见 [验收](validation-chat-overlay.md)。原创 React 组合复用本库组件，没有复制 Vue 实现或参考品牌素材。

## ChatPalette（2026-09-08）

复用此前查看的 [Nuxt UI ChatPalette](https://ui.nuxt.com/docs/components/chat-palette) 对话组合结构，并加入本库 CommandSearch 作为命令和会话入口。命令视图为 Ring 原创组合，不声称来自参考产品的同名功能。具体视觉差异、紧凑尺寸和验证边界见 [验收](validation-chat-palette.md)。

## Chart（2026-09-08）

使用 Recharts 3.10.1（MIT）作为 React 图表渲染依赖；键盘与读屏契约参考 https://github.com/recharts/recharts/blob/main/storybook/stories/API/Accessibility.mdx ，图形范围参考 https://primevue.dev/chart/ 。Graphite 颜色和控件组合为本库实现；首批五种图形已验收，不声称完整对齐 PrimeVue 的全部图形。

## Scheduler（2026-09-09）

采用 FullCalendar Standard 7.1.0（MIT）的日网格、时间网格、交互引擎及结构 CSS。Graphite slot classes、工具栏和表单为本库实现；不引入 Premium 资源时间线。行为来源：https://fullcalendar.io/docs/eventDrop 、https://fullcalendar.io/docs/eventResize ；视觉参考：https://fullcalendar.io/docs/timegrid-standard-view-demo 。

## 剩余组件评估（2026-09-09）

[逐项决策](research/remaining-component-decisions-2026-09-09.md) 记录 15 项评估及官方链接。本次仅阅读公开文档，没有引入 Nuxt、PrimeVue 或 PrimeUI PRO 源码、样式、字体和品牌素材。

[PrimeUI PRO 官网](https://primeuipro.dev/) 已声明 React 版可用，修正 2026-09-06 报告中“React 仍在开发”的时点结论；这不证明五项 roadmap 能力已有具体 React 发布包。当前 [PrimeVue 导航](https://primevue.dev/iftalabel/) 仍列 DataGrid、Sheet、Gantt Chart、Diagram、PDF Viewer 为 Roadmap。未核实这些未来组件的包版本及具体授权合同，本轮不采购或选入依赖。

## 组件库首页（2026-09-09）

根据用户要求参考 [PrimeVue 官网首页](https://primevue.dev/) 的主标题、双入口、交互工作台、快速开始与主题介绍结构，实际查看浅色桌面截图。Ring 使用自己的 Graphite tokens、中文文案与现有组件，未复制上游源码、品牌、客户标志或商业数据。布局差异及本地验证见 [首页说明](homepage.md)。

## Cursor Web 确认与控件参考（2026-10-09）

实际检查用户指定的 Cursor Web Agent 页面，读取可见按钮、搜索弹窗的 DOM 和 computed styles，另查看用户提供的通知确认截图。网页内容包含私人任务，本项目不保存或发布其对话截图与 URL 标识。公开产品入口为 [Cursor Agents](https://cursor.com/agents)。

实际观察：Review 工具按钮为 24 CSS px 高、13px 字号、400 字重、6px 圆角；搜索弹窗宽 520px、8px 圆角、深灰层和轻边界；当时 Chrome 的 devicePixelRatio 为 1.5。原通知弹窗当时未出现，截图中的标题、footer 内距与宽度没有获得 DOM 量度。不能把搜索弹窗的值称为通知弹窗的实际尺寸，也不能直接将截图像素当作 CSS px。

Ring 据此调整自己的共享灰阶与界面尺度，并添加蓝色强调按钮、紧凑确认变体和组件总览。蓝色、字体、间距和阴影由本库原有 token 体系定义；保留开源 Inter Variable，不复制 Cursor 的 X VF Mark 字体、品牌、图像、源代码或完整 CSS。总览是本库的组件检查页面，结构不同于 Cursor Agent 应用，亦不是官方 Cursor tokens 的交付。

2026-10-10 的后续留白修正另使用用户提供的本库 Alert / Spinner / ScrollArea 总览标注和本库右键菜单裁图作为现状证据。菜单横纵内距和固定滚动边缘是本库原创共享规则，不是 Cursor 官方尺寸。Chrome 实际比较记录见 overview.md 第三轮反馈。

## 任务卡片留白参考（2026-10-10）

用户提供的一张深色任务提案卡片裁图，用于实际比较状态标题区、正文区、底部动作区的内距、分隔线和相关文字间隔；另提供本库 ToolCall 展开错误区的标注裁图作为待修现状。参考裁图未提供 DOM、缩放比例或 CSS 尺寸，因此不将图像像素称为上游 token。仓库不复制或发布参考图中的私人任务标识和正文，不采用其品牌、字体或实现源码。本库的 16/12px 卡片内距及 8px 相关文字间隔由自己的共享 tokens 定义。验证范围和差异记录在 validation-card-regions.md。

## 穿梭选择器列表留白（2026-10-10）

用户提供本库 Transfer 的深色裁图，指出短说明被固定双行、条目留白过小。实际检查当前总览的组件、行盒和两侧标题位置；修正共享 Listbox 及 Transfer 的组合对齐。没有从未知产品推断 CSS 数值；本库复用已有菜单横向内距、单元格纵向内距和内容间距 tokens。比较与验证见 validation-listbox-insets.md。

## 动态配色说明页（2026-10-10）

根据前述官方文档调研制作本地交互说明页，介绍 Nuxt UI 的颜色与样式分离、PrimeVue 的主色 / 表面色分层关系。原始来源见 theme-guide.md；新增有限示例色与冷暖中性色值由 Ring token 源定义，未复制参考图库、品牌或完整样式。内部示例作用域不作为已完成的公开主题引擎。用户浏览器检查深色桌面，并检查浅色和窄屏产物。

## 命名色阶与运行时主题（2026-10-10）

用户确认 Gray / Zinc 一类中性色板之后，正式配色接口采用 Graphite、Gray、Zinc、Slate、Stone、Neutral，并提供 17 套彩色主色。命名 50–950 色阶读取自本机实际安装的 Tailwind CSS 4.3.3（https://github.com/tailwindlabs/tailwindcss，MIT），从 OKLCH 转为裁剪 sRGB 后保存在 DTCG token 源中；许可证完整文本见 packages/tokens/THIRD_PARTY_NOTICES.md。Graphite 保持原创；层级映射、主题作用域、组件颜色与布局由 Ring 实现。不会将这些可选色阶称为全部原创，也不复制 Nuxt、Prime 或 Cursor 的完整主题 CSS、品牌和私有素材。实际比较 dark/compact Zinc + Violet 与局部 Stone + Rose 弹窗，记录在 theme-guide.md。

2026-10-10 的动作尺寸调整使用用户提供的本库 theme-guide 局部浅色面板裁图，实际测量其按钮与菜单后修改共享高度、文字和内距 tokens。不是 Cursor 或其他产品的官方尺寸；比较与验证见 validation-action-size.md。

## 顶栏主题菜单（2026-10-10）

实际打开 https://ui.nuxt.com/ 的 Default theme 菜单，观察 Primary / Neutral 的带色点子菜单、当前值及选中勾选，以及 Light / Dark / System 的横排图标选择。主页当时显示 v4.11.3；该版本标识仅记录观察，不据搜索结果推断最新版本。Ring 的实现复用现有 Base UI DropdownMenu 与共享 token，沿用菜单结构和交互思路；使用自己的14px菜单文字、36 / 40px行高、字体、边界和色阶，不复制上游品牌或完整样式。字体、图标库和圆角配置不纳入本轮入口；详情见 validation-theme-menu.md。

## 高密轨迹面板与 Base UI 菜单（2026-10-21）

- **高密轨迹面板**：用户提供的深色开发工具“编辑轨迹”面板截图（第三方浏览器扩展的事件轨迹，原图约 1024×864）。实际观察：一行卡片头含时间、类型、标题、右对齐耗时与小标签；卡片内为可折叠源码首行与“N 行”计数、截断的绿色等宽结果行；错误卡只有红色边界与文字；顶部为 open / read / write 三条刻度通道，列表中有 “TURN 1” 分组标签，右下角为浮动“回到最新”胶囊。用于确定 dense 的文字、行高、内距、圆角与组件结构；数值为本项目估算后的原创取值，不复制截图中的品牌名称、URL、字体或资产。Lab 复刻页使用 example.com 地址和“示例扩展”名称，全部为本地数据。
- **Base UI v1 菜单演示**：[Base UI Menu 文档](https://base-ui.com/react/components/menu) 的圆角演示。参考的是同心几何关系（弹层圆角 = 条目圆角 + 弹层内距、内缩分隔线、图标与文字间距），具体取值写在 `components.menu` 中，未复制演示样式表。
- **依赖**：`@base-ui/react` 由 1.8.0 升级到 1.9.0（MIT，见 `packages/ui/THIRD_PARTY_NOTICES.md`）。该版本的变更日志以修复与性能为主；Combobox / Autocomplete 的自动卸载与 `actionsRef` 解耦不影响本库，本库没有使用 `actionsRef`。

## Dashboard 组件边界（2026-10-28）

只读核对 Nuxt UI v4 的 DashboardGroup／Sidebar／Panel／Navbar，以及移动端 Toggle 与桌面 Collapse 的接口和区域职责。来源与 Ring 的原创实现边界见 [Dashboard 组件与迁移](dashboard-composition.md#参考)。Ring 复用自己的 React／Base UI 组件与 tokens，未复制 Vue 代码、CSS 或品牌素材。


## 当前基础组件方向（2026-11-08）

参考 affectUI 公开页面的视觉层级：紧凑文字、中性表面、柔和边缘和少量操作。专门的 affect 实现、示例、目录和 npm 子入口已移除；Page、Panel、Table 继续基于本库原语实现。购买的商业源码保存在 D:/affectui-downloads，不纳入此仓库或发布包。当前三个 API 层为 basic、complex、ai。参考页面：https://www.affectui.com/components/data-table 和 https://www.affectui.com/components/approval-card 。

## 侧栏折叠与菜单边缘（2026-11-10）

实际在浏览器检查 [affectUI Segmented Control](https://www.affectui.com/components/segmented-control) 页面侧栏：`#sidebar-components.subnav` 收起后计算样式为 `display:grid`、`grid-template-rows:0px`，过渡为 `grid-template-rows 0.24s cubic-bezier(0.22,1,0.36,1)`，visibility 延后到过渡结束。这仅说明该侧栏的 CSS 机制，不能据此推断整个站点的动画依赖。未读取或复制付费源码。

Ring 采用现有 Base UI Collapsible 的高度测量、过渡生命周期与键盘语义，动效读取本库 motion tokens；依次列出基础、复杂、AI 大组。菜单外层左右零内距参考用户提供的“设置 / Ring Windows”截图；保留本库自己的条目文字内距、垂直间距和圆角。


## 原创业务应用示例（2026-11-25）

实际查看用户提供的三张深色工作台截图（`codex-clipboard-71a11cf3-81f2-4556-8c01-b00043689851.png`、`codex-clipboard-a950020b-7253-4059-a2ef-d2efe58eed98.png`、`codex-clipboard-1b8eca4e-756b-4c95-aab0-d9adeca77273.png`），只参考安静侧栏、工作区分组、密集数据与按需详情的结构。店铺运营、产品分析、项目任务使用原创名称、数据、信息结构和布局，没有复制截图中的事件、实体、数值、图形、素材或商业源码。通过本库公开 Dashboard、Page、Panel、Chart、DataTable、Kanban 和 Base UI 原语组合；视觉比较与验证边界见 [应用示例验证](validation-application-examples.md)。

## 统一工作台和主题编辑器（2026-11-25）

实际查看 [tweakcn 编辑器](https://tweakcn.com/editor/theme) 的配色、字体与其他参数入口，并对照用户提供的深色界面截图检查滑杆和数值输入。[Graphical 官方预览](https://www.graphicalui.com/marketing/preview?mode=light&tab=theme&theme=atlas) 提供 Theme／Components 两类预览，[Graphical 官网](https://www.graphicalui.com/) 说明双主题、字体、尺度、形状和效果，以及主题与组件的导出方式。栈桥工作台用本库组件实现相近的编辑流程，在同一个主题草稿下查看实际业务页面和目录组件。导出格式为 Ring UI CSS、JSON 和 React 示例。未使用参考站的品牌、字体文件或商业组件源代码。

## Ring UI 工作台、主题编辑和滚动

对照用户提供的两张深色文档截图，复现主题浮层由操作行撑出的横向溢出。从 [affectUI Segmented Control](https://www.affectui.com/components/segmented-control) 借鉴选中指示块的移动方式，位置由 Base UI 测量，动画由 Ring UI tokens 驱动。侧栏、主页面、编辑面板和数据表使用组件库覆盖式滚动条。

对照 [tweakcn 编辑器](https://tweakcn.com/editor/theme) 的深色参数布局和 [Graphical 官方预览](https://www.graphicalui.com/marketing/preview?mode=light&tab=theme&theme=atlas) 的浅色主题／组件切换。Ring UI 在四步编辑中用较粗的填充滑杆和数值输入，现场预览实际业务页和组件。Graphical 的公开预览提供更广的图标和组件状态定制，Ring UI 的 React 导出采用本库组件和两套主题配置。

## 本机组件评审（2026-12-05）

组件评审按同一用途切换六个组件库。对照修改前的评审页，在 1440px 深色桌面和 390px 浅色窄屏检查了图标按钮。预览占满目录以外的可用宽度，备注紧跟当前预览，窄屏可以横向滑动标签。AffectUI 使用官方组件自己的尺寸、颜色和交互，示例输入由本评审页提供。[AffectUI 图标按钮](https://www.affectui.com/components/icon-button)

当日从官方注册表重新取得 84 个对照条目与 21 个依赖，含 40 个 Pro 对照条目。购买方的源码、下载时间、SHA-256 清单和预览存放于本机用户缓存。商业预览仅由回环地址上的开发服务提供。[AffectUI 安装说明](https://www.affectui.com/docs/installation)

## 按钮组在评审页的归属与对齐

参考用户提供的两张深色评审截图（`codex-clipboard-efc9b907-06ba-4489-8899-25e7bed393cb.png`、`codex-clipboard-3ecd4ffe-5f55-4a1a-9bcd-8a34f2866fe8.png`）。在 1440px 桌面复现时，分页按钮组距预览左边缘 304px，拆分按钮距左边缘 16px，后者所在画布高 448px。两者现在共用控件预览布局。在 1440px 深色桌面和 390px 浅色窄屏的紧凑密度下，两种示例的第一个按钮都距预览左边和上边各 16px。拆分示例高 100px，常规组合的高度由分页、撤销与重做、纵向缩放三个示例撑开。

评审目录将拆分按钮归入按钮组，将图标按钮归入按钮。各项沿用自己的评审地址和备注。PrimeVue 的 Button 页面也在同一组件下展示纯图标和成组用法。[PrimeVue Button](https://primevue.dev/button/)

## 共享控件样式迁移（2026-12-06）

对照本机评审页中的 AffectUI Button 和 Checkbox，以及迁移前的 Ring UI 预览。在 1200 × 900 画布中检查深色与浅色、紧凑与舒适密度下的 Button、Checkbox、Select、DropdownMenu、Table 和 ToggleGroup，共截取 24 张迁移后的组件预览，画布均无横向溢出。Ring UI 的按钮按用途分行，复选框示例展示父子级联和半选。两种密度下的菜单保持边距与快捷键列，边线和投影由主题控制。[AffectUI Button](https://www.affectui.com/components/button) · [AffectUI Checkbox](https://www.affectui.com/components/checkbox)

## 文档浮动目录（2026-12-06）

参考用户提供的 PrimeVue ScrollTop 文档截图与官方的滚动阈值、键盘支持说明。在 Ring UI 的主题文档检查了 1440px 桌面和 390px 窄屏，覆盖深浅主题与紧凑、舒适密度。Ring UI 使用单个章节入口、选中行底色和右下角返回顶部按钮，配色和阴影来自自身主题。桌面控件跟随正文滚动区域，窄屏跟随整页。目录打开时四组截图均在视口内，目录的 axe 扫描未发现违规。[PrimeVue ScrollTop](https://primevue.dev/scrolltop/)

## 深色立体开关（2026-12-06）

对照用户最早提供的深色「允许调整高度」截图，在 Textarea 评审页检查了开关。该轮用哑光顶面和窄侧壁表达凸起，并分别检查了深浅主题的紧凑、舒适密度。深色主题使用深色开启滑块和浅色关闭滑块。

在后续「自动保存」关闭态截图（`codex-clipboard-03033ee8-10a9-4cb7-8a5c-4ee2afb6c7e4.png`）中，深色槽底和评审背景的实测对比度仅为 1.06∶1。改用不透明的中性灰槽底后，深色立体评审页在紧凑和舒适密度下均为 3.62∶1。取样位置是滑块右侧裸露的槽底中央和其正上方的背景。下沿的滑块侧壁变窄，投影收至底部接触处。

## 按钮组与拆分操作（2026-12-06）

对照用户提供的两张深色评审截图。原先的分页示例和拆分操作分别占用一个页面，预览高度和水平位置差别明显。在 1280 × 900 的 Edge 窗口中复核了深色和浅色的按钮组评审页。分页、撤销与重做、拆分保存、纵向缩放共用一块 960 × 320 的预览区，四个示例使用同一条左对齐线。侧栏只有一个按钮组入口。参考截图中的紫色主按钮在当前主题中使用中性主色。

## 立体主题与连续密度（2026-12-06）

对照用户提供的深色 Listbox 评审截图和当时的主题菜单。以 1450 × 950 的 Edge 窗口查看调整前后的同一片工作面，覆盖深色、浅色和紧凑密度。Listbox 和按钮共用浅边与短投影，选中行和弹出菜单的高亮行用同样的细内缘。输入框的浅内阴影与浮层的外投影对应不同高度。开关滑块只剩圆形顶面和接触阴影。主题菜单有标准、立体两项，密度用细轨和小圆形手柄连续调节，数值输入仍在标签右侧。

## 组件文档（2026-12-06）

查阅 PrimeVue 的 Button 分节、DatePicker 示例和浮动目录，并在 1440 × 950 的 Edge 窗口检查 Ring UI 的深色按钮组和浅色日期选择器。Ring UI 将桌面目录固定在正文右侧，窄屏通过底部按钮打开。示例使用自己的 Storybook 声明，API 源于实际 TypeScript 导出。跨库示例和 API 在同一块区域以标签切换。PrimeVue 的目录可折入底部工具条，API 与示例各自占用同一个页面视图。 [PrimeVue Button](https://primevue.dev/button/) · [PrimeVue DatePicker](https://primevue.dev/datepicker/)

## 内容对比、行内操作与工作区（2026-12-07）

在 Edge 检查了 PrimeVue 的深色对比、行内编辑、顺序列表和纵向分栏示例，以及 Nuxt UI 的深色身份信息示例。Ring UI 的对比示例使用中文导出记录和各自可操作的按钮。行内编辑将保存与取消放在字段右侧，顺序列表用本库的方形按钮和勾选标记表达操作。资料链接和宿主动作保留各自的焦点。 [PrimeVue Compare](https://primevue.dev/compare/) · [PrimeVue Inplace](https://primevue.dev/inplace/) · [PrimeVue OrderList](https://primevue.dev/orderlist/) · [PrimeReact OrderList](https://primereact.dev/docs/styled/components/orderlist) · [Nuxt UI User](https://ui.nuxt.com/docs/components/user)

对照改动前的 1440px 桌面和 420px 窄屏预览，工作区分栏填满正文，窄屏的目录与文件改为上下排列。保留对两个面板独立滚动和调整比例的支持。身份信息的深色桌面预览从 448px 降到 79px。键值编辑宽容器共用列标题，窄容器保留逐字段标签。 [PrimeVue Splitter](https://primevue.dev/splitter/) · [Nuxt UI DashboardPanel](https://ui.nuxt.com/docs/components/dashboard-panel)

## 手机首页与渐变标题（2026-12-09）

对照用户提供的深色手机截图，在 Chromium 与 WebKit 检查了 390px 深色和 430px 浅色首页。品牌、导航和工具在同一行，标题离顶栏更近。参考 AffectUI 在短语上移动颜色的做法，Ring UI 使用自身的前景色和主题强调色，仅在「到完整应用」上播放一次。启用减少动态效果时保留静态渐变。[AffectUI Gradient Text](https://www.affectui.com/motion/gradient-text)

## 设计系统文档（2026-12-09）

参考 AffectUI 浅色总览的专题入口、用户提供的手机导航截图，以及焦点专题对输入框和内部按钮的分别演示。在 1440px Chromium 和 390px WebKit 检查了 Ring UI 的深浅主题。Ring UI 复用现有文档框架和 Drawer，将表面、尺度、焦点归入三个专题，用本库组件演示连续密度、嵌套圆角和键盘操作。总览图形使用 Ring UI 自身的表面、边界和焦点变量绘制。[AffectUI 设计系统](https://www.affectui.com/design-system) · [AffectUI 焦点](https://www.affectui.com/design-system/focus)

## 按钮边界（2026-12-14）

对照 Ring UI 0.8.2 的 Button 和 Button Group 文档预览，在 1440px Chrome 下检查了紧凑密度的深浅主题。secondary 保留底色，增加比 outline 更淡的描边，ghost 保持透明。分页数字两侧各保留一条分隔线。未在 Endpoint Web 的实际工具栏中复核。

## 账号、外观与菜单（2026-12-15）

对照 Ring UI 0.8.3 的按钮文档、现有主题面板和侧栏账号操作，在 Chrome 检查了深色紧凑与浅色宽松布局。危险按钮保留低对比底色，去掉立体表面的下沿黑线。紧凑筛选的浮层可比触发器宽，窄屏长文本可以换行。账号子菜单只承载明暗与表面风格单选，连续密度和缩放保留在外观面板。未在外部应用中验证。

## 工作台组件总览（2026-12-15）

以 Ring UI 工作台的店铺运营页和组件文档为参照，在 Chrome 的 1390px 深色、390px 浅色及 320px 窄屏检查了 Dashboard 导航、分组面板和筛选栏。总览按组件用途组织，保留示例的实际控件尺寸，独占工作区的大型示例由各自的文档页承载。

### 工作台侧栏与按下态（2026-12-15）

对照用户提供的浅色蓝色主色工作台截图，在 Chrome 检查了浅色和深色的组件总览。标题与分组文字、导航图标沿同一条线排列，选中行底色仍向两侧扩展。Toggle、Toggle Group 和工具栏的按下态使用主色浅底与单层边界，导航选中行和标签页保留中性色。宽屏主题编辑器靠右，组件总览直接预览当前分组。
