# -*- coding: utf-8 -*-
"""Seed Dream Space · 梦境空间 (Dream-LGJ) with Dream's own content. Run inside /www/wwwroot/lgj/backend."""
import json
from datetime import datetime, timedelta

from sqlmodel import Session, select

from app.database import engine
from app.models import (
    Album, Category, Chatter, Message, NoticeMessage, Photo, Post, SiteConfig, User,
)

NOW = datetime(2026, 12, 20, 15, 0, 0)

IMG = "/images/dream"
ACAD = "/images/academy"

CATEGORIES = [
    ("技术", "tech", "工程实践、性能优化与踩坑记录", 0),
    ("AI", "ai", "DreamAI 与大模型应用的探索", 1),
    ("项目", "project", "做过的东西与复盘", 2),
    ("记录", "life", "开发与日常的片段", 3),
]

POSTS = [
    {
        "title": "你好，这里是 Dream Space",
        "slug": "hello-dream-space",
        "description": "Dream Space（梦境空间）回到 liguijiang.com 根路径；DreamAI 同域在 /ai，还有一个随时可用的悬浮小窗。",
        "content": """# 你好，这里是 Dream Space（梦境空间）

我是 **Dream**（LiGuijiang）。这里是 Dream Space（梦境空间），也是 `liguijiang.com` 打开后的第一眼。

## 一个域名，全部都在这里

- **liguijiang.com**：你正在看的这里，恢复原来的版式、配色与动态壁纸，记录项目、文章、照片与一路走来的片段；
- **liguijiang.com/ai**：DreamAI，一个会思考、能协作的通用智能体，就在同一个域名的 `/ai`。

不用记住第二个域名，也不用另找入口：首页第一屏的 DreamAI 主视觉、导航里的 Dream AI，或者右下角的 **DreamAI 悬浮窗**，在这个网站的任意页面都能直接和它聊。

## 这里会有什么

- 做过项目的复盘：DreamAI、LGJ 统一站点、Skyline Express、3DGS 学院；
- 一些技术笔记，关于 Next.js、FastAPI、Three.js 与 AI 应用；
- 随手记下的动态，以及值得留下的画面。

> 把想法做成能跑的东西，再把它认真记录下来。
""",
        "category": "记录",
        "cover": f"{IMG}/skyline-cover.webp",
        "pinned": True,
        "date": datetime(2026, 12, 20, 10, 0),
        "views": 128,
    },
    {
        "title": "DreamAI：把一个通用智能体做进浏览器",
        "slug": "dreamai-in-the-browser",
        "description": "流式输出、深度思考、工作模式与桌面端：DreamAI 想成为那个真正能帮上忙的 AI 助手。",
        "content": """# DreamAI：把一个通用智能体做进浏览器

DreamAI 是我长期维护的开源项目。它的目标很朴素：做一个**会思考、能协作**的通用智能体，让写作、编程、推理与创意都能从一句话开始。

## 已经做到的

- **流式对话**：基于 SSE 逐字输出，首字延迟约 0.7 秒；
- **对话 / 工作双模式**：工作模式先拆计划，再逐步执行并汇总；
- **深度思考**：支持推理模型，思考过程可折叠查看；
- **模型来源**：默认免费模型，也可以填自己的 DeepSeek Key；
- **桌面版**：Windows 客户端，内置本地文件工作台。

## 技术栈

前端是一套克制的原生 Web 应用，后端是 FastAPI。API Key 只存在服务器 `.env` 里，浏览器永远拿不到；同时做了按 IP 限流、每日额度与并发控制。

> 开源地址：[github.com/Li-Guijiang/DreamAI](https://github.com/Li-Guijiang/DreamAI)

现在 DreamAI 就是 `liguijiang.com` 的首页。打开域名，就能直接和它对话。
""",
        "category": "AI",
        "cover": f"{IMG}/dreamai-og.png",
        "pinned": False,
        "date": datetime(2026, 12, 16, 20, 0),
        "views": 96,
    },
    {
        "title": "Skyline Express 移动端优化：从 19 MB 单文件到 2.86 MB",
        "slug": "skyline-express-mobile",
        "description": "把配乐与贴图拆出来、给手机降采样、重做指针锁定与轻享版，让「驶向天际线」在手机上也跑得动。",
        "content": """# Skyline Express 移动端优化手记

「驶向天际线 · Skyline Express」是一段约 4 分 16 秒的实时 3D 轻轨旅程。原版是 19 MB 的单文件 HTML，直接放到手机上几乎加载不出来。

## 我做了哪些优化

1. **拆出内嵌资源**：10.7 MB 的 base64 配乐改为独立 `music.m4a`，点击画质后才加载；4 张内嵌贴图外部化。
2. **HTML 瘦身**：从 18.16 MB / 13.06 MB gzip 降到 4.69 MB / **2.73 MB gzip**。
3. **手机端贴图降采样**：`pointer: coarse` 时自动切换 `-m.webp`，4 张图合计 421 KB（桌面版 2.04 MB）。
4. **渲染降载**：手机端渲染像素比上限 1×，阴影 1024、深度图 1024，像素预算 1.25 MP。
5. **FPS 式指针锁定**：自由探索模式下点左键锁定鼠标，移动鼠标直接转视角，再点左键或 Esc 解锁。
6. **手机轻享版**：实机画面电影式巡游，秒开流畅；想体验完整 3D 可以随时切换。

## 结果

- 桌面 HTML gzip 2.86 MB，7 天缓存 + 空闲预取；
- 手机默认进入轻享版，点右上角可切完整 3D；
- 自由探索支持 `WASD`、`Q/E` 升降与鼠标锁定。

> 原作：[Qiuzizhao/skyline-express](https://github.com/Qiuzizhao/skyline-express)（1:1 原作，保留署名）。
> 在线体验：[liguijiang.com/skyline-express](https://liguijiang.com/skyline-express)
""",
        "category": "项目",
        "cover": f"{IMG}/skyline-sea.webp",
        "pinned": False,
        "date": datetime(2026, 12, 19, 18, 0),
        "views": 87,
    },
    {
        "title": "一个域名，装下我做的所有东西：LGJ 统一站点",
        "slug": "lgj-unified-site",
        "description": "个人站在根路径，DreamAI 在同域 /ai；所有源码、部署与数据统一收进 LGJ 仓库。",
        "content": """# 一个域名，装下我做的所有东西

做个人站点最容易变成一件分散的事：博客一个地址、AI 应用一个地址、项目又一个地址。于是我把它们合并了。

## 现在的结构

```text
liguijiang.com          → Dream Space · 梦境空间（本站）
  ├─ /posts             文章
  ├─ /projects          项目
  ├─ /photowall         照片墙
  ├─ /academy           3D 学院场景
  ├─ /skyline-express   驶向天际线
  ├─ /developer         开发者档案
  ├─ /ai                DreamAI · 对话与 AI 工作台
  └─ 右下角悬浮窗        DreamAI · 随时可问
```

- **前端**：Next.js 16 + React 19 + Tailwind CSS 4 + framer-motion；
- **后端**：FastAPI + SQLModel + MySQL；
- **AI**：DreamAI 的 FastAPI 服务与网页端继续运行在主路径；
- **代码**：统一收进 [LGJ 仓库](https://github.com/Li-Guijiang/LGJ)。

## 为什么这样拆

根路径像一间自己的房间：慢下来读文章、看照片、翻项目；`/ai` 则是 DreamAI 的工作台。它们共享同一个域名、同一套视觉语言和同一份「把东西做出来」的认真。

> 别人只要访问 `liguijiang.com`，就够了。
""",
        "category": "项目",
        "cover": f"{IMG}/dreamai-desktop.png",
        "pinned": False,
        "date": datetime(2026, 12, 18, 16, 0),
        "views": 104,
    },
    {
        "title": "七百万高斯点的学院：一次 3DGS 实景重建",
        "slug": "3dgs-academy",
        "description": "用 3D Gaussian Splatting 重建信息学院三层，把整层校园做成可以在浏览器里漫游的场景。",
        "content": """# 七百万高斯点的学院

「学院」页面里那段可以漫游的实景，来自一次 3D Gaussian Splatting（3DGS）重建实验：用 704 万个高斯点还原了 K2 信息学院 3 楼的一整层。

## 流程

1. **采集**：沿走廊、门厅、展示墙分段拍摄多角度画面；
2. **重建**：训练 3DGS 场景，调整曝光与颜色，让玻璃幕墙和长廊的光带保持自然；
3. **展示**：在前端用 Three.js / WebGL 渲染，把场景嵌入个人站点。

## 一些体会

- 采集时的稳定性比数量更重要；
- 玻璃、反光地面和细碎文字是高斯的难点；
- 优化到浏览器能流畅运行，需要舍得降低点数和分辨率。

这个场景现在已经并入 `liguijiang.com/academy`。我很喜欢它的一点是：它不是一张平面截图，而是一个可以走进去看的地方。
""",
        "category": "技术",
        "cover": f"{ACAD}/cover.jpg",
        "pinned": False,
        "date": datetime(2026, 12, 14, 14, 0),
        "views": 73,
    },
    {
        "title": "2026 年终小结：把想法做成能跑的东西",
        "slug": "2026-recap",
        "description": "DreamAI、LGJ、Skyline Express、3DGS 学院与很多次上线、修缓存、调排版的夜晚。",
        "content": """# 2026 年终小结

这一年，我做得最多的一件事，是把想法从「也许可以」变成「已经上线」。

## 一些节点

- **DreamAI** 从一个想法长成了可用的网页端与桌面端，接入流式输出、工作模式与多模型；
- **Skyline Express** 从 19 MB 的原版，变成站点里加载更快、可以自由探索的版本；
- **3DGS 学院** 把一整层校园实景搬进浏览器；
- **liguijiang.com** 重新整理成统一的入口：恢复原版的 Dream Space 在根路径，DreamAI 同域在 `/ai`，悬浮窗随时可用。

## 还在路上的

- 让 DreamAI 的记忆与个人空间有更多连接；
- 继续打磨移动端的体验；
- 把做过的事情记录得更认真一点。

> 慢慢来，比较快。祝新的一岁，所有请求都返回 `200 OK`。
""",
        "category": "记录",
        "cover": f"{IMG}/skyline-park.webp",
        "pinned": False,
        "date": datetime(2026, 12, 12, 22, 0),
        "views": 64,
    },
]

