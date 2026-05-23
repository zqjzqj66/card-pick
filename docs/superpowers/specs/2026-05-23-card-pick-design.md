# 拾片 — 名片管理网站设计文档

## 概述

"拾片"是一款面向个人用户的中文名片管理 PWA 网站。用户可以通过拍照或选择图片，利用 OCR 技术自动识别名片信息，结构化存储并快速检索。后期支持 PWA 安装到移动端桌面。

## 技术栈

| 层级 | 技术选型 |
|------|----------|
| 前端框架 | Next.js App Router + TypeScript |
| UI 组件 | shadcn/ui + Tailwind CSS |
| 表单 | React Hook Form + Zod |
| 认证 | Supabase Auth（邮箱 OTP） |
| 数据库 | Supabase PostgreSQL |
| 文件存储 | Supabase Storage |
| OCR | 百度 OCR 名片 API（每日 500 次免费） |
| 部署 | Vercel（前端）+ Supabase（后端） |
| PWA | next-pwa（后期添加） |

## 架构

```
┌─────────────────────────────────────────┐
│            用户端（PWA）                  │
│   Next.js App Router + shadcn/ui        │
│   响应式布局 / 移动端优先设计              │
└──────────┬──────────────────────────────┘
           │
     ┌─────▼──────────┐
     │  Vercel (前端)   │
     └──┬──────────┬───┘
        │          │
  ┌─────▼──┐  ┌───▼──────────┐
  │百度OCR  │  │  Supabase     │
  │名片API  │  │ - Auth(邮箱)  │
  │(代理调用)│  │ - PostgreSQL  │
  └────────┘  │ - Storage(图) │
              └──────────────┘
```

百度 OCR API Key 存储在 Vercel 环境变量中，通过 Next.js API Route 代理调用，避免暴露给客户端。

## 数据模型

### users（Supabase Auth 内置）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| email | text | 邮箱 |
| created_at | timestamptz | 创建时间 |

### cards（名片）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| user_id | uuid | FK → users.id |
| name | text | 姓名 |
| title | text | 职位 |
| company | text | 公司 |
| phone | text | 手机 |
| email | text | 邮箱 |
| address | text | 地址 |
| website | text | 网站 |
| wechat | text | 微信 |
| weibo | text | 微博 |
| linkedin | text | LinkedIn |
| notes | text | 备注 |
| tags | jsonb | 标签数组，如 `["客户","科技"]` |
| created_at | timestamptz | 创建时间 |
| updated_at | timestamptz | 更新时间 |

### card_photos（名片照片）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| card_id | uuid | FK → cards.id，级联删除 |
| photo_url | text | Supabase Storage URL |
| sort_order | int | 排序序号 |
| created_at | timestamptz | 创建时间 |

## 页面结构

### 路由表

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 名片列表 | 首页，展示所有名片，支持搜索和标签筛选 |
| `/card/new` | 添加名片 | 拍照/选图 → OCR → 编辑确认 → 保存 |
| `/card/[id]` | 名片详情 | 完整信息展示 + 多张照片 + 一键操作 |
| `/card/[id]/edit` | 编辑名片 | 各字段编辑 + 照片管理 + 标签编辑 |
| `/auth/login` | 登录 | 邮箱 OTP 登录 |
| `/auth/register` | 注册 | 邮箱注册 |

### 移动端底部导航

| Tab | 图标 | 功能 |
|-----|------|------|
| 名片列表 | 列表图标 | 查看所有名片 |
| 添加 | + 图标 | 拍照添加名片 |
| 我的 | 用户图标 | 个人设置 |

## 功能清单

### P0（MVP 必须）

- 邮箱注册/登录（Supabase Auth OTP）
- 拍照/选择图片添加名片
- 调用百度 OCR 名片 API 自动识别
- OCR 结果各字段可手动编辑修正
- 名片列表展示（卡片式布局）
- 名片详情查看（完整信息 + 多张照片轮播）
- 名片编辑/删除
- 多张名片照片管理（拍摄/上传/排序/删除）

### P1（重要但可延后）

- 标签/分组管理（给名片打标签，按标签筛选）
- 全文搜索（按姓名/公司/手机号搜索）
- 一键操作（拨打电话/发邮件/复制微信号）

### P2（后期迭代）

- PWA 支持（离线缓存、安装到桌面）
- 响应式布局优化（桌面端多列布局）
- 名片导出（vCard 格式）

### 不在范围内

- 数字名片创建/分享
- 团队协作/企业功能
- CRM 集成
- 批量导入导出
- NFC 名片交换

## 项目目录结构

```
card-pick/
├── app/
│   ├── layout.tsx              # 根布局
│   ├── page.tsx                # 首页（名片列表）
│   ├── card/
│   │   ├── new/page.tsx        # 添加名片
│   │   └── [id]/
│   │       ├── page.tsx        # 名片详情
│   │       └── edit/page.tsx   # 编辑名片
│   ├── auth/
│   │   ├── login/page.tsx      # 登录
│   │   └── register/page.tsx   # 注册
│   └── api/
│       └── ocr/route.ts        # OCR 代理接口
├── components/                 # 共享组件
│   ├── ui/                     # shadcn/ui 组件
│   ├── card-card.tsx           # 名片卡片组件
│   ├── card-form.tsx           # 名片表单组件
│   ├── photo-upload.tsx        # 照片上传组件
│   ├── search-bar.tsx          # 搜索栏组件
│   └── bottom-nav.tsx          # 底部导航组件
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Supabase 浏览器客户端
│   │   └── server.ts           # Supabase 服务端客户端
│   ├── ocr.ts                  # 百度 OCR 工具函数
│   └── types.ts                # TypeScript 类型定义
├── public/                     # 静态资源
└── ...                         # 配置文件
```

## 安全设计

- 百度 OCR API Key 存储在 Vercel 环境变量，通过 API Route 代理调用
- Supabase RLS 策略：cards 和 card_photos 表按 user_id 隔离，用户只能访问自己的数据
- 图片上传：Supabase Storage 策略限制仅认证用户可上传，文件类型和大小校验
- 输入校验：Zod schema 在前端和 API Route 两端校验

## 外部依赖

| 依赖 | 用途 | 费用 |
|------|------|------|
| Supabase Free Plan | 数据库 + 认证 + 存储 | 免费额度内 $0 |
| 百度 OCR 名片 API | 名片识别 | 每日 500 次免费 |
| Vercel Hobby Plan | 前端部署 | 免费 |
| PaddleOCR（备用） | 如后期百度额度不足可切换自托管 | 开源免费 |
