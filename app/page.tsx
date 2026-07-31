"use client";

import { useEffect, useMemo, useState } from "react";

export const dynamic = "force-static";

type Side = "allies" | "enemies" | "neutral";
type WeaponType = "sword" | "lance" | "axe" | "bow" | "magic" | "staff";
type Terrain =
  | "plain"
  | "forest"
  | "fort"
  | "water"
  | "bridge"
  | "mountain"
  | "road"
  | "village"
  | "gate";
type Movement = "foot" | "mounted" | "flying";
type GamePhase =
  | "select"
  | "action"
  | "target"
  | "forecast"
  | "combat"
  | "enemy"
  | "victory"
  | "defeat";
type TargetMode = "attack" | "heal" | null;

type Weapon = {
  id: string;
  name: string;
  type: WeaponType;
  might: number;
  hit: number;
  crit: number;
  minRange: number;
  maxRange: number;
  uses: number;
  maxUses: number;
};

type Unit = {
  id: string;
  name: string;
  title: string;
  className: string;
  side: Side;
  movement: Movement;
  icon: string;
  palette: string;
  hp: number;
  maxHp: number;
  str: number;
  skl: number;
  spd: number;
  lck: number;
  def: number;
  res: number;
  move: number;
  level: number;
  exp: number;
  x: number;
  y: number;
  acted: boolean;
  equipped: number;
  weapons: Weapon[];
  vulnerary: number;
  skill: string;
  lord?: boolean;
  boss?: boolean;
  recruitable?: boolean;
};

type Forecast = {
  damage: number;
  hit: number;
  crit: number;
  strikes: number;
  counterDamage: number | null;
  counterHit: number | null;
  counterStrikes: number;
  advantage: number;
};

type CombatView = {
  attackerBefore: Unit;
  defenderBefore: Unit;
  attackerAfter: Unit;
  defenderAfter: Unit;
  nextUnits: Unit[];
  events: string[];
  levelUps: string[];
};

const COLS = 12;
const ROWS = 9;

const MAP: Terrain[][] = [
  ["mountain", "mountain", "forest", "plain", "fort", "plain", "forest", "road", "road", "fort", "mountain", "mountain"],
  ["forest", "plain", "plain", "water", "water", "road", "plain", "forest", "road", "plain", "gate", "mountain"],
  ["plain", "plain", "forest", "water", "bridge", "road", "fort", "plain", "road", "forest", "plain", "mountain"],
  ["plain", "forest", "plain", "bridge", "bridge", "road", "forest", "plain", "road", "plain", "plain", "mountain"],
  ["village", "road", "road", "water", "plain", "forest", "plain", "road", "road", "village", "forest", "mountain"],
  ["plain", "forest", "road", "water", "plain", "plain", "plain", "forest", "plain", "road", "plain", "mountain"],
  ["plain", "plain", "fort", "road", "road", "forest", "plain", "plain", "plain", "road", "forest", "mountain"],
  ["forest", "plain", "road", "plain", "forest", "plain", "plain", "forest", "plain", "road", "plain", "mountain"],
  ["plain", "road", "road", "fort", "plain", "forest", "plain", "plain", "plain", "road", "mountain", "mountain"],
];

const TERRAIN: Record<
  Terrain,
  { name: string; def: number; avoid: number; heal: number; cost: number; passable: boolean; mark: string }
> = {
  plain: { name: "平原", def: 0, avoid: 0, heal: 0, cost: 1, passable: true, mark: "·" },
  forest: { name: "密林", def: 1, avoid: 20, heal: 0, cost: 2, passable: true, mark: "♣" },
  fort: { name: "要塞", def: 2, avoid: 20, heal: 3, cost: 2, passable: true, mark: "▦" },
  water: { name: "河流", def: 0, avoid: 10, heal: 0, cost: 99, passable: false, mark: "≈" },
  bridge: { name: "石桥", def: 0, avoid: 0, heal: 0, cost: 1, passable: true, mark: "═" },
  mountain: { name: "山岭", def: 2, avoid: 30, heal: 0, cost: 99, passable: false, mark: "▲" },
  road: { name: "古道", def: 0, avoid: 0, heal: 0, cost: 1, passable: true, mark: "┄" },
  village: { name: "村庄", def: 1, avoid: 10, heal: 2, cost: 1, passable: true, mark: "⌂" },
  gate: { name: "北方城门", def: 3, avoid: 20, heal: 4, cost: 1, passable: true, mark: "♜" },
};

const WEAPON_LABELS: Record<WeaponType, string> = {
  sword: "剑",
  lance: "枪",
  axe: "斧",
  bow: "弓",
  magic: "理",
  staff: "杖",
};

const weapon = (
  id: string,
  name: string,
  type: WeaponType,
  might: number,
  hit: number,
  crit: number,
  uses: number,
  minRange = 1,
  maxRange = 1,
): Weapon => ({ id, name, type, might, hit, crit, uses, maxUses: uses, minRange, maxRange });

