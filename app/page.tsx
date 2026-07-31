"use client";

import { useEffect, useMemo, useState } from "react";

export const dynamic = "force-static";

type Side = "allies" | "enemies";
type Weapon = "sword" | "lance" | "axe" | "bow" | "magic";
type Terrain = "plain" | "forest" | "fort" | "water" | "bridge" | "mountain";
type GamePhase = "select" | "attack" | "enemy" | "victory" | "defeat";

type Unit = {
  id: string;
  name: string;
  title: string;
  side: Side;
  weapon: Weapon;
  icon: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  move: number;
  range: number;
  x: number;
  y: number;
  acted: boolean;
  boss?: boolean;
};

const COLS = 9;
const ROWS = 7;

const MAP: Terrain[][] = [
  ["mountain", "mountain", "forest", "plain", "fort", "plain", "forest", "plain", "fort"],
  ["forest", "plain", "plain", "water", "water", "plain", "plain", "forest", "plain"],
  ["plain", "plain", "forest", "water", "bridge", "plain", "fort", "plain", "mountain"],
  ["plain", "forest", "plain", "bridge", "bridge", "plain", "forest", "plain", "mountain"],
  ["fort", "plain", "plain", "water", "plain", "forest", "plain", "plain", "forest"],
  ["plain", "forest", "plain", "water", "plain", "plain", "plain", "forest", "plain"],
  ["plain", "plain", "fort", "plain", "plain", "forest", "plain", "plain", "plain"],
];

const TERRAIN: Record<Terrain, { name: string; def: number; icon: string }> = {
  plain: { name: "平原", def: 0, icon: "·" },
  forest: { name: "密林", def: 1, icon: "♣" },
  fort: { name: "要塞", def: 2, icon: "◆" },
  water: { name: "河流", def: 0, icon: "≈" },
  bridge: { name: "石桥", def: 0, icon: "═" },
  mountain: { name: "山岭", def: 2, icon: "▲" },
};

const WEAPON_NAMES: Record<Weapon, string> = {
  sword: "剑",
  lance: "枪",
  axe: "斧",
  bow: "弓",
  magic: "术",
};

const INITIAL_UNITS: Unit[] = [
  {
    id: "cael",
    name: "凯尔",
    title: "余烬王子",
    side: "allies",
    weapon: "sword",
    icon: "♔",
    hp: 22,
    maxHp: 22,
    atk: 9,
    def: 5,
    move: 3,
    range: 1,
    x: 1,
    y: 5,
    acted: false,
  },
  {
    id: "mira",
    name: "米拉",
    title: "银枪骑士",
    side: "allies",
    weapon: "lance",
    icon: "♘",
    hp: 24,
    maxHp: 24,
    atk: 8,
    def: 7,
    move: 3,
    range: 1,
    x: 0,
    y: 6,
    acted: false,
  },
  {
    id: "borin",
    name: "博林",
    title: "边境佣兵",
    side: "allies",
    weapon: "axe",
    icon: "♜",
    hp: 26,
    maxHp: 26,
    atk: 10,
    def: 4,
    move: 3,
    range: 1,
    x: 2,
    y: 6,
    acted: false,
  },
  {
    id: "lyra",
    name: "莱拉",
    title: "风隼射手",
    side: "allies",
    weapon: "bow",
    icon: "♢",
    hp: 18,
    maxHp: 18,
    atk: 8,
    def: 3,
    move: 3,
    range: 2,
    x: 1,
    y: 6,
    acted: false,
  },
  {
    id: "noa",
    name: "诺娅",
    title: "星火术士",
    side: "allies",
    weapon: "magic",
    icon: "✦",
    hp: 17,
    maxHp: 17,
    atk: 10,
    def: 2,
    move: 3,
    range: 2,
    x: 0,
    y: 5,
    acted: false,
  },
  {
    id: "raider-a",
    name: "赤鸦斥候",
    title: "剑士",
    side: "enemies",
    weapon: "sword",
    icon: "♟",
    hp: 15,
    maxHp: 15,
    atk: 7,
    def: 3,
    move: 2,
    range: 1,
    x: 2,
    y: 3,
    acted: false,
  },
  {
    id: "raider-b",
    name: "赤鸦枪兵",
    title: "枪兵",
    side: "enemies",
    weapon: "lance",
    icon: "♟",
    hp: 17,
    maxHp: 17,
    atk: 7,
    def: 4,
    move: 2,
    range: 1,
    x: 5,
    y: 4,
    acted: false,
  },
  {
    id: "raider-c",
    name: "赤鸦战士",
    title: "斧手",
    side: "enemies",
    weapon: "axe",
    icon: "♟",
    hp: 20,
    maxHp: 20,
    atk: 9,
    def: 3,
    move: 2,
    range: 1,
    x: 6,
    y: 2,
    acted: false,
  },
  {
    id: "raider-d",
    name: "赤鸦弩手",
    title: "弩手",
    side: "enemies",
    weapon: "bow",
    icon: "♟",
    hp: 14,
    maxHp: 14,
    atk: 7,
    def: 2,
    move: 2,
    range: 2,
    x: 7,
    y: 3,
    acted: false,
  },
  {
    id: "raider-e",
    name: "赤鸦秘术师",
    title: "术士",
    side: "enemies",
    weapon: "magic",
    icon: "♟",
    hp: 15,
    maxHp: 15,
    atk: 9,
    def: 2,
    move: 2,
    range: 2,
    x: 5,
    y: 1,
    acted: false,
  },
  {
    id: "varyn",
    name: "瓦林",
    title: "赤鸦统领",
    side: "enemies",
    weapon: "axe",
    icon: "♚",
    hp: 28,
    maxHp: 28,
    atk: 11,
    def: 6,
    move: 2,
    range: 1,
    x: 8,
    y: 0,
    acted: false,
    boss: true,
  },
];