CHATTERS = [
    ("Dream Space 回归：恢复原来的版式与配色、头像换成图三，DreamAI 在 /ai，右下角还多了个随时能聊的悬浮窗。", "happy", 8, datetime(2026, 12, 20, 11, 0)),
    ("LGJ 仓库整理完毕：主站、DreamAI、后端和部署脚本都收进去了。", "working", 5, datetime(2026, 12, 19, 22, 30)),
    ("Skyline Express 手机端换成轻享版之后，终于不用盯着加载圈等了。", "happy", 6, datetime(2026, 12, 19, 16, 20)),
    ("给自由探索接上了 Pointer Lock：点一下左键锁定鼠标，移动鼠标直接转视角。", "working", 7, datetime(2026, 12, 18, 23, 10)),
    ("3DGS 学院场景重新调了一版光照，高斯点云终于不那么灰了。", "thinking", 4, datetime(2026, 12, 17, 19, 40)),
    ("DreamAI 的流式输出看着字一个个出来，会有一种很踏实的治愈感。", "happy", 9, datetime(2026, 12, 16, 21, 15)),
    ("翻到一句话：把难的事情拆小，就没有那么难了。", "thinking", 3, datetime(2026, 12, 15, 23, 5)),
    ("今天把旧站完整备份好，给新站点腾出了空间。该留下的，一样都不会少。", "working", 5, datetime(2026, 12, 14, 18, 0)),
]