const INITIAL_UNITS: Unit[] = [
  {
    id: "cael", name: "凯尔", title: "最后的王嗣", className: "苍焰领主", side: "allies", movement: "foot",
    icon: "剑", palette: "azure", hp: 24, maxHp: 24, str: 8, skl: 9, spd: 10, lck: 7, def: 6, res: 3,
    move: 5, level: 5, exp: 42, x: 2, y: 7, acted: false, equipped: 0,
    weapons: [weapon("dawn", "曙光剑", "sword", 7, 90, 8, 35), weapon("iron-sword", "铁剑", "sword", 5, 95, 0, 40)],
    vulnerary: 3, skill: "王者之心：相邻同伴命中 +5", lord: true,
  },
  {
    id: "mira", name: "米拉", title: "白银誓约", className: "圣骑士", side: "allies", movement: "mounted",
    icon: "枪", palette: "silver", hp: 27, maxHp: 27, str: 9, skl: 8, spd: 8, lck: 5, def: 8, res: 4,
    move: 7, level: 6, exp: 18, x: 1, y: 8, acted: false, equipped: 0,
    weapons: [weapon("steel-lance", "钢枪", "lance", 9, 75, 0, 30), weapon("javelin", "投枪", "lance", 6, 70, 0, 20, 1, 2)],
    vulnerary: 2, skill: "守望：生命低于一半时防御 +2",
  },
  {
    id: "borin", name: "博林", title: "北境铁壁", className: "战士", side: "allies", movement: "foot",
    icon: "斧", palette: "umber", hp: 31, maxHp: 31, str: 12, skl: 6, spd: 7, lck: 3, def: 5, res: 1,
    move: 5, level: 5, exp: 64, x: 3, y: 8, acted: false, equipped: 0,
    weapons: [weapon("iron-axe", "铁斧", "axe", 8, 80, 0, 40), weapon("hand-axe", "手斧", "axe", 6, 65, 0, 20, 1, 2)],
    vulnerary: 2, skill: "破阵：攻击满血敌人时伤害 +2",
  },
  {
    id: "lyra", name: "莱拉", title: "风隼之眼", className: "游侠", side: "allies", movement: "foot",
    icon: "弓", palette: "teal", hp: 22, maxHp: 22, str: 8, skl: 12, spd: 11, lck: 6, def: 4, res: 3,
    move: 5, level: 5, exp: 31, x: 2, y: 8, acted: false, equipped: 0,
    weapons: [weapon("longbow", "风切长弓", "bow", 7, 90, 5, 35, 2, 2), weapon("shortbow", "短弓", "bow", 5, 95, 10, 25, 2, 2)],
    vulnerary: 2, skill: "鹰眼：攻击距离 2 格的敌人时暴击 +10",
  },
  {
    id: "noa", name: "诺娅", title: "星火学者", className: "术师", side: "allies", movement: "foot",
    icon: "理", palette: "violet", hp: 20, maxHp: 20, str: 10, skl: 9, spd: 9, lck: 5, def: 3, res: 8,
    move: 5, level: 4, exp: 76, x: 1, y: 7, acted: false, equipped: 0,
    weapons: [weapon("ember", "星火术", "magic", 6, 90, 3, 35, 1, 2), weapon("thunder", "雷鸣术", "magic", 8, 75, 8, 25, 1, 2)],
    vulnerary: 1, skill: "星轨：相邻没有同伴时命中 +10",
  },
  {
    id: "elen", name: "艾莲", title: "黎明祷歌", className: "神官", side: "allies", movement: "foot",
    icon: "杖", palette: "rose", hp: 19, maxHp: 19, str: 7, skl: 8, spd: 8, lck: 10, def: 2, res: 10,
    move: 5, level: 3, exp: 58, x: 0, y: 8, acted: false, equipped: 0,
    weapons: [weapon("heal", "治愈之杖", "staff", 10, 100, 0, 25)],
    vulnerary: 2, skill: "祷言：治疗量 +3",
  },
  {
    id: "sera", name: "瑟琳", title: "迷途的天马", className: "天马骑士", side: "neutral", movement: "flying",
    icon: "翼", palette: "jade", hp: 23, maxHp: 23, str: 8, skl: 10, spd: 12, lck: 8, def: 5, res: 7,
    move: 7, level: 5, exp: 20, x: 9, y: 4, acted: false, equipped: 0,
    weapons: [weapon("wing-lance", "翼枪", "lance", 7, 85, 5, 30)],
    vulnerary: 1, skill: "天翔：无视地形移动", recruitable: true,
  },
  {
    id: "enemy-sword", name: "赤鸦剑士", title: "前锋", className: "佣兵", side: "enemies", movement: "foot",
    icon: "剑", palette: "crimson", hp: 20, maxHp: 20, str: 8, skl: 8, spd: 9, lck: 2, def: 5, res: 1,
    move: 5, level: 4, exp: 0, x: 2, y: 4, acted: false, equipped: 0,
    weapons: [weapon("enemy-sword", "铁剑", "sword", 5, 85, 0, 30)], vulnerary: 0, skill: "无",
  },
  {
    id: "enemy-lance", name: "赤鸦枪兵", title: "桥头守卫", className: "士兵", side: "enemies", movement: "foot",
    icon: "枪", palette: "crimson", hp: 22, maxHp: 22, str: 9, skl: 7, spd: 6, lck: 1, def: 7, res: 1,
    move: 5, level: 4, exp: 0, x: 5, y: 5, acted: false, equipped: 0,
    weapons: [weapon("enemy-lance", "铁枪", "lance", 7, 80, 0, 30)], vulnerary: 0, skill: "无",
  },
  {
    id: "enemy-axe", name: "赤鸦战士", title: "破坏者", className: "战士", side: "enemies", movement: "foot",
    icon: "斧", palette: "crimson", hp: 27, maxHp: 27, str: 11, skl: 5, spd: 6, lck: 1, def: 4, res: 0,
    move: 5, level: 4, exp: 0, x: 6, y: 3, acted: false, equipped: 0,
    weapons: [weapon("enemy-axe", "钢斧", "axe", 10, 65, 0, 25)], vulnerary: 0, skill: "无",
  },
  {
    id: "enemy-bow", name: "赤鸦弩手", title: "高地猎手", className: "弓手", side: "enemies", movement: "foot",
    icon: "弓", palette: "crimson", hp: 19, maxHp: 19, str: 8, skl: 10, spd: 7, lck: 2, def: 3, res: 2,
    move: 5, level: 4, exp: 0, x: 8, y: 5, acted: false, equipped: 0,
    weapons: [weapon("enemy-bow", "铁弓", "bow", 6, 85, 0, 30, 2, 2)], vulnerary: 0, skill: "无",
  },
  {
    id: "enemy-mage", name: "赤鸦术师", title: "灰烬使徒", className: "术师", side: "enemies", movement: "foot",
    icon: "理", palette: "crimson", hp: 18, maxHp: 18, str: 9, skl: 8, spd: 8, lck: 3, def: 2, res: 6,
    move: 5, level: 5, exp: 0, x: 6, y: 1, acted: false, equipped: 0,
    weapons: [weapon("enemy-magic", "暗火术", "magic", 7, 80, 2, 25, 1, 2)], vulnerary: 0, skill: "无",
  },
  {
    id: "enemy-armor", name: "赤鸦重甲", title: "城门之盾", className: "重甲兵", side: "enemies", movement: "foot",
    icon: "盾", palette: "crimson", hp: 30, maxHp: 30, str: 10, skl: 6, spd: 3, lck: 0, def: 12, res: 2,
    move: 4, level: 6, exp: 0, x: 9, y: 2, acted: false, equipped: 0,
    weapons: [weapon("armor-lance", "钢枪", "lance", 9, 70, 0, 25)], vulnerary: 0, skill: "重甲",
  },
  {
    id: "enemy-thief", name: "赤鸦盗贼", title: "掠夺者", className: "盗贼", side: "enemies", movement: "foot",
    icon: "刃", palette: "crimson", hp: 18, maxHp: 18, str: 7, skl: 10, spd: 12, lck: 5, def: 3, res: 2,
    move: 6, level: 5, exp: 0, x: 9, y: 6, acted: false, equipped: 0,
    weapons: [weapon("thief-blade", "短剑", "sword", 4, 95, 12, 25)], vulnerary: 0, skill: "疾行",
  },
  {
    id: "varyn", name: "瓦林", title: "赤鸦统领", className: "黑骑将", side: "enemies", movement: "mounted",
    icon: "将", palette: "obsidian", hp: 38, maxHp: 38, str: 14, skl: 10, spd: 8, lck: 5, def: 11, res: 6,
    move: 5, level: 10, exp: 0, x: 10, y: 1, acted: false, equipped: 0,
    weapons: [weapon("raven-axe", "赤鸦战斧", "axe", 12, 80, 8, 40, 1, 2)], vulnerary: 0,
    skill: "统领：城门上防御与回避提升", boss: true,
  },
];

