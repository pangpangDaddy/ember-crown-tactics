# 余烬王冠

一款原创的单关卡回合制战棋小游戏。率领五名苍焰军角色穿过霜河裂谷，利用兵种克制和地形加成，击败赤鸦统领瓦林。

**[打开 GitHub Pages 直接游玩](https://pangpangdaddy.github.io/ember-crown-tactics/)**

## 玩法

- 点击我方角色，蓝色格子表示可移动范围
- 点击蓝色格子移动，点击红色标记的敌人发起攻击
- 剑克斧、斧克枪、枪克剑；有利武器额外造成 2 点伤害
- 密林提供 1 点防御，要塞提供 2 点防御并在回合开始恢复生命
- 击败瓦林即可获胜；凯尔倒下则挑战失败

支持鼠标、触屏和键盘操作。按 `Esc` 取消选择，按 `R` 重新开始。

## 本地运行

需要 Node.js 22.13 或更新版本。

```bash
npm install
npm run dev
```

构建与测试：

```bash
npm test
```

生成 GitHub Pages 静态版本：

```bash
npm run build:pages
```

## 技术栈

React 19、TypeScript、vinext、Cloudflare Workers。
