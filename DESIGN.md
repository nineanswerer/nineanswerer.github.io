# 首页阅读节奏与作品细节
首屏保留原有轨道和主题，跑马灯之后直接到精选；轨道记录为默认收起的可展开控件，不用交互时亦能走静态链接。Field Notes 放最近三条不同项目的更新；完整目录在独立页。使用现有站点的色盘、字号和版心，工具图用深底和亮绿做流程示意，非实机不误标。桌面验证滚动导航，窄屏验证换行，减少动态与无脚本能读到记录。联系区域只配置已经批准公开的邮箱；未配置时仅 GitHub 与近况，不读取私有账号地址。

## PROJECT ATLAS / 等轴测叠层卡片
仅替换 Atlas 内部。近黑底、白字、荧光绿 #D0E860；半透明 #141414 与 8px 模糊、1px 发丝边。不把正文压平到难读，保留标题在活动卡外的平面副本。六张真 DOM 卡片；活动卡右上抽出，左右箭头移动焦点，Enter/空格选中。下方编号为无遮挡的 44px 入口，每颗记录点 44px 命中区，鼠标悬停或键盘聚焦显示较大的日期/摘要框；触屏首次轻触先预览，再轻触打开档案。暂停或减少动画时可完全静止；无需 Canvas、WebGL 或外部库。

Atlas 调整：33° 俯倾，卡片步距 13%，活动层相对前版右移 13px、上移 8px；静态非激活透明度 0.43，悬停与键盘聚焦恢复高对比。操作按钮只用文字和状态下线，点击区仍至少 44px，网格降一档。


### Mobile portfolio (up to 768 CSS px)
Keep the desktop layout and Atlas motion above 768px. On phones and portrait tablets, the header uses a native disclosure with a full-width list of numbered links; search, theme, and menu each get a 44px hit area. Atlas uses an untransformed single-column stack, the same six project links and records, a lime selected border, and 44px-high index buttons. Expanded cards get more vertical whitespace. There is no idle animation on mobile, so its pause button is not shown. The oversized headline scales continuously and may wrap; the marquee clips only its own track. Illustrative JSON, paths, and workflow nodes can wrap; long code and tables in articles scroll inside their own blocks. Reading and contact links use 44px minimum hit areas on mobile.

At 500px and under, fit the decorative footer wordmark inside 12px side padding. Use white on the About copy control with #D0E860 for hover and keyboard focus. On the Solaris card only, back the editorial badge with dark translucent ink so the text stays legible over the cover.