const BRIEFING = [
  { speaker: "凯尔", title: "苍焰领主", text: "霜河对岸就是北方城门。父王留下的旗帜，还在那座塔上。" },
  { speaker: "米拉", title: "圣骑士", text: "赤鸦军已经列阵。殿下，请让每个人都活着看见黎明。" },
  { speaker: "瓦林", title: "赤鸦统领", text: "余烬也敢妄称火焰？来吧，让我亲手终结旧王朝的最后一页。" },
];

const keyOf = (x: number, y: number) => `${x},${y}`;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const distance = (a: Pick<Unit, "x" | "y">, b: Pick<Unit, "x" | "y">) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function cloneUnits(units: Unit[]) {
  return units.map((unit) => ({ ...unit, weapons: unit.weapons.map((item) => ({ ...item })) }));
}

function equippedWeapon(unit: Unit) {
  if (unit.weapons[unit.equipped]?.uses > 0) return unit.weapons[unit.equipped];
  return unit.weapons.find((item) => item.uses > 0) ?? null;
}

function terrainCost(unit: Unit, x: number, y: number) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return 99;
  if (unit.movement === "flying") return 1;
  const terrain = TERRAIN[MAP[y][x]];
  if (!terrain.passable) return 99;
  if (unit.movement === "mounted" && MAP[y][x] === "forest") return 3;
  return terrain.cost;
}

