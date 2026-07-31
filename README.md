# 余烬王冠

一款原创的完整章节制 16-bit 日式战棋。率领苍焰军穿过霜河，利用兵种克制、地形与同伴支援击败赤鸦统领瓦林，最后由凯尔制压北方城门。

**[打开 GitHub Pages 直接游玩](https://pangpangdaddy.github.io/ember-crown-tactics/)**

## 玩法

- 完整的战前对话、玩家阶段、敌军阶段、战斗演出与章节结算
- 移动后行动菜单：攻击、杖、交谈、物品、待机、制压
- 战斗预测包含伤害、命中、必杀、反击与速度追击
- 剑 / 斧 / 枪克制、武器耐久、双武器切换、物理与魔法防御
- 经验值与升级成长、治疗职业、伤药、地形回避与回合恢复
- 可显示敌军威胁范围，并通过交谈招募隐藏同伴瑟琳
- 击败瓦林后由凯尔制压城门即可获胜；凯尔倒下则挑战失败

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