ALBUMS = [
    {
        "title": "Skyline Express · 实机",
        "description": "驶向天际线：跨海、车窗、公园、夜市与灯塔五站实机画面",
        "cover": f"{IMG}/skyline-cover.webp",
        "photos": [
            (f"{IMG}/skyline-cover.webp", "跨海 · 落日下的城市与轻轨", "landscape"),
            (f"{IMG}/skyline-sea.webp", "跨海 · 列车沿海湾大桥驶向城市", "landscape"),
            (f"{IMG}/skyline-park.webp", "公园 · 越过花树和玻璃花房", "landscape"),
            (f"{IMG}/skyline-market.webp", "夜市 · 暮色里的金鱼灯与招牌", "landscape"),
            (f"{IMG}/skyline-lighthouse.webp", "灯塔 · 沿着河口回到外海", "landscape"),
        ],
    },
    {
        "title": "3D 学院场景",
        "description": "K2 信息学院 3 楼 · 704 万高斯点重建的整层校园",
        "cover": f"{ACAD}/cover.jpg",
        "photos": [
            (f"{ACAD}/cover.jpg", "玻璃幕墙 · 入口大厅", "landscape"),
            (f"{ACAD}/01-hall.jpg", "长廊 · 学院文化墙", "landscape"),
            (f"{ACAD}/02-gallery.jpg", "信息学院 · 展示墙", "landscape"),
            (f"{ACAD}/03-light.jpg", "门洞 · 院外绿意", "landscape"),
            (f"{ACAD}/04-corridor.jpg", "转角 · 安全出口", "landscape"),
            (f"{ACAD}/06-hall.jpg", "光带 · 八角标识", "landscape"),
        ],
    },
    {
        "title": "DreamAI · 产品与设计",
        "description": "DreamAI 的视觉、网页与桌面端",
        "cover": f"{IMG}/dreamai-og.png",
        "photos": [
            (f"{IMG}/dreamai-og.png", "DreamAI · 你好，我是 Dream", "landscape"),
            (f"{IMG}/dreamai-desktop.png", "DreamAI 桌面版 · 本地工作台", "landscape"),
            (f"{IMG}/dreamai-icon.png", "DreamAI · 图标", "square"),
        ],
    },
]