function reachableTiles(unit: Unit, units: Unit[]) {
  const reached = new Map<string, number>([[keyOf(unit.x, unit.y), 0]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  const occupied = new Set(
    units.filter((other) => other.hp > 0 && other.id !== unit.id).map((other) => keyOf(other.x, other.y)),
  );

  while (queue.length) {
    const current = queue.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = current.x + dx;
      const y = current.y + dy;
      const cost = current.cost + terrainCost(unit, x, y);
      const key = keyOf(x, y);
      if (
        cost > unit.move ||
        occupied.has(key) ||
        (reached.has(key) && reached.get(key)! <= cost)
      ) continue;
      reached.set(key, cost);
      queue.push({ x, y, cost });
    }
  }
  return reached;
}

function weaponAdvantage(attacker: WeaponType, defender: WeaponType) {
  if (
    (attacker === "sword" && defender === "axe") ||
    (attacker === "axe" && defender === "lance") ||
    (attacker === "lance" && defender === "sword")
  ) return 1;
  if (
    (defender === "sword" && attacker === "axe") ||
    (defender === "axe" && attacker === "lance") ||
    (defender === "lance" && attacker === "sword")
  ) return -1;
  return 0;
}

function supportCount(unit: Unit, units: Unit[]) {
  return units.filter(
    (other) => other.id !== unit.id && other.side === unit.side && other.hp > 0 && distance(unit, other) === 1,
  ).length;
}

function strikeStats(attacker: Unit, defender: Unit, units: Unit[]) {
  const item = equippedWeapon(attacker);
  if (!item || item.type === "staff") return { damage: 0, hit: 0, crit: 0, advantage: 0 };
  const defenderWeapon = equippedWeapon(defender);
  const advantage = defenderWeapon ? weaponAdvantage(item.type, defenderWeapon.type) : 0;
  const tile = TERRAIN[MAP[defender.y][defender.x]];
  const magical = item.type === "magic";
  const guard = magical ? defender.res : defender.def + tile.def;
  let damage = Math.max(0, attacker.str + item.might + advantage - guard);
  if (attacker.id === "borin" && defender.hp === defender.maxHp) damage += 2;
  if (attacker.id === "mira" && attacker.hp * 2 < attacker.maxHp) damage += 0;
  let hit = item.hit + attacker.skl * 2 + attacker.lck + advantage * 15 - (defender.spd * 2 + defender.lck + tile.avoid);
  hit += supportCount(attacker, units) * 5;
  if (attacker.id === "noa" && supportCount(attacker, units) === 0) hit += 10;
  let crit = item.crit + Math.floor(attacker.skl / 2) - defender.lck;
  if (attacker.id === "lyra" && distance(attacker, defender) === 2) crit += 10;
  return {
    damage: Math.max(1, damage),
    hit: clamp(hit, 0, 100),
    crit: clamp(crit, 0, 100),
    advantage,
  };
}

function inRange(attacker: Unit, defender: Unit) {
  const item = equippedWeapon(attacker);
  if (!item || item.type === "staff") return false;
  const range = distance(attacker, defender);
  return range >= item.minRange && range <= item.maxRange;
}

function forecastCombat(attacker: Unit, defender: Unit, units: Unit[]): Forecast {
  const attack = strikeStats(attacker, defender, units);
  const canCounter = defender.hp > 0 && inRange(defender, attacker);
  const counter = canCounter ? strikeStats(defender, attacker, units) : null;
  const attackerDoubles = attacker.spd - defender.spd >= 4;
  const defenderDoubles = defender.spd - attacker.spd >= 4 && canCounter;
  return {
    damage: attack.damage,
    hit: attack.hit,
    crit: attack.crit,
    strikes: attackerDoubles ? 2 : 1,
    counterDamage: counter?.damage ?? null,
    counterHit: counter?.hit ?? null,
    counterStrikes: defenderDoubles ? 2 : canCounter ? 1 : 0,
    advantage: attack.advantage,
  };
}

function addExperience(unit: Unit, amount: number) {
  const next = { ...unit };
  const levelUps: string[] = [];
  next.exp += amount;
  while (next.exp >= 100) {
    next.exp -= 100;
    next.level += 1;
    next.maxHp += 1;
    next.hp += 1;
    next.str += 1;
    next.skl += 1;
    if (next.level % 2 === 0) next.spd += 1;
    if (next.level % 3 === 0) next.def += 1;
    if (next.level % 4 === 0) next.res += 1;
    levelUps.push(`${next.name} 升至 Lv.${next.level}`);
  }
  return { unit: next, levelUps };
}

function resolveCombat(currentUnits: Unit[], attackerId: string, defenderId: string) {
  const next = cloneUnits(currentUnits);
  const attackerBefore = { ...next.find((unit) => unit.id === attackerId)!, weapons: [] } as Unit;
  const defenderBefore = { ...next.find((unit) => unit.id === defenderId)!, weapons: [] } as Unit;
  const events: string[] = [];
  const damageDone = new Map<string, number>();
  const kills = new Set<string>();

  const strike = (sourceId: string, targetId: string) => {
    const source = next.find((unit) => unit.id === sourceId)!;
    const target = next.find((unit) => unit.id === targetId)!;
    const item = equippedWeapon(source);
    if (!item || item.type === "staff" || source.hp <= 0 || target.hp <= 0 || !inRange(source, target)) return;
    const stats = strikeStats(source, target, next);
    item.uses = Math.max(0, item.uses - 1);
    if (Math.random() * 100 >= stats.hit) {
      events.push(`${source.name} 的攻击落空`);
      return;
    }
    const critical = Math.random() * 100 < stats.crit;
    const damage = stats.damage * (critical ? 3 : 1);
    const beforeHp = target.hp;
    target.hp = Math.max(0, target.hp - damage);
    damageDone.set(source.id, (damageDone.get(source.id) ?? 0) + Math.min(beforeHp, damage));
    events.push(`${source.name}${critical ? " 发动必杀" : " 命中"}，造成 ${damage} 点伤害`);
    if (target.hp === 0) kills.add(source.id);
  };

  const initialAttacker = next.find((unit) => unit.id === attackerId)!;
  const initialDefender = next.find((unit) => unit.id === defenderId)!;
  const attackerDoubles = initialAttacker.spd - initialDefender.spd >= 4;
  const defenderDoubles = initialDefender.spd - initialAttacker.spd >= 4;

  strike(attackerId, defenderId);
  strike(defenderId, attackerId);
  if (attackerDoubles) strike(attackerId, defenderId);
  else if (defenderDoubles) strike(defenderId, attackerId);

  const levelUps: string[] = [];
  for (const unit of next) {
    if (unit.side !== "allies" || unit.hp <= 0) continue;
    const dealt = damageDone.get(unit.id) ?? 0;
    if (!dealt && !kills.has(unit.id)) continue;
    const gain = 8 + dealt + (kills.has(unit.id) ? 30 : 0);
    const leveled = addExperience(unit, gain);
    Object.assign(unit, leveled.unit);
    levelUps.push(...leveled.levelUps);
    events.push(`${unit.name} 获得 ${gain} EXP`);
  }

  return {
    nextUnits: next,
    events,
    levelUps,
    attackerBefore,
    defenderBefore,
    attackerAfter: { ...next.find((unit) => unit.id === attackerId)! },
    defenderAfter: { ...next.find((unit) => unit.id === defenderId)! },
  };
}

function simulateEnemyTurn(currentUnits: Unit[]) {
  let next = cloneUnits(currentUnits);
  const events: string[] = [];
  const enemies = next.filter((unit) => unit.side === "enemies" && unit.hp > 0);

  for (const snapshot of enemies) {
    const enemy = next.find((unit) => unit.id === snapshot.id)!;
    const allies = next.filter((unit) => unit.side === "allies" && unit.hp > 0);
    if (!allies.length) break;
    const target = [...allies].sort(
      (a, b) => distance(enemy, a) - distance(enemy, b) || a.hp - b.hp,
    )[0];

    if (!inRange(enemy, target)) {
      const options = [...reachableTiles(enemy, next).keys()]
        .map((key) => {
          const [x, y] = key.split(",").map(Number);
          return { x, y };
        })
        .sort((a, b) => {
          const item = equippedWeapon(enemy)!;
          const aDistance = distance(a, target);
          const bDistance = distance(b, target);
          const aRangeGap = aDistance < item.minRange ? item.minRange - aDistance : Math.max(0, aDistance - item.maxRange);
          const bRangeGap = bDistance < item.minRange ? item.minRange - bDistance : Math.max(0, bDistance - item.maxRange);
          return aRangeGap - bRangeGap || aDistance - bDistance;
        });
      enemy.x = options[0].x;
      enemy.y = options[0].y;
    }

    const targets = next
      .filter((unit) => unit.side === "allies" && unit.hp > 0 && inRange(enemy, unit))
      .sort((a, b) => a.hp - b.hp);
    if (targets.length) {
      const result = resolveCombat(next, enemy.id, targets[0].id);
      next = result.nextUnits;
      events.push(...result.events.slice(0, 2));
    } else {
      events.push(`${enemy.name} 向城门前线推进`);
    }
  }
  return { units: next, events };
}

function UnitSprite({ unit, large = false }: { unit: Unit; large?: boolean }) {
  return (
    <span className={`pixel-sprite side-${unit.side} palette-${unit.palette} ${large ? "is-large" : ""}`} aria-hidden="true">
      <i className="sprite-shadow" />
      <i className="sprite-cape" />
      <i className="sprite-body" />
      <i className="sprite-face" />
      <i className="sprite-hair" />
      <b>{unit.icon}</b>
    </span>
  );
}

function Portrait({ unit }: { unit: Unit }) {
  return (
    <span className={`pixel-portrait palette-${unit.palette}`} aria-hidden="true">
      <i className="portrait-back" />
      <i className="portrait-neck" />
      <i className="portrait-face" />
      <i className="portrait-hair" />
      <i className="portrait-eye left" />
      <i className="portrait-eye right" />
      <b>{unit.name.slice(0, 1)}</b>
    </span>
  );
}

export default function Home() {
  const [units, setUnits] = useState<Unit[]>(() => cloneUnits(INITIAL_UNITS));
  const [screen, setScreen] = useState<"briefing" | "battle">("briefing");
  const [briefingStep, setBriefingStep] = useState(0);
  const [phase, setPhase] = useState<GamePhase>("select");
  const [round, setRound] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string>("cael");
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const [targetMode, setTargetMode] = useState<TargetMode>(null);
  const [pendingTargetId, setPendingTargetId] = useState<string | null>(null);
  const [combatView, setCombatView] = useState<CombatView | null>(null);
  const [showDanger, setShowDanger] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [chapterMessage, setChapterMessage] = useState<string | null>(null);
  const [log, setLog] = useState([
    "胜利条件：击败瓦林，并由凯尔制压北方城门。",
    "绿色单位可通过特定角色交谈加入。",
  ]);

  const selected = units.find((unit) => unit.id === selectedId && unit.hp > 0) ?? null;
  const inspected = units.find((unit) => unit.id === inspectedId) ?? selected ?? units[0];
  const bossAlive = units.some((unit) => unit.id === "varyn" && unit.hp > 0);
  const livingAllies = units.filter((unit) => unit.side === "allies" && unit.hp > 0);
  const livingEnemies = units.filter((unit) => unit.side === "enemies" && unit.hp > 0);

  const moveTiles = useMemo(
    () => (selected && phase === "select" ? reachableTiles(selected, units) : new Map<string, number>()),
    [selected, units, phase],
  );

  const attackTargets = useMemo(() => {
    if (!selected) return new Set<string>();
    return new Set(
      units
        .filter((unit) => unit.side === "enemies" && unit.hp > 0 && inRange(selected, unit))
        .map((unit) => unit.id),
    );
  }, [selected, units]);

  const healTargets = useMemo(() => {
    if (!selected) return new Set<string>();
    const item = equippedWeapon(selected);
    if (!item || item.type !== "staff") return new Set<string>();
    return new Set(
      units
        .filter(
          (unit) =>
            unit.side === "allies" &&
            unit.hp > 0 &&
            unit.hp < unit.maxHp &&
            distance(selected, unit) >= item.minRange &&
            distance(selected, unit) <= item.maxRange,
        )
        .map((unit) => unit.id),
    );
  }, [selected, units]);

  const talkTarget = useMemo(
    () =>
      selected && ["cael", "mira"].includes(selected.id)
        ? units.find((unit) => unit.recruitable && unit.side === "neutral" && unit.hp > 0 && distance(selected, unit) === 1) ?? null
        : null,
    [selected, units],
  );

  const dangerTiles = useMemo(() => {
    if (!showDanger) return new Set<string>();
    const danger = new Set<string>();
    for (const enemy of units.filter((unit) => unit.side === "enemies" && unit.hp > 0)) {
      const item = equippedWeapon(enemy);
      if (!item) continue;
      for (const key of reachableTiles(enemy, units).keys()) {
        const [x, y] = key.split(",").map(Number);
        for (let tx = 0; tx < COLS; tx += 1) {
          for (let ty = 0; ty < ROWS; ty += 1) {
            const range = Math.abs(x - tx) + Math.abs(y - ty);
            if (range >= item.minRange && range <= item.maxRange) danger.add(keyOf(tx, ty));
          }
        }
      }
    }
    return danger;
  }, [showDanger, units]);

  const pendingForecast = useMemo(() => {
    if (!selected || !pendingTargetId) return null;
    const target = units.find((unit) => unit.id === pendingTargetId);
    return target ? forecastCombat(selected, target, units) : null;
  }, [selected, pendingTargetId, units]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (screen === "briefing" && event.key === "Enter") {
        advanceBriefing();
        return;
      }
      if (event.key === "Escape") cancelCurrentAction();
      if (event.key.toLowerCase() === "r") resetGame();
      if (event.key.toLowerCase() === "e" && screen === "battle" && phase === "select") endTurn();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (phase !== "combat" || !combatView) return;
    const timer = window.setTimeout(() => {
      const lord = combatView.nextUnits.find((unit) => unit.id === "cael");
      if (!lord?.hp) {
        setPhase("defeat");
        setCombatView(null);
        setSelectedId(null);
        return;
      }
      const marked = combatView.nextUnits.map((unit) =>
        unit.id === selectedId ? { ...unit, acted: true } : unit,
      );
      setUnits(marked);
      setCombatView(null);
      setPendingTargetId(null);
      setTargetMode(null);
      setSelectedId(null);
      setOrigin(null);
      const canAct = marked.some((unit) => unit.side === "allies" && unit.hp > 0 && !unit.acted);
      setPhase(canAct ? "select" : "enemy");
    }, 1550);
    return () => window.clearTimeout(timer);
  }, [phase, combatView, selectedId]);

  useEffect(() => {
    if (phase !== "enemy") return;
    const timer = window.setTimeout(() => {
      const enemyReady = cloneUnits(units).map((unit) => {
        const recovery = unit.side === "enemies" && unit.hp > 0 ? TERRAIN[MAP[unit.y][unit.x]].heal : 0;
        return recovery ? { ...unit, hp: Math.min(unit.maxHp, unit.hp + recovery) } : unit;
      });
      const result = simulateEnemyTurn(enemyReady);
      const ready = result.units.map((unit) => {
        const recovery = unit.side === "allies" && unit.hp > 0 ? TERRAIN[MAP[unit.y][unit.x]].heal : 0;
        return unit.side === "allies"
          ? { ...unit, hp: Math.min(unit.maxHp, unit.hp + recovery), acted: false }
          : unit;
      });
      setUnits(ready);
      setLog((previous) => [...result.events, ...previous].slice(0, 8));
      const lord = ready.find((unit) => unit.id === "cael");
      if (!lord?.hp) setPhase("defeat");
      else {
        setRound((value) => value + 1);
        setPhase("select");
      }
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [phase, units]);

  function advanceBriefing() {
    if (briefingStep < BRIEFING.length - 1) setBriefingStep((value) => value + 1);
    else setScreen("battle");
  }

  function resetGame() {
    setUnits(cloneUnits(INITIAL_UNITS));
    setScreen("briefing");
    setBriefingStep(0);
    setPhase("select");
    setRound(1);
    setSelectedId(null);
    setInspectedId("cael");
    setOrigin(null);
    setTargetMode(null);
    setPendingTargetId(null);
    setCombatView(null);
    setChapterMessage(null);
    setLog(["胜利条件：击败瓦林，并由凯尔制压北方城门。", "绿色单位可通过特定角色交谈加入。"]);
  }

  function selectUnit(unit: Unit) {
    setInspectedId(unit.id);
    if (phase !== "select" || unit.side !== "allies" || unit.acted || unit.hp <= 0) return;
    if (selectedId === unit.id) {
      commitMove(unit.x, unit.y);
      return;
    }
    setSelectedId(unit.id);
    setOrigin(null);
    setLog((previous) => [`选择 ${unit.name} · ${unit.className}`, ...previous].slice(0, 8));
  }

  function commitMove(x: number, y: number) {
    if (!selected || !moveTiles.has(keyOf(x, y))) return;
    setOrigin({ x: selected.x, y: selected.y });
    setUnits((current) => current.map((unit) => (unit.id === selected.id ? { ...unit, x, y } : unit)));
    setPhase("action");
    setLog((previous) => [`${selected.name} 移动至 ${TERRAIN[MAP[y][x]].name}`, ...previous].slice(0, 8));
  }

  function handleTile(x: number, y: number) {
    if (["enemy", "combat", "victory", "defeat"].includes(phase)) return;
    const occupant = units.find((unit) => unit.hp > 0 && unit.x === x && unit.y === y);
    if (occupant) setInspectedId(occupant.id);

    if (phase === "select") {
      if (occupant?.side === "allies") {
        selectUnit(occupant);
        return;
      }
      if (selected && !occupant && moveTiles.has(keyOf(x, y))) commitMove(x, y);
      return;
    }

    if (phase === "target" && occupant) {
      if (targetMode === "attack" && attackTargets.has(occupant.id)) {
        setPendingTargetId(occupant.id);
        setPhase("forecast");
      } else if (targetMode === "heal" && healTargets.has(occupant.id)) {
        performHeal(occupant.id);
      }
    }
  }

  function cancelCurrentAction() {
    if (phase === "forecast") {
      setPendingTargetId(null);
      setPhase("target");
      return;
    }
    if (phase === "target") {
      setTargetMode(null);
      setPhase("action");
      return;
    }
    if (phase === "action" && selected && origin) {
      setUnits((current) => current.map((unit) => (unit.id === selected.id ? { ...unit, ...origin } : unit)));
      setOrigin(null);
      setPhase("select");
      return;
    }
    if (phase === "select") setSelectedId(null);
  }

  function equip(index: number) {
    if (!selected || phase !== "action") return;
    setUnits((current) => current.map((unit) => (unit.id === selected.id ? { ...unit, equipped: index } : unit)));
  }

  function finishAction(nextUnits: Unit[], message: string) {
    const marked = nextUnits.map((unit) => (unit.id === selectedId ? { ...unit, acted: true } : unit));
    setUnits(marked);
    setLog((previous) => [message, ...previous].slice(0, 8));
    setSelectedId(null);
    setOrigin(null);
    setTargetMode(null);
    setPendingTargetId(null);
    const canAct = marked.some((unit) => unit.side === "allies" && unit.hp > 0 && !unit.acted);
    setPhase(canAct ? "select" : "enemy");
  }

  function performHeal(targetId: string) {
    if (!selected) return;
    const next = cloneUnits(units);
    const healer = next.find((unit) => unit.id === selected.id)!;
    const target = next.find((unit) => unit.id === targetId)!;
    const staff = equippedWeapon(healer);
    if (!staff) return;
    const amount = staff.might + healer.str + (healer.id === "elen" ? 3 : 0);
    const restored = Math.min(target.maxHp - target.hp, amount);
    target.hp += restored;
    staff.uses = Math.max(0, staff.uses - 1);
    const leveled = addExperience(healer, 15);
    Object.assign(healer, leveled.unit);
    finishAction(next, `${healer.name} 为 ${target.name} 恢复 ${restored} HP${leveled.levelUps.length ? " · LEVEL UP" : ""}`);
  }

  function performItem() {
    if (!selected || selected.vulnerary <= 0) return;
    const next = cloneUnits(units);
    const unit = next.find((item) => item.id === selected.id)!;
    const restored = Math.min(10, unit.maxHp - unit.hp);
    unit.hp += restored;
    unit.vulnerary -= 1;
    finishAction(next, `${unit.name} 使用伤药，恢复 ${restored} HP`);
  }

  function performTalk() {
    if (!selected || !talkTarget) return;
    const next = cloneUnits(units);
    const recruit = next.find((unit) => unit.id === talkTarget.id)!;
    recruit.side = "allies";
    recruit.acted = false;
    recruit.recruitable = false;
    setChapterMessage("“我不会再替赤鸦看守这片天空。凯尔，让我的翼枪为你的黎明而战。” — 瑟琳加入了队伍");
    finishAction(next, `${selected.name} 与瑟琳交谈 · 瑟琳加入苍焰军`);
  }

  function confirmAttack() {
    if (!selected || !pendingTargetId) return;
    const result = resolveCombat(units, selected.id, pendingTargetId);
    setUnits(result.nextUnits);
    setLog((previous) => [...result.events, ...result.levelUps, ...previous].slice(0, 8));
    setCombatView({
      attackerBefore: result.attackerBefore,
      defenderBefore: result.defenderBefore,
      attackerAfter: result.attackerAfter,
      defenderAfter: result.defenderAfter,
      nextUnits: result.nextUnits,
      events: result.events,
      levelUps: result.levelUps,
    });
    setPhase("combat");
  }

  function seizeGate() {
    if (!selected || !selected.lord || MAP[selected.y][selected.x] !== "gate" || bossAlive) return;
    const marked = units.map((unit) => (unit.id === selected.id ? { ...unit, acted: true } : unit));
    setUnits(marked);
    setSelectedId(null);
    setPhase("victory");
    setLog((previous) => ["凯尔制压北方城门，苍焰旗重新升起。", ...previous].slice(0, 8));
  }

  function wait() {
    if (!selected) return;
    finishAction(units, `${selected.name} 待机`);
  }

  function endTurn() {
    if (!["select", "action"].includes(phase)) return;
    if (phase === "action") cancelCurrentAction();
    setUnits((current) => current.map((unit) => (unit.side === "allies" ? { ...unit, acted: true } : unit)));
    setSelectedId(null);
    setOrigin(null);
    setPhase("enemy");
    setLog((previous) => ["PLAYER PHASE 结束 · 赤鸦军开始行动", ...previous].slice(0, 8));
  }

  const selectedWeapon = selected ? equippedWeapon(selected) : null;
  const currentTerrain = inspected ? TERRAIN[MAP[inspected.y][inspected.x]] : null;
  const phaseLabel = phase === "enemy" ? "ENEMY PHASE" : phase === "victory" ? "CLEAR" : "PLAYER PHASE";

  if (screen === "briefing") {
    const speaker = BRIEFING[briefingStep];
    const speakerUnit = INITIAL_UNITS.find((unit) => unit.name === speaker.speaker) ?? INITIAL_UNITS[0];
    return (
      <main className="briefing-screen">
        <div className="briefing-map" aria-hidden="true">
          <span className="map-river" />
          <span className="map-road" />
          <span className="map-castle">北方城门</span>
          <span className="map-army ally-army">苍焰军</span>
          <span className="map-army enemy-army">赤鸦军</span>
        </div>
        <header className="briefing-header">
          <span>EMBER CROWN · ORIGINAL TACTICAL RPG</span>
          <b>CHAPTER 01</b>
        </header>
        <section className="briefing-title">
          <p>序章</p>
          <h1>霜河的黎明</h1>
          <span>THE DAWN BEYOND FROST RIVER</span>
        </section>
        <section className="dialogue-box" aria-live="polite">
          <Portrait unit={speakerUnit} />
          <div className="dialogue-copy">
            <div><strong>{speaker.speaker}</strong><span>{speaker.title}</span></div>
            <p>{speaker.text}</p>
            <button onClick={advanceBriefing}>
              {briefingStep === BRIEFING.length - 1 ? "开始战斗" : "继续"}
              <i>ENTER</i>
            </button>
          </div>
        </section>
        <aside className="briefing-objective">
          <small>胜利条件</small>
          <strong>击败瓦林 · 制压北方城门</strong>
          <p>败北条件：凯尔战败</p>
        </aside>
        <div className="briefing-progress">
          {BRIEFING.map((item, index) => <i key={item.speaker} className={index <= briefingStep ? "active" : ""} />)}
        </div>
      </main>
    );
  }

  return (
    <main className="tactics-shell">
      <header className="game-header">
        <div className="chapter-brand">
          <span className="crest">✦</span>
          <div><small>CHAPTER 01</small><h1>霜河的黎明</h1></div>
        </div>
        <div className={`phase-ribbon ${phase === "enemy" ? "enemy" : ""}`} aria-live="polite">
          <span>{phaseLabel}</span>
          <b>TURN {String(round).padStart(2, "0")}</b>
        </div>
        <div className="header-actions">
          <button className={showDanger ? "active danger" : ""} onClick={() => setShowDanger((value) => !value)}>敌军范围 <kbd>X</kbd></button>
          <button className={showGrid ? "active" : ""} onClick={() => setShowGrid((value) => !value)}>网格 <kbd>G</kbd></button>
          <button onClick={endTurn} disabled={phase !== "select"}>结束回合 <kbd>E</kbd></button>
        </div>
      </header>

      <section className="game-layout">
        <aside className="mission-panel game-panel">
          <div className="panel-title"><span>战场情报</span><i>MISSION</i></div>
          <div className="objective-card">
            <span className="objective-icon">◎</span>
            <div><small>胜利条件</small><strong>击败瓦林并制压城门</strong></div>
          </div>
          <div className="army-counts">
            <div><i className="ally-color" /><span><b>{livingAllies.length}</b><small>苍焰军</small></span></div>
            <div><i className="enemy-color" /><span><b>{livingEnemies.length}</b><small>赤鸦军</small></span></div>
          </div>
          <div className="roster-title"><span>出击队伍</span><small>{livingAllies.length}/7</small></div>
          <div className="unit-roster">
            {units.filter((unit) => unit.side === "allies").map((unit) => (
              <button
                key={unit.id}
                className={`${selectedId === unit.id ? "selected" : ""} ${unit.acted ? "acted" : ""} ${unit.hp <= 0 ? "fallen" : ""}`}
                onClick={() => selectUnit(unit)}
                onMouseEnter={() => setInspectedId(unit.id)}
                disabled={unit.hp <= 0}
              >
                <UnitSprite unit={unit} />
                <span className="roster-info"><b>{unit.name}</b><small>Lv.{unit.level} {unit.className}</small></span>
                <span className="roster-hp"><i><em style={{ width: `${(unit.hp / unit.maxHp) * 100}%` }} /></i><small>{unit.hp}/{unit.maxHp}</small></span>
                <mark>{unit.acted ? "完" : unit.icon}</mark>
              </button>
            ))}
          </div>
          <div className="mission-tip">
            <b>战术提示</b>
            <p>剑克斧、斧克枪、枪克剑。利用密林回避与同伴支援创造优势。</p>
          </div>
        </aside>

        <section className="map-column">
          <div className="map-frame">
            <div className={`battle-map ${showGrid ? "show-grid" : ""} ${phase === "enemy" ? "enemy-phase" : ""}`} aria-label="战场">
              {MAP.flatMap((row, y) => row.map((terrain, x) => {
                const unit = units.find((item) => item.hp > 0 && item.x === x && item.y === y);
                const canMove = Boolean(selected && phase === "select" && moveTiles.has(keyOf(x, y)) && (!unit || unit.id === selected.id));
                const canTarget = Boolean(
                  unit && phase === "target" &&
                  ((targetMode === "attack" && attackTargets.has(unit.id)) || (targetMode === "heal" && healTargets.has(unit.id))),
                );
                const selectedHere = unit?.id === selectedId;
                return (
                  <button
                    key={`${x}-${y}`}
                    className={`map-tile terrain-${terrain} ${canMove ? "move-tile" : ""} ${canTarget ? "target-tile" : ""} ${selectedHere ? "selected-tile" : ""} ${dangerTiles.has(keyOf(x, y)) ? "danger-tile" : ""}`}
                    onClick={() => handleTile(x, y)}
                    onMouseEnter={() => unit && setInspectedId(unit.id)}
                    aria-label={`${TERRAIN[terrain].name}${unit ? `，${unit.name}，生命 ${unit.hp}` : ""}${canMove ? "，可移动" : ""}${canTarget ? "，可选择目标" : ""}`}
                  >
                    <span className="terrain-mark">{TERRAIN[terrain].mark}</span>
                    {unit && (
                      <span className={`map-unit ${unit.acted ? "acted" : ""} ${unit.boss ? "boss" : ""}`}>
                        <UnitSprite unit={unit} />
                        <span className="map-hp"><i style={{ width: `${(unit.hp / unit.maxHp) * 100}%` }} /></span>
                        <em>{unit.level}</em>
                      </span>
                    )}
                  </button>
                );
              }))}

              {phase === "enemy" && (
                <div className="phase-splash" role="status"><small>ENEMY PHASE</small><strong>赤鸦军行动</strong><i /></div>
              )}

              {chapterMessage && (
                <div className="chapter-message" role="dialog"><p>{chapterMessage}</p><button onClick={() => setChapterMessage(null)}>继续</button></div>
              )}
            </div>
            <div className="map-corners" aria-hidden="true"><i /><i /><i /><i /></div>
          </div>
          <div className="map-statusbar">
            <div><span className="move-key" />移动</div>
            <div><span className="target-key" />攻击 / 治疗</div>
            <div><span className="danger-key" />敌军威胁</div>
            <div className="terrain-readout"><b>{currentTerrain?.name}</b><span>防御 +{currentTerrain?.def}</span><span>回避 +{currentTerrain?.avoid}</span></div>
          </div>
        </section>

        <aside className="command-panel game-panel">
          <div className="panel-title"><span>单位资料</span><i>STATUS</i></div>
          {inspected && (
            <section className="unit-inspector">
              <div className="identity-row">
                <Portrait unit={inspected} />
                <div><small>{inspected.title}</small><h2>{inspected.name}</h2><p>Lv.{inspected.level} · {inspected.className}</p></div>
                <span className={`side-gem ${inspected.side}`}>{inspected.side === "allies" ? "蓝" : inspected.side === "enemies" ? "赤" : "绿"}</span>
              </div>
              <div className="hp-block">
                <span>HP</span><b>{inspected.hp}</b><small>/ {inspected.maxHp}</small>
                <i><em style={{ width: `${(inspected.hp / inspected.maxHp) * 100}%` }} /></i>
              </div>
              <div className="stat-grid">
                <div><span>力量</span><b>{inspected.str}</b></div><div><span>技术</span><b>{inspected.skl}</b></div>
                <div><span>速度</span><b>{inspected.spd}</b></div><div><span>幸运</span><b>{inspected.lck}</b></div>
                <div><span>防御</span><b>{inspected.def}</b></div><div><span>魔防</span><b>{inspected.res}</b></div>
              </div>
              <div className="exp-row"><span>EXP</span><i><em style={{ width: `${inspected.exp}%` }} /></i><b>{inspected.exp}</b></div>
              <div className="skill-box"><i>✦</i><p><small>个人特技</small><b>{inspected.skill}</b></p></div>
              <div className="inventory">
                <div className="inventory-title"><span>装备</span><small>威力 / 命中 / 必杀</small></div>
                {inspected.weapons.map((item, index) => (
                  <button
                    key={item.id}
                    className={inspected.equipped === index ? "equipped" : ""}
                    disabled={phase !== "action" || selectedId !== inspected.id || item.uses <= 0}
                    onClick={() => equip(index)}
                  >
                    <mark>{WEAPON_LABELS[item.type]}</mark>
                    <span><b>{item.name}</b><small>{item.might} / {item.hit} / {item.crit}</small></span>
                    <em>{item.uses}<small>/{item.maxUses}</small></em>
                  </button>
                ))}
                {inspected.vulnerary > 0 && <div className="item-row"><mark>药</mark><span><b>伤药</b><small>恢复 10 HP</small></span><em>{inspected.vulnerary}</em></div>}
              </div>
            </section>
          )}

          <section className={`action-menu ${phase === "action" || phase === "target" ? "visible" : ""}`}>
            <div className="action-title"><span>{phase === "target" ? "选择目标" : "行动"}</span><small>{selected?.name}</small></div>
            {phase === "action" && selected && (
              <div className="action-grid">
                {selectedWeapon?.type !== "staff" && <button onClick={() => { setTargetMode("attack"); setPhase("target"); }} disabled={!attackTargets.size}><i>⚔</i>攻击<span>{attackTargets.size}</span></button>}
                {selectedWeapon?.type === "staff" && <button onClick={() => { setTargetMode("heal"); setPhase("target"); }} disabled={!healTargets.size}><i>✚</i>杖<span>{healTargets.size}</span></button>}
                {talkTarget && <button onClick={performTalk}><i>♢</i>交谈<span>!</span></button>}
                {selected.lord && MAP[selected.y][selected.x] === "gate" && <button className="seize" onClick={seizeGate} disabled={bossAlive}><i>♜</i>制压<span>{bossAlive ? "锁" : "!"}</span></button>}
                <button onClick={performItem} disabled={!selected.vulnerary || selected.hp === selected.maxHp}><i>◈</i>物品<span>{selected.vulnerary}</span></button>
                <button onClick={wait}><i>◇</i>待机</button>
                <button onClick={cancelCurrentAction}><i>↶</i>返回<kbd>ESC</kbd></button>
              </div>
            )}
            {phase === "target" && <p className="target-hint">选择闪烁的{targetMode === "attack" ? "敌军" : "同伴"}。按 ESC 返回行动菜单。</p>}
          </section>

          <section className="combat-log">
            <div><span>战斗记录</span><i>LIVE</i></div>
            {log.slice(0, 5).map((entry, index) => <p key={`${entry}-${index}`} className={index === 0 ? "latest" : ""}><b>{String(index + 1).padStart(2, "0")}</b>{entry}</p>)}
          </section>
        </aside>
      </section>

      <footer className="game-footer">
        <span>霜河历 487 年 · 黎明前</span>
        <span><kbd>CLICK</kbd> 选择　<kbd>ESC</kbd> 返回　<kbd>E</kbd> 结束回合　<kbd>R</kbd> 重新开始</span>
      </footer>

      {phase === "forecast" && selected && pendingTargetId && pendingForecast && (() => {
        const target = units.find((unit) => unit.id === pendingTargetId)!;
        return (
          <div className="modal-backdrop forecast-backdrop" role="dialog" aria-modal="true">
            <section className="forecast-card">
              <div className="forecast-header"><span>BATTLE FORECAST</span><b>战斗预测</b></div>
              <div className="forecast-units">
                <div className="forecast-unit ally"><Portrait unit={selected} /><span><strong>{selected.name}</strong><small>{equippedWeapon(selected)?.name}</small></span><b>{selected.hp}<i>HP</i></b></div>
                <div className="forecast-vs">VS<i className={pendingForecast.advantage > 0 ? "up" : pendingForecast.advantage < 0 ? "down" : ""}>{pendingForecast.advantage > 0 ? "有利" : pendingForecast.advantage < 0 ? "不利" : "互角"}</i></div>
                <div className="forecast-unit enemy"><Portrait unit={target} /><span><strong>{target.name}</strong><small>{equippedWeapon(target)?.name}</small></span><b>{target.hp}<i>HP</i></b></div>
              </div>
              <div className="forecast-table">
                <div><b>{pendingForecast.damage}{pendingForecast.strikes > 1 ? ` × ${pendingForecast.strikes}` : ""}</b><span>伤害</span><b>{pendingForecast.counterDamage == null ? "—" : `${pendingForecast.counterDamage}${pendingForecast.counterStrikes > 1 ? ` × ${pendingForecast.counterStrikes}` : ""}`}</b></div>
                <div><b>{pendingForecast.hit}%</b><span>命中</span><b>{pendingForecast.counterHit == null ? "—" : `${pendingForecast.counterHit}%`}</b></div>
                <div><b>{pendingForecast.crit}%</b><span>必杀</span><b>{pendingForecast.counterDamage == null ? "—" : `${strikeStats(target, selected, units).crit}%`}</b></div>
              </div>
              <div className="forecast-actions"><button onClick={cancelCurrentAction}>返回</button><button className="confirm" onClick={confirmAttack}>攻击</button></div>
            </section>
          </div>
        );
      })()}

      {phase === "combat" && combatView && (
        <div className="modal-backdrop combat-backdrop" role="status">
          <section className={`combat-scene terrain-${MAP[combatView.defenderAfter.y][combatView.defenderAfter.x]}`}>
            <div className="combat-sky"><i /><i /><i /></div>
            <div className="combatant attacker"><UnitSprite unit={combatView.attackerAfter} large /><h3>{combatView.attackerAfter.name}</h3><div><span style={{ width: `${(combatView.attackerAfter.hp / combatView.attackerAfter.maxHp) * 100}%` }} /></div><b>{combatView.attackerAfter.hp}</b></div>
            <div className="combat-flash"><i /><b>⚔</b></div>
            <div className="combatant defender"><UnitSprite unit={combatView.defenderAfter} large /><h3>{combatView.defenderAfter.name}</h3><div><span style={{ width: `${(combatView.defenderAfter.hp / combatView.defenderAfter.maxHp) * 100}%` }} /></div><b>{combatView.defenderAfter.hp}</b></div>
            <div className="combat-caption">
              <span>{combatView.events[0]}</span>
              {combatView.levelUps[0] && <strong>LEVEL UP · {combatView.levelUps[0]}</strong>}
            </div>
          </section>
        </div>
      )}

      {(phase === "victory" || phase === "defeat") && (
        <div className="modal-backdrop result-backdrop" role="dialog" aria-modal="true">
          <section className={`result-card ${phase}`}>
            <span className="result-crest">{phase === "victory" ? "♔" : "♙"}</span>
            <small>{phase === "victory" ? "CHAPTER CLEAR" : "GAME OVER"}</small>
            <h2>{phase === "victory" ? "北境重燃" : "王冠陨落"}</h2>
            <p>{phase === "victory" ? "“只要余烬尚存，王国就仍有黎明。”" : "“命运允许你再次落子。”"}</p>
            <div><span>完成回合 <b>{round}</b></span><span>幸存同伴 <b>{livingAllies.length}</b></span><span>招募同伴 <b>{units.some((unit) => unit.id === "sera" && unit.side === "allies") ? 1 : 0}</b></span></div>
            <button onClick={resetGame}>再次挑战</button>
          </section>
        </div>
      )}
    </main>
  );
}