const keyOf = (x: number, y: number) => `${x},${y}`;
const distance = (a: Pick<Unit, "x" | "y">, b: Pick<Unit, "x" | "y">) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const isPassable = (x: number, y: number) =>
  x >= 0 &&
  y >= 0 &&
  x < COLS &&
  y < ROWS &&
  MAP[y][x] !== "water" &&
  MAP[y][x] !== "mountain";

function reachableTiles(unit: Unit, units: Unit[]) {
  const reached = new Map<string, number>([[keyOf(unit.x, unit.y), 0]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  const occupied = new Set(
    units
      .filter((other) => other.hp > 0 && other.id !== unit.id)
      .map((other) => keyOf(other.x, other.y)),
  );

  while (queue.length) {
    const current = queue.shift()!;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = current.x + dx;
      const y = current.y + dy;
      const cost = current.cost + 1;
      const key = keyOf(x, y);
      if (
        cost > unit.move ||
        !isPassable(x, y) ||
        occupied.has(key) ||
        (reached.has(key) && reached.get(key)! <= cost)
      ) {
        continue;
      }
      reached.set(key, cost);
      queue.push({ x, y, cost });
    }
  }
  return reached;
}

function weaponBonus(attacker: Weapon, defender: Weapon) {
  if (
    (attacker === "sword" && defender === "axe") ||
    (attacker === "axe" && defender === "lance") ||
    (attacker === "lance" && defender === "sword")
  ) {
    return 2;
  }
  if (
    (defender === "sword" && attacker === "axe") ||
    (defender === "axe" && attacker === "lance") ||
    (defender === "lance" && attacker === "sword")
  ) {
    return -2;
  }
  return 0;
}

function calculateDamage(attacker: Unit, defender: Unit) {
  const terrainDef = TERRAIN[MAP[defender.y][defender.x]].def;
  return Math.max(
    1,
    attacker.atk + weaponBonus(attacker.weapon, defender.weapon) - defender.def - terrainDef,
  );
}

function resolveBattle(units: Unit[], attackerId: string, defenderId: string) {
  const next = units.map((unit) => ({ ...unit }));
  const attacker = next.find((unit) => unit.id === attackerId)!;
  const defender = next.find((unit) => unit.id === defenderId)!;
  const dealt = calculateDamage(attacker, defender);
  defender.hp = Math.max(0, defender.hp - dealt);
  const messages = [`${attacker.name} 对 ${defender.name} 造成 ${dealt} 点伤害`];

  if (defender.hp > 0 && distance(attacker, defender) === defender.range) {
    const returned = calculateDamage(defender, attacker);
    attacker.hp = Math.max(0, attacker.hp - returned);
    messages.push(`${defender.name} 反击，造成 ${returned} 点伤害`);
  }
  return { units: next, messages };
}

function simulateEnemyTurn(currentUnits: Unit[]) {
  let next = currentUnits.map((unit) => ({ ...unit }));
  const messages: string[] = [];
  const enemies = next.filter((unit) => unit.side === "enemies" && unit.hp > 0);

  for (const enemySnapshot of enemies) {
    const enemy = next.find((unit) => unit.id === enemySnapshot.id)!;
    const allies = next.filter((unit) => unit.side === "allies" && unit.hp > 0);
    if (!allies.length) break;

    const target = [...allies].sort((a, b) => distance(enemy, a) - distance(enemy, b))[0];
    if (distance(enemy, target) !== enemy.range) {
      const options = [...reachableTiles(enemy, next).keys()]
        .map((key) => {
          const [x, y] = key.split(",").map(Number);
          return { x, y };
        })
        .sort(
          (a, b) =>
            Math.abs(distance(a, target) - enemy.range) -
              Math.abs(distance(b, target) - enemy.range) ||
            distance(a, target) - distance(b, target),
        );
      const destination = options[0];
      enemy.x = destination.x;
      enemy.y = destination.y;
    }

    const targetsInRange = next
      .filter(
        (unit) =>
          unit.side === "allies" && unit.hp > 0 && distance(enemy, unit) === enemy.range,
      )
      .sort((a, b) => a.hp - b.hp);
    if (targetsInRange.length) {
      const result = resolveBattle(next, enemy.id, targetsInRange[0].id);
      next = result.units;
      messages.push(...result.messages);
    } else {
      messages.push(`${enemy.name} 正在逼近`);
    }
  }

  return { units: next, messages };
}

export default function Home() {
  const [units, setUnits] = useState<Unit[]>(() => INITIAL_UNITS.map((unit) => ({ ...unit })));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phase, setPhase] = useState<GamePhase>("select");
  const [round, setRound] = useState(1);
  const [log, setLog] = useState([
    "夺回北方要塞，击败赤鸦统领瓦林。",
    "选择一名我方角色开始行动。",
  ]);

  const selected = units.find((unit) => unit.id === selectedId && unit.hp > 0) ?? null;
  const moveTiles = useMemo(
    () => (selected && phase === "select" ? reachableTiles(selected, units) : new Map()),
    [selected, units, phase],
  );
  const attackTargets = useMemo(
    () =>
      new Set(
        selected
          ? units
              .filter(
                (unit) =>
                  unit.side === "enemies" &&
                  unit.hp > 0 &&
                  distance(selected, unit) === selected.range,
              )
              .map((unit) => unit.id)
          : [],
      ),
    [selected, units],
  );

  const livingAllies = units.filter((unit) => unit.side === "allies" && unit.hp > 0);
  const livingEnemies = units.filter((unit) => unit.side === "enemies" && unit.hp > 0);

  useEffect(() => {
    if (phase !== "enemy") return;
    const timer = window.setTimeout(() => {
      const healed = units.map((unit) => {
        if (unit.side === "enemies" && unit.hp > 0 && MAP[unit.y][unit.x] === "fort") {
          return { ...unit, hp: Math.min(unit.maxHp, unit.hp + 3) };
        }
        return { ...unit };
      });
      const result = simulateEnemyTurn(healed);
      const readyForNextRound = result.units.map((unit) => {
        const fortRecovery =
          unit.side === "allies" && unit.hp > 0 && MAP[unit.y][unit.x] === "fort" ? 3 : 0;
        return unit.side === "allies"
          ? {
              ...unit,
              hp: Math.min(unit.maxHp, unit.hp + fortRecovery),
              acted: false,
            }
          : unit;
      });
      const prince = readyForNextRound.find((unit) => unit.id === "cael");
      const alliesRemain = readyForNextRound.some(
        (unit) => unit.side === "allies" && unit.hp > 0,
      );
      setUnits(
        readyForNextRound,
      );
      setLog((previous) => [...result.messages, ...previous].slice(0, 7));
      if (!prince?.hp || !alliesRemain) {
        setPhase("defeat");
      } else {
        setRound((value) => value + 1);
        setPhase("select");
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [phase, units]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && phase === "select") {
        setSelectedId(null);
      }
      if (event.key.toLowerCase() === "r") {
        resetGame();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function resetGame() {
    setUnits(INITIAL_UNITS.map((unit) => ({ ...unit })));
    setSelectedId(null);
    setPhase("select");
    setRound(1);
    setLog(["夺回北方要塞，击败赤鸦统领瓦林。", "选择一名我方角色开始行动。"]);
  }

  function finishAction(nextUnits: Unit[], message?: string) {
    const marked = nextUnits.map((unit) =>
      unit.id === selectedId ? { ...unit, acted: true } : unit,
    );
    setUnits(marked);
    if (message) setLog((previous) => [message, ...previous].slice(0, 7));
    setSelectedId(null);
    const available = marked.some(
      (unit) => unit.side === "allies" && unit.hp > 0 && !unit.acted,
    );
    setPhase(available ? "select" : "enemy");
  }

  function chooseUnit(unit: Unit) {
    if (phase !== "select" || unit.side !== "allies" || unit.acted || unit.hp <= 0) return;
    setSelectedId(unit.id);
    setLog((previous) => [`已选择 ${unit.name} · ${unit.title}`, ...previous].slice(0, 7));
  }

  function handleTile(x: number, y: number) {
    if (phase === "enemy" || phase === "victory" || phase === "defeat") return;
    const occupant = units.find((unit) => unit.hp > 0 && unit.x === x && unit.y === y);

    if (occupant?.side === "allies") {
      chooseUnit(occupant);
      return;
    }
    if (!selected) return;

    if (occupant?.side === "enemies" && attackTargets.has(occupant.id)) {
      const result = resolveBattle(units, selected.id, occupant.id);
      const boss = result.units.find((unit) => unit.id === "varyn");
      const prince = result.units.find((unit) => unit.id === "cael");
      setLog((previous) => [...result.messages, ...previous].slice(0, 7));
      setUnits(result.units);
      if (!boss?.hp) {
        setSelectedId(null);
        setPhase("victory");
      } else if (!prince?.hp) {
        setSelectedId(null);
        setPhase("defeat");
      } else {
        finishAction(result.units);
      }
      return;
    }

    const tileKey = keyOf(x, y);
    if (phase === "select" && !occupant && moveTiles.has(tileKey)) {
      const moved = units.map((unit) =>
        unit.id === selected.id ? { ...unit, x, y } : unit,
      );
      setUnits(moved);
      setPhase("attack");
      setLog((previous) => [
        `${selected.name} 移动至 ${TERRAIN[MAP[y][x]].name}`,
        ...previous,
      ].slice(0, 7));
    }
  }

  function endTurn() {
    if (phase !== "select" && phase !== "attack") return;
    setSelectedId(null);
    setUnits((current) =>
      current.map((unit) => (unit.side === "allies" ? { ...unit, acted: true } : unit)),
    );
    setPhase("enemy");
    setLog((previous) => ["我方结束行动，敌军开始推进。", ...previous].slice(0, 7));
  }

  function wait() {
    if (!selected) return;
    const healed =
      MAP[selected.y][selected.x] === "fort" && selected.hp < selected.maxHp
        ? `${selected.name} 在要塞休整，准备下回合恢复。`
        : `${selected.name} 原地待命。`;
    finishAction(units, healed);
  }

  const selectedTerrain = selected ? TERRAIN[MAP[selected.y][selected.x]] : null;

  return (
    <main className="game-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">✦</span>
          <div>
            <p className="eyebrow">CHAPTER I · 北境余烬</p>
            <h1>余烬王冠</h1>
          </div>
        </div>
        <div className="turn-indicator" aria-live="polite">
          <span>回合</span>
          <strong>{String(round).padStart(2, "0")}</strong>
          <i className={phase === "enemy" ? "enemy-turn" : ""}>
            {phase === "enemy" ? "敌军行动" : "我方行动"}
          </i>
        </div>
      </header>

      <section className="campaign-layout">
        <aside className="briefing-panel panel">
          <div className="panel-heading">
            <span>战况</span>
            <em>MISSION</em>
          </div>
          <p className="story">
            黑羽旗越过霜河，王都最后的烽火已经熄灭。年轻的凯尔必须穿过裂谷，
            在黎明前夺回北方要塞。
          </p>
          <div className="objective">
            <span className="objective-glyph" aria-hidden="true">◎</span>
            <div>
              <small>胜利条件</small>
              <strong>击败赤鸦统领 · 瓦林</strong>
            </div>
          </div>
          <div className="force-counts">
            <div>
              <span className="blue-dot" />
              <b>{livingAllies.length}</b>
              <small>苍焰军</small>
            </div>
            <div>
              <span className="red-dot" />
              <b>{livingEnemies.length}</b>
              <small>赤鸦军</small>
            </div>
          </div>
          <div className="roster" aria-label="我方队伍">
            {units
              .filter((unit) => unit.side === "allies")
              .map((unit) => (
                <button
                  key={unit.id}
                  className={`roster-unit ${selectedId === unit.id ? "selected" : ""} ${
                    unit.acted || unit.hp <= 0 ? "spent" : ""
                  }`}
                  onClick={() => chooseUnit(unit)}
                  disabled={unit.hp <= 0 || unit.acted || phase !== "select"}
                >
                  <span className="mini-portrait">{unit.icon}</span>
                  <span>
                    <b>{unit.name}</b>
                    <small>{WEAPON_NAMES[unit.weapon]} · {unit.hp}/{unit.maxHp}</small>
                  </span>
                  <i>{unit.acted ? "完" : unit.hp <= 0 ? "败" : "待"}</i>
                </button>
              ))}
          </div>
        </aside>

        <section className="battlefield-wrap" aria-label="战场">
          <div className={`battlefield ${phase === "enemy" ? "is-enemy-turn" : ""}`}>
            {MAP.flatMap((row, y) =>
              row.map((terrain, x) => {
                const unit = units.find((item) => item.hp > 0 && item.x === x && item.y === y);
                const canMove = moveTiles.has(keyOf(x, y)) && !(unit && unit.id !== selectedId);
                const canAttack = Boolean(unit && attackTargets.has(unit.id));
                const isSelected = unit?.id === selectedId;
                return (
                  <button
                    key={`${x}-${y}`}
                    className={`tile terrain-${terrain} ${canMove ? "can-move" : ""} ${
                      canAttack ? "can-attack" : ""
                    } ${isSelected ? "has-selected" : ""}`}
                    onClick={() => handleTile(x, y)}
                    aria-label={`${TERRAIN[terrain].name}${unit ? `，${unit.name}，生命 ${unit.hp}` : ""}${
                      canMove ? "，可移动" : ""
                    }${canAttack ? "，可攻击" : ""}`}
                  >
                    <span className="terrain-mark" aria-hidden="true">
                      {TERRAIN[terrain].icon}
                    </span>
                    {unit && (
                      <span
                        className={`unit-token ${unit.side} ${unit.acted ? "acted" : ""} ${
                          unit.boss ? "boss" : ""
                        }`}
                      >
                        <span className="unit-icon">{unit.icon}</span>
                        <span className="unit-weapon">{WEAPON_NAMES[unit.weapon]}</span>
                        <span className="hp-track">
                          <span style={{ width: `${(unit.hp / unit.maxHp) * 100}%` }} />
                        </span>
                      </span>
                    )}
                  </button>
                );
              }),
            )}
            {phase === "enemy" && (
              <div className="turn-banner" role="status">
                <span>ENEMY PHASE</span>
                <strong>赤鸦军行动</strong>
              </div>
            )}
          </div>
          <div className="map-legend">
            <span><i className="legend-move" />移动范围</span>
            <span><i className="legend-attack" />攻击目标</span>
            <span>密林 / 防御 +1</span>
            <span>要塞 / 防御 +2</span>
          </div>
        </section>

        <aside className="command-panel panel">
          <div className="panel-heading">
            <span>{selected ? "角色详情" : "作战指南"}</span>
            <em>{selected ? "UNIT" : "GUIDE"}</em>
          </div>
          {selected ? (
            <div className="unit-card">
              <div className="portrait-large">
                <span>{selected.icon}</span>
                <i>{WEAPON_NAMES[selected.weapon]}</i>
              </div>
              <div className="unit-title">
                <h2>{selected.name}</h2>
                <p>{selected.title}</p>
              </div>
              <div className="hp-display">
                <span>HP</span>
                <b>{selected.hp}</b>
                <small>/ {selected.maxHp}</small>
                <div><i style={{ width: `${(selected.hp / selected.maxHp) * 100}%` }} /></div>
              </div>
              <div className="stats">
                <div><small>攻击</small><b>{selected.atk}</b></div>
                <div><small>防御</small><b>{selected.def}</b></div>
                <div><small>移动</small><b>{selected.move}</b></div>
                <div><small>射程</small><b>{selected.range}</b></div>
              </div>
              <div className="terrain-status">
                <span>{selectedTerrain?.icon}</span>
                <p>
                  <small>当前地形</small>
                  <b>{selectedTerrain?.name} · 防御 +{selectedTerrain?.def}</b>
                </p>
              </div>
              <p className="action-hint">
                {phase === "attack"
                  ? attackTargets.size
                    ? "选择红色标记的敌军攻击，或待命。"
                    : "范围内没有敌人，请选择待命。"
                  : attackTargets.size
                    ? "可直接攻击邻近敌人，或先移动。"
                    : "选择蓝色格子移动。"}
              </p>
              <button className="primary-action" onClick={wait}>
                {phase === "attack" ? "结束行动" : "原地待命"}
              </button>
              {phase === "select" && (
                <button className="text-action" onClick={() => setSelectedId(null)}>
                  取消选择 · ESC
                </button>
              )}
            </div>
          ) : (
            <div className="guide">
              <div className="guide-step">
                <b>01</b>
                <p><strong>选择角色</strong><span>点击蓝色单位查看移动范围</span></p>
              </div>
              <div className="guide-step">
                <b>02</b>
                <p><strong>移动与攻击</strong><span>蓝格移动，红圈目标可攻击</span></p>
              </div>
              <div className="guide-step">
                <b>03</b>
                <p><strong>利用克制</strong><span>剑克斧，斧克枪，枪克剑</span></p>
              </div>
              <div className="weapon-wheel" aria-label="武器克制：剑克斧，斧克枪，枪克剑">
                <span>剑</span><i>›</i><span>斧</span><i>›</i><span>枪</span><i>›</i>
              </div>
            </div>
          )}

          <div className="battle-log" aria-live="polite">
            <div className="log-title"><span>战斗记录</span><i>LIVE</i></div>
            {log.slice(0, 4).map((entry, index) => (
              <p key={`${entry}-${index}`} className={index === 0 ? "latest" : ""}>
                <span>{String(index + 1).padStart(2, "0")}</span>{entry}
              </p>
            ))}
          </div>

          <div className="command-buttons">
            <button onClick={endTurn} disabled={phase === "enemy"}>
              结束回合
            </button>
            <button onClick={resetGame} aria-label="重新开始，快捷键 R">重新开始</button>
          </div>
        </aside>
      </section>

      <footer>
        <span>霜河历 487 年 · 黎明前夕</span>
        <span>点击操作 · R 重新开始 · ESC 取消选择</span>
      </footer>

      {(phase === "victory" || phase === "defeat") && (
        <div className="result-overlay" role="dialog" aria-modal="true">
          <div className={`result-card ${phase}`}>
            <span className="result-sigil">{phase === "victory" ? "♔" : "♙"}</span>
            <p>{phase === "victory" ? "CHAPTER CLEAR" : "THE FLAME FADES"}</p>
            <h2>{phase === "victory" ? "北境重燃" : "王冠陨落"}</h2>
            <blockquote>
              {phase === "victory"
                ? "“只要余烬尚存，王国就仍有黎明。”"
                : "“烽火熄灭了……但命运允许你再次落子。”"}
            </blockquote>
            <div>
              <span>完成回合 <b>{round}</b></span>
              <span>幸存同伴 <b>{livingAllies.length}</b></span>
            </div>
            <button onClick={resetGame}>再次挑战</button>
          </div>
        </div>
      )}
    </main>
  );
}