MESSAGES = [
    ("Dream", f"{IMG}/avatar-dream.jpg", "欢迎来到 Dream Space · 梦境空间。这里记录 AI、代码和一路做过的事。", datetime(2026, 12, 20, 15, 0)),
    ("访客", "preset:3", "从 DreamAI 点进来的，界面很舒服。祝 LGJ 越来越完整。", datetime(2026, 12, 20, 14, 20)),
    ("访客", "preset:8", "Skyline Express 的轻享版在手机上很顺，3D 的指针锁定也试过了。", datetime(2026, 12, 19, 23, 40)),
    ("Dream", f"{IMG}/avatar-dream.jpg", "DreamAI 开源仓库：https://github.com/Li-Guijiang/DreamAI，欢迎来逛逛。", datetime(2026, 12, 18, 20, 0)),
]

CONFIG = {
    "site_title": "Dream Space · 梦境空间",
    "site_description": "Dream 的 Dream Space（梦境空间）—— 项目、AI 与一路走来的记录",
    "icp_number": "黔ICP备2026016307号-1",
    "icp_link": "https://beian.miit.gov.cn/",
}


def reset(session):
    # 先解除留言自引用外键，避免删除父留言时被回复引用
    for row in session.exec(select(Message)).all():
        row.parent_id = None
    session.commit()
    for model in [Photo, Album, Post, Chatter, Message, NoticeMessage, Category, SiteConfig, User]:
        for row in session.exec(select(model)).all():
            session.delete(row)
    session.commit()


def main():
    with Session(engine) as s:
        reset(s)
        # categories
        cat_map = {}
        for i, (name, slug, desc, sort) in enumerate(CATEGORIES):
            c = Category(name=name, slug=slug, description=desc, sort=sort)
            s.add(c)
            s.flush()
            cat_map[name] = c.id
        # posts
        for p in POSTS:
            content = p["content"]
            post = Post(
                title=p["title"], slug=p["slug"], description=p["description"],
                content=content, cover=p["cover"], category_id=cat_map[p["category"]],
                status="published", is_pinned=p["pinned"], views=p["views"], likes=0,
                word_count=len(content), reading_time=max(1, len(content) // 300),
                published_at=p["date"], created_at=p["date"], updated_at=p["date"],
            )
            s.add(post)
        # categories post counts
        for c in s.exec(select(Category)).all():
            c.post_count = sum(1 for p in POSTS if p["category"] == c.name)
        # chatters
        for content, mood, likes, when in CHATTERS:
            s.add(Chatter(content=content, images="[]", mood=mood, likes=likes, comments_count=0,
                          status="published", created_at=when, updated_at=when))
        # albums
        for i, a in enumerate(ALBUMS):
            album = Album(title=a["title"], description=a["description"], cover=a["cover"],
                          photo_count=len(a["photos"]), sort=i, created_at=NOW, updated_at=NOW)
            s.add(album)
            s.flush()
            for j, (url, caption, orient) in enumerate(a["photos"]):
                s.add(Photo(album_id=album.id, url=url, caption=caption, orientation=orient,
                            sort=j, created_at=NOW))
        # messages
        for i, (nick, avatar, content, when) in enumerate(MESSAGES):
            s.add(Message(nickname=nick, avatar=avatar, content=content, images="", status="approved",
                          likes=max(0, 3 - i), parent_id=None, ip="", owner_token="",
                          created_at=when))
        # notice message
        s.add(NoticeMessage(nickname="Dream", content="欢迎来到 Dream Space · 梦境空间。DreamAI 就在同域的 /ai 和右下角的悬浮窗里，这里记录项目与日常。",
                            ip="", status="approved", created_at=NOW))
        # site config (JSON-encoded values)
        for key, val in CONFIG.items():
            s.add(SiteConfig(key=key, value=json.dumps(val, ensure_ascii=False), description="", updated_at=NOW))
        # user
        s.add(User(username="LGJ", hashed_password="$2b$12$3pQWT.b5dP76F7DW1sE5P.jQ2zuhzIj9jBFMV/EXXz8NxiueaEblq",
                   nickname="Dream", avatar=f"{IMG}/avatar-dream.jpg", email="", bio="Dream · 把想法做成能跑的东西", is_admin=True,
                   created_at=NOW, updated_at=NOW))
        s.commit()

    with Session(engine) as s:
        print("categories", len(s.exec(select(Category)).all()))
        print("posts", len(s.exec(select(Post)).all()))
        print("chatters", len(s.exec(select(Chatter)).all()))
        print("albums", len(s.exec(select(Album)).all()), "photos", len(s.exec(select(Photo)).all()))
        print("messages", len(s.exec(select(Message)).all()))
        print("site_config", len(s.exec(select(SiteConfig)).all()))
        print("users", len(s.exec(select(User)).all()))


if __name__ == "__main__":
    main()
