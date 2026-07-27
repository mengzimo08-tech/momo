# 部署指南

把「我的收藏库」部署上线,总共分四步:注册 Supabase(数据库+图片存储)、本地初始化数据库、推送代码到 GitHub、在 Vercel 部署并配置环境变量。全程免费。

## 第 0 步:需要准备的账号

- [GitHub](https://github.com) 账号(存代码)
- [Supabase](https://supabase.com) 账号(免费数据库 + 图片存储)
- [Vercel](https://vercel.com) 账号(免费托管,可以直接用 GitHub 登录)

---

## 第 1 步:创建 Supabase 项目

1. 登录 [supabase.com](https://supabase.com) → **New Project**
2. 填写项目名(随便起,比如 `collection-app`),设置一个数据库密码(记下来,后面要用),区域选离你近的(比如 `West EU (London)`)
3. 等项目建好(大概 1-2 分钟)

### 1.1 拿数据库连接串

进入项目 → 左侧 **Project Settings** → **Database** → **Connection string** 部分,选择 **URI** 格式,复制 **Direct connection** 那一条,形如:

```
postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxx.supabase.co:5432/postgres
```

把 `[YOUR-PASSWORD]` 换成你刚才设置的数据库密码。这一条连接串后面会同时用作 `DATABASE_URL` 和 `DIRECT_URL`(个人用量很小,不需要额外配连接池,以后如果遇到连接数报错再告诉我调整)。

### 1.2 建图片存储 bucket

左侧 **Storage** → **New bucket**:

- 名称填 `collection-photos`
- **Public bucket** 打开(勾选) —— 这样封面图/体验记录照片才能直接在网页里显示

### 1.3 拿 Storage 用的 API key

左侧 **Project Settings** → **API**:

- **Project URL**(形如 `https://xxxxxxxxxxxx.supabase.co`)—— 这是 `SUPABASE_URL`
- **service_role** key(在 "Project API keys" 里,注意不是 anon key)—— 这是 `SUPABASE_SERVICE_ROLE_KEY`,**这个 key 权限很高,不要泄露、不要提交到 git**

---

## 第 2 步:本地初始化 Supabase 数据库

在项目目录下([collection-app](collection-app))执行(把 `<连接串>` 换成第 1.1 步拿到的那条,记得替换密码):

```bash
cd ~/collection-app

DATABASE_URL="<连接串>" DIRECT_URL="<连接串>" npx prisma migrate deploy
DATABASE_URL="<连接串>" npm run db:seed
```

第一条命令会在 Supabase 的数据库里建好所有表;第二条会写入 5 个预置大分类(攻略/家居/美妆/衣服配饰/拍照模版)和曼彻斯特的示例子分类。这两条只需要在**第一次**部署前执行一次,以后我帮你加新功能需要改数据库结构时,重新执行 `migrate deploy` 那条就行(seed 不用重复跑)。

---

## 第 3 步:推送代码到 GitHub

如果还没有远程仓库:

```bash
cd ~/collection-app
git add -A
git commit -m "Initial version of collection app"
```

然后在 GitHub 网页上新建一个空仓库(不要勾选自动生成 README),按它给的提示执行类似:

```bash
git remote add origin <你的仓库地址>
git branch -M main
git push -u origin main
```

---

## 第 4 步:在 Vercel 部署

1. 登录 [vercel.com](https://vercel.com)(可以用 GitHub 账号直接登录)→ **Add New** → **Project**
2. 选择你刚推送的 GitHub 仓库 → Import
3. Framework 会自动识别成 Next.js,不用改构建设置
4. 在 **Environment Variables** 里逐条添加:

| 变量名 | 值 |
|---|---|
| `DATABASE_URL` | 第 1.1 步的 Supabase 连接串 |
| `DIRECT_URL` | 同上,一样的值 |
| `APP_PASSWORD` | 你自己定的访问密码(不要用代码里的 `changeme123`) |
| `AUTH_SECRET` | 一串随机字符串,本地执行 `openssl rand -hex 32` 生成一个 |
| `SUPABASE_URL` | 第 1.3 步的 Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | 第 1.3 步的 service_role key |
| `SUPABASE_STORAGE_BUCKET` | `collection-photos` |

5. 点 **Deploy**,等 1-2 分钟

部署时会自动执行 `prisma migrate deploy && next build`,所以就算你跳过了第 2 步、库是空的,表结构也会自动建好;但**分类数据**(攻略/家居/美妆等 5 个预置分类)只有 `npm run db:seed` 才会写入,所以第 2 步的 seed 命令建议还是在本地跑一次。如果没跑,直接在网页的"管理"页手动新建分类也一样能用。

---

## 第 5 步:验证 + 加到 iPhone 主屏幕

1. 打开 Vercel 分配的网址(形如 `https://collection-app-xxx.vercel.app`),输入你设置的 `APP_PASSWORD` 登录
2. 试着添加一条收藏,确认能正常保存
3. 在 iPhone Safari 里打开这个网址 → 点分享按钮 → **添加到主屏幕**,以后就有一个图标可以直接点开用了

---

## 关于"分享到此网站"的限制

之前说过:iOS Safari 不支持 Web Share Target,所以从小红书 App 分享菜单里不会出现这个网站,只能"复制链接 → 打开网站 → 粘贴"。为了减少这几步的麻烦,已经做了这些优化:

- 打开"添加"页面时会自动尝试读取剪贴板里的链接并填好(需要你允许一次剪贴板权限)
- PWA 装到主屏幕后打开体验接近原生 App,启动快

## 以后想改密码/修改内容

- 改访问密码:去 Vercel 项目的 Settings → Environment Variables,把 `APP_PASSWORD` 改掉,然后 Redeploy 一次
- 以后让我帮你加功能、改数据库结构:改完 schema 后我会告诉你需要重新执行哪条 `migrate deploy` 命令(通常部署时会自动跑,不需要手动操作)
