#!/usr/bin/env node
/**
 * Pokemon Terminal Game
 * A text-based Pokemon adventure with battles, catching, leveling, and gym badges.
 */

import * as readline from "readline";

// --- Data ---

const TYPES = {
  Fire: { strong: ["Grass", "Ice"], weak: ["Water", "Rock"] },
  Water: { strong: ["Fire", "Rock"], weak: ["Grass", "Electric"] },
  Grass: { strong: ["Water", "Rock"], weak: ["Fire", "Ice"] },
  Electric: { strong: ["Water"], weak: ["Rock"] },
  Rock: { strong: ["Fire", "Ice"], weak: ["Water", "Grass"] },
  Ice: { strong: ["Grass"], weak: ["Fire", "Rock"] },
  Normal: { strong: [], weak: ["Rock"] },
};

const MOVES_DB = {
  Tackle: { type: "Normal", power: 40, acc: 100, desc: "A full-body charge." },
  Scratch: { type: "Normal", power: 40, acc: 100, desc: "Scratches with sharp claws." },
  Ember: { type: "Fire", power: 40, acc: 100, desc: "A small flame attack." },
  Flamethrower: { type: "Fire", power: 90, acc: 100, desc: "A powerful stream of fire." },
  "Fire Blast": { type: "Fire", power: 110, acc: 85, desc: "An intense blast of fire." },
  "Water Gun": { type: "Water", power: 40, acc: 100, desc: "A squirt of water." },
  Surf: { type: "Water", power: 90, acc: 100, desc: "A huge wave crashes down." },
  "Hydro Pump": { type: "Water", power: 110, acc: 80, desc: "A massive torrent of water." },
  "Vine Whip": { type: "Grass", power: 45, acc: 100, desc: "Strikes with thin vines." },
  "Razor Leaf": { type: "Grass", power: 55, acc: 95, desc: "Sharp leaves are launched." },
  "Solar Beam": { type: "Grass", power: 120, acc: 100, desc: "A blast of solar energy." },
  Thundershock: { type: "Electric", power: 40, acc: 100, desc: "A jolt of electricity." },
  Thunderbolt: { type: "Electric", power: 90, acc: 100, desc: "A strong electric blast." },
  Thunder: { type: "Electric", power: 110, acc: 70, desc: "A devastating lightning bolt." },
  "Rock Throw": { type: "Rock", power: 50, acc: 90, desc: "Hurls a boulder." },
  "Rock Slide": { type: "Rock", power: 75, acc: 90, desc: "Rocks tumble down on the foe." },
  "Ice Beam": { type: "Ice", power: 90, acc: 100, desc: "A freezing beam of ice." },
  Blizzard: { type: "Ice", power: 110, acc: 70, desc: "A howling blizzard." },
  Bite: { type: "Normal", power: 60, acc: 100, desc: "Bites with sharp fangs." },
  Slash: { type: "Normal", power: 70, acc: 100, desc: "Slashes with claws or blades." },
  "Body Slam": { type: "Normal", power: 85, acc: 100, desc: "A full-body slam." },
  "Quick Attack": { type: "Normal", power: 40, acc: 100, desc: "A lightning-fast strike." },
};

const POKEMON_DB = {
  Charmander: { type: "Fire", hp: 39, atk: 52, def: 43, spd: 65, moves: ["Scratch", "Ember", "Flamethrower", "Slash"], evolvesTo: "Charmeleon", evolveLevel: 16 },
  Charmeleon: { type: "Fire", hp: 58, atk: 64, def: 58, spd: 80, moves: ["Scratch", "Ember", "Flamethrower", "Fire Blast"], evolvesTo: "Charizard", evolveLevel: 36 },
  Charizard: { type: "Fire", hp: 78, atk: 84, def: 78, spd: 100, moves: ["Flamethrower", "Fire Blast", "Slash", "Body Slam"], evolvesTo: null, evolveLevel: null },
  Squirtle: { type: "Water", hp: 44, atk: 48, def: 65, spd: 43, moves: ["Tackle", "Water Gun", "Surf", "Bite"], evolvesTo: "Wartortle", evolveLevel: 16 },
  Wartortle: { type: "Water", hp: 59, atk: 63, def: 80, spd: 58, moves: ["Water Gun", "Surf", "Hydro Pump", "Bite"], evolvesTo: "Blastoise", evolveLevel: 36 },
  Blastoise: { type: "Water", hp: 79, atk: 83, def: 100, spd: 78, moves: ["Surf", "Hydro Pump", "Body Slam", "Ice Beam"], evolvesTo: null, evolveLevel: null },
  Bulbasaur: { type: "Grass", hp: 45, atk: 49, def: 49, spd: 45, moves: ["Tackle", "Vine Whip", "Razor Leaf", "Body Slam"], evolvesTo: "Ivysaur", evolveLevel: 16 },
  Ivysaur: { type: "Grass", hp: 60, atk: 62, def: 63, spd: 60, moves: ["Vine Whip", "Razor Leaf", "Solar Beam", "Body Slam"], evolvesTo: "Venusaur", evolveLevel: 32 },
  Venusaur: { type: "Grass", hp: 80, atk: 82, def: 83, spd: 80, moves: ["Razor Leaf", "Solar Beam", "Body Slam", "Slash"], evolvesTo: null, evolveLevel: null },
  Pikachu: { type: "Electric", hp: 35, atk: 55, def: 40, spd: 90, moves: ["Quick Attack", "Thundershock", "Thunderbolt", "Slash"], evolvesTo: "Raichu", evolveLevel: 25 },
  Raichu: { type: "Electric", hp: 60, atk: 90, def: 55, spd: 110, moves: ["Quick Attack", "Thunderbolt", "Thunder", "Body Slam"], evolvesTo: null, evolveLevel: null },
  Geodude: { type: "Rock", hp: 40, atk: 80, def: 100, spd: 20, moves: ["Tackle", "Rock Throw", "Rock Slide", "Body Slam"], evolvesTo: "Graveler", evolveLevel: 25 },
  Graveler: { type: "Rock", hp: 55, atk: 95, def: 115, spd: 35, moves: ["Rock Throw", "Rock Slide", "Body Slam", "Slash"], evolvesTo: "Golem", evolveLevel: 36 },
  Golem: { type: "Rock", hp: 80, atk: 120, def: 130, spd: 45, moves: ["Rock Slide", "Body Slam", "Slash", "Fire Blast"], evolvesTo: null, evolveLevel: null },
  Vulpix: { type: "Fire", hp: 38, atk: 41, def: 40, spd: 65, moves: ["Tackle", "Ember", "Flamethrower", "Quick Attack"], evolvesTo: "Ninetales", evolveLevel: 30 },
  Ninetales: { type: "Fire", hp: 73, atk: 76, def: 75, spd: 100, moves: ["Flamethrower", "Fire Blast", "Quick Attack", "Body Slam"], evolvesTo: null, evolveLevel: null },
  Psyduck: { type: "Water", hp: 50, atk: 52, def: 48, spd: 55, moves: ["Scratch", "Water Gun", "Surf", "Body Slam"], evolvesTo: "Golduck", evolveLevel: 33 },
  Golduck: { type: "Water", hp: 80, atk: 82, def: 78, spd: 85, moves: ["Surf", "Hydro Pump", "Ice Beam", "Body Slam"], evolvesTo: null, evolveLevel: null },
  Oddish: { type: "Grass", hp: 45, atk: 50, def: 55, spd: 30, moves: ["Tackle", "Vine Whip", "Razor Leaf", "Solar Beam"], evolvesTo: "Gloom", evolveLevel: 21 },
  Gloom: { type: "Grass", hp: 60, atk: 65, def: 70, spd: 40, moves: ["Razor Leaf", "Solar Beam", "Body Slam", "Slash"], evolvesTo: "Vileplume", evolveLevel: 35 },
  Vileplume: { type: "Grass", hp: 75, atk: 80, def: 85, spd: 50, moves: ["Razor Leaf", "Solar Beam", "Body Slam", "Slash"], evolvesTo: null, evolveLevel: null },
  Seel: { type: "Ice", hp: 65, atk: 45, def: 55, spd: 45, moves: ["Tackle", "Ice Beam", "Surf", "Body Slam"], evolvesTo: "Dewgong", evolveLevel: 34 },
  Dewgong: { type: "Ice", hp: 90, atk: 70, def: 80, spd: 70, moves: ["Ice Beam", "Blizzard", "Surf", "Body Slam"], evolvesTo: null, evolveLevel: null },
  Eevee: { type: "Normal", hp: 55, atk: 55, def: 50, spd: 55, moves: ["Tackle", "Quick Attack", "Bite", "Body Slam"], evolvesTo: null, evolveLevel: null },
  Rattata: { type: "Normal", hp: 30, atk: 56, def: 35, spd: 72, moves: ["Tackle", "Quick Attack", "Bite", "Body Slam"], evolvesTo: "Raticate", evolveLevel: 20 },
  Raticate: { type: "Normal", hp: 55, atk: 81, def: 60, spd: 97, moves: ["Quick Attack", "Bite", "Body Slam", "Slash"], evolvesTo: null, evolveLevel: null },
  Pidgey: { type: "Normal", hp: 40, atk: 45, def: 40, spd: 56, moves: ["Tackle", "Quick Attack", "Slash", "Body Slam"], evolvesTo: "Pidgeotto", evolveLevel: 18 },
  Pidgeotto: { type: "Normal", hp: 63, atk: 60, def: 55, spd: 71, moves: ["Quick Attack", "Slash", "Body Slam", "Bite"], evolvesTo: "Pidgeot", evolveLevel: 36 },
  Pidgeot: { type: "Normal", hp: 83, atk: 80, def: 75, spd: 101, moves: ["Quick Attack", "Slash", "Body Slam", "Bite"], evolvesTo: null, evolveLevel: null },
};

const ROUTES = {
  "Pallet Town": {
    description: "A quiet town where your adventure begins.",
    wild: [],
    wildLevels: [0, 0],
    connections: ["Route 1"],
    hasPokecenter: true,
    hasShop: true,
    trainers: [],
  },
  "Route 1": {
    description: "A grassy path connecting Pallet Town and Viridian City.",
    wild: ["Rattata", "Pidgey", "Eevee"],
    wildLevels: [3, 6],
    connections: ["Pallet Town", "Viridian City"],
    hasPokecenter: false,
    hasShop: false,
    trainers: [
      { name: "Youngster Joey", pokemon: [["Rattata", 5]], defeated: false },
    ],
  },
  "Viridian City": {
    description: "A city surrounded by greenery with a Pokemon Gym.",
    wild: [],
    wildLevels: [0, 0],
    connections: ["Route 1", "Route 2"],
    hasPokecenter: true,
    hasShop: true,
    trainers: [],
  },
  "Route 2": {
    description: "A forested route with stronger wild Pokemon.",
    wild: ["Oddish", "Geodude", "Pikachu", "Vulpix"],
    wildLevels: [6, 10],
    connections: ["Viridian City", "Pewter City"],
    hasPokecenter: false,
    hasShop: false,
    trainers: [
      { name: "Bug Catcher Rick", pokemon: [["Oddish", 8]], defeated: false },
      { name: "Hiker Dan", pokemon: [["Geodude", 9], ["Geodude", 7]], defeated: false },
    ],
  },
  "Pewter City": {
    description: "A rocky city home to the first Gym Leader.",
    wild: [],
    wildLevels: [0, 0],
    connections: ["Route 2", "Route 3"],
    hasPokecenter: true,
    hasShop: true,
    trainers: [
      { name: "Gym Leader Brock", pokemon: [["Geodude", 12], ["Graveler", 14]], defeated: false },
    ],
  },
  "Route 3": {
    description: "A winding mountain path with diverse Pokemon.",
    wild: ["Vulpix", "Psyduck", "Seel", "Pikachu", "Geodude"],
    wildLevels: [10, 15],
    connections: ["Pewter City", "Cerulean City"],
    hasPokecenter: false,
    hasShop: false,
    trainers: [
      { name: "Lass Haley", pokemon: [["Vulpix", 12], ["Oddish", 11]], defeated: false },
      { name: "Youngster Ben", pokemon: [["Squirtle", 13]], defeated: false },
    ],
  },
  "Cerulean City": {
    description: "A beautiful city by the sea. Home of the second Gym Leader.",
    wild: [],
    wildLevels: [0, 0],
    connections: ["Route 3", "Route 4"],
    hasPokecenter: true,
    hasShop: true,
    trainers: [
      { name: "Gym Leader Misty", pokemon: [["Psyduck", 18], ["Golduck", 21]], defeated: false },
    ],
  },
  "Route 4": {
    description: "The final route, with powerful wild Pokemon.",
    wild: ["Charmeleon", "Wartortle", "Ivysaur", "Raichu", "Graveler"],
    wildLevels: [18, 25],
    connections: ["Cerulean City", "Vermilion City"],
    hasPokecenter: false,
    hasShop: false,
    trainers: [
      { name: "Ace Trainer Chloe", pokemon: [["Ninetales", 24], ["Raichu", 25]], defeated: false },
      { name: "Ace Trainer Kyle", pokemon: [["Blastoise", 26]], defeated: false },
    ],
  },
  "Vermilion City": {
    description: "A bustling port city. Home of the third Gym Leader!",
    wild: [],
    wildLevels: [0, 0],
    connections: ["Route 4"],
    hasPokecenter: true,
    hasShop: true,
    trainers: [
      { name: "Gym Leader Lt. Surge", pokemon: [["Raichu", 28], ["Pikachu", 25], ["Raichu", 30]], defeated: false },
    ],
  },
};

// --- Helpers ---

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function slowPrint(text, delay = 15) {
  for (const char of text) {
    process.stdout.write(char);
    await sleep(delay);
  }
  console.log();
}

function printSeparator() {
  console.log("=".repeat(50));
}

async function getChoice(prompt, options) {
  while (true) {
    console.log(`\n${prompt}`);
    for (let i = 0; i < options.length; i++) {
      console.log(`  ${i + 1}. ${options[i]}`);
    }
    const answer = (await ask("\n> ")).trim();
    const idx = parseInt(answer, 10) - 1;
    if (idx >= 0 && idx < options.length) return idx;
    console.log("Invalid choice. Try again.");
  }
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min, max) {
  return Math.random() * (max - min) + min;
}

function getTypeEffectiveness(atkType, defType) {
  const info = TYPES[atkType];
  if (!info) return 1.0;
  if (info.strong.includes(defType)) return 2.0;
  if (info.weak.includes(defType)) return 0.5;
  return 1.0;
}

// --- Pokemon class ---

class Pokemon {
  constructor(name, level) {
    const data = POKEMON_DB[name];
    if (!data) throw new Error(`Unknown Pokemon: ${name}`);
    this.name = name;
    this.type = data.type;
    this.level = level;
    this.baseHp = data.hp;
    this.baseAtk = data.atk;
    this.baseDef = data.def;
    this.baseSpd = data.spd;
    this.moves = [...data.moves];
    this.evolvesTo = data.evolvesTo;
    this.evolveLevel = data.evolveLevel;
    this.xp = 0;
    this.xpToNext = this.level * 25;
    this._calcStats();
    this.currentHp = this.maxHp;
  }

  _calcStats() {
    this.maxHp = Math.floor((this.baseHp * 2 * this.level) / 100) + this.level + 10;
    this.atk = Math.floor((this.baseAtk * 2 * this.level) / 100) + 5;
    this.defense = Math.floor((this.baseDef * 2 * this.level) / 100) + 5;
    this.speed = Math.floor((this.baseSpd * 2 * this.level) / 100) + 5;
  }

  isFainted() {
    return this.currentHp <= 0;
  }

  heal() {
    this.currentHp = this.maxHp;
  }

  hpBar(width = 20) {
    const filled = Math.max(0, Math.round((width * this.currentHp) / this.maxHp));
    const bar = "#".repeat(filled) + "-".repeat(width - filled);
    return `[${bar}] ${this.currentHp}/${this.maxHp}`;
  }

  gainXp(amount) {
    const events = [];
    this.xp += amount;
    events.push(`${this.name} gained ${amount} XP!`);
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level++;
      const oldHp = this.maxHp;
      this._calcStats();
      this.currentHp += this.maxHp - oldHp;
      this.xpToNext = this.level * 25;
      events.push(`${this.name} grew to level ${this.level}!`);
      if (this.evolvesTo && this.level >= this.evolveLevel) {
        events.push(`What? ${this.name} is evolving!`);
        const oldName = this.name;
        this.name = this.evolvesTo;
        const newData = POKEMON_DB[this.name];
        this.type = newData.type;
        this.baseHp = newData.hp;
        this.baseAtk = newData.atk;
        this.baseDef = newData.def;
        this.baseSpd = newData.spd;
        this.moves = [...newData.moves];
        this.evolvesTo = newData.evolvesTo;
        this.evolveLevel = newData.evolveLevel;
        const oldMax = this.maxHp;
        this._calcStats();
        this.currentHp += this.maxHp - oldMax;
        events.push(`${oldName} evolved into ${this.name}!`);
      }
    }
    return events;
  }

  toString() {
    return `${this.name} (Lv.${this.level} ${this.type}) ${this.hpBar()}`;
  }
}

// --- Battle helpers ---

function calcDamage(attacker, defender, moveName) {
  const move = MOVES_DB[moveName] || MOVES_DB["Tackle"];
  if (randInt(1, 100) > move.acc) return { damage: 0, missed: true, effectiveness: 1, crit: false };
  const effectiveness = getTypeEffectiveness(move.type, defender.type);
  const crit = Math.random() < 0.0625 ? 1.5 : 1.0;
  let damage = Math.floor(
    ((2 * attacker.level / 5 + 2) * move.power * attacker.atk / defender.defense / 50 + 2) *
    effectiveness * crit * randFloat(0.85, 1.0)
  );
  damage = Math.max(1, damage);
  return { damage, missed: false, effectiveness, crit: crit > 1 };
}

async function doAttack(attacker, defender, moveName) {
  const move = MOVES_DB[moveName] || MOVES_DB["Tackle"];
  await slowPrint(`${attacker.name} used ${moveName}!`);
  const result = calcDamage(attacker, defender, moveName);
  if (result.missed) {
    await slowPrint("It missed!");
    return;
  }
  if (result.effectiveness > 1) await slowPrint("It's super effective!");
  else if (result.effectiveness < 1) await slowPrint("It's not very effective...");
  if (result.crit) await slowPrint("A critical hit!");
  defender.currentHp = Math.max(0, defender.currentHp - result.damage);
  await slowPrint(`${defender.name} took ${result.damage} damage!`);
}

function aiChooseMove(pokemon, target) {
  let bestMove = pokemon.moves[0];
  let bestScore = -1;
  for (const move of pokemon.moves) {
    const m = MOVES_DB[move];
    if (!m) continue;
    const eff = getTypeEffectiveness(m.type, target.type);
    const score = m.power * eff * (m.acc / 100);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove;
}

// --- Game ---

class Game {
  constructor() {
    this.playerName = "";
    this.team = [];
    this.pokedex = new Set();
    this.pokeballs = 10;
    this.potions = 5;
    this.money = 1000;
    this.currentLocation = "Pallet Town";
    this.badges = [];
    this.gymLeaders = { Brock: false, Misty: false, "Lt. Surge": false };
  }

  async start() {
    printSeparator();
    await slowPrint("Welcome to the world of Pokemon!");
    await slowPrint("I'm Professor Oak. What's your name?");
    this.playerName = (await ask("\n> ")).trim() || "Ash";
    await slowPrint(`Welcome, ${this.playerName}! It's time to choose your first Pokemon!`);

    const starters = ["Charmander", "Squirtle", "Bulbasaur"];
    const starterInfo = [
      "Charmander (Fire) - A feisty fire lizard",
      "Squirtle (Water) - A cool water turtle",
      "Bulbasaur (Grass) - A sturdy grass dinosaur",
    ];
    const choice = await getChoice("Choose your starter Pokemon:", starterInfo);
    const starter = new Pokemon(starters[choice], 5);
    this.team.push(starter);
    this.pokedex.add(starter.name);
    await slowPrint(`You chose ${starter.name}! Take good care of it!`);
    printSeparator();

    await this.gameLoop();
  }

  async gameLoop() {
    while (true) {
      const loc = ROUTES[this.currentLocation];
      console.log(`\n${"=".repeat(50)}`);
      console.log(`  ${this.currentLocation}`);
      console.log(`  ${loc.description}`);
      console.log(`  Badges: ${this.badges.length}  |  Team: ${this.team.length}  |  Pokeballs: ${this.pokeballs}`);
      console.log("=".repeat(50));

      const options = ["Explore"];
      if (loc.wild.length > 0) options.push("Search for Wild Pokemon");
      const undefeated = loc.trainers.filter((t) => !t.defeated);
      if (undefeated.length > 0) options.push("Battle Trainers");
      if (loc.hasPokecenter) options.push("Pokemon Center");
      if (loc.hasShop) options.push("Poke Mart");
      options.push("Travel", "View Team", "View Pokedex", "Quit");

      const choice = await getChoice("What would you like to do?", options);
      const action = options[choice];

      if (action === "Explore") await this.explore();
      else if (action === "Search for Wild Pokemon") await this.wildEncounter();
      else if (action === "Battle Trainers") await this.trainerBattle();
      else if (action === "Pokemon Center") await this.pokecenter();
      else if (action === "Poke Mart") await this.pokemart();
      else if (action === "Travel") await this.travel();
      else if (action === "View Team") this.viewTeam();
      else if (action === "View Pokedex") this.viewPokedex();
      else if (action === "Quit") {
        await slowPrint(`Thanks for playing, ${this.playerName}! See you next time!`);
        rl.close();
        return;
      }
    }
  }

  async explore() {
    const loc = ROUTES[this.currentLocation];
    await slowPrint(`You look around ${this.currentLocation}...`);
    if (loc.wild.length > 0) await slowPrint(`Wild Pokemon in the area: ${loc.wild.join(", ")}`);
    const undefeated = loc.trainers.filter((t) => !t.defeated);
    const defeated = loc.trainers.filter((t) => t.defeated);
    if (undefeated.length > 0) await slowPrint(`Trainers looking for a battle: ${undefeated.map((t) => t.name).join(", ")}`);
    if (defeated.length > 0) await slowPrint(`Defeated trainers: ${defeated.map((t) => t.name).join(", ")}`);
    if (loc.hasPokecenter) await slowPrint("There's a Pokemon Center here.");
    if (loc.hasShop) await slowPrint("There's a Poke Mart here.");
    await slowPrint(`You can travel to: ${loc.connections.join(", ")}`);
  }

  hasAlivePokemon() {
    return this.team.some((p) => !p.isFainted());
  }

  healAll() {
    for (const p of this.team) p.heal();
  }

  async wildEncounter() {
    if (!this.hasAlivePokemon()) {
      await slowPrint("All your Pokemon have fainted! Visit a Pokemon Center first.");
      return;
    }
    const loc = ROUTES[this.currentLocation];
    const wildName = loc.wild[randInt(0, loc.wild.length - 1)];
    if (!POKEMON_DB[wildName]) {
      await slowPrint("The grass rustled, but nothing appeared...");
      return;
    }
    const level = randInt(loc.wildLevels[0], loc.wildLevels[1]);
    const wild = new Pokemon(wildName, level);
    this.pokedex.add(wildName);

    await this.wildBattle(wild);
  }

  async wildBattle(wild) {
    let playerPokemon = this.team.find((p) => !p.isFainted());
    if (!playerPokemon) return;

    printSeparator();
    await slowPrint(`A wild ${wild.name} (Lv.${wild.level}) appeared!`);
    await slowPrint(`Go, ${playerPokemon.name}!`);
    printSeparator();

    while (true) {
      if (playerPokemon.isFainted()) {
        playerPokemon = this.team.find((p) => !p.isFainted());
        if (!playerPokemon) {
          await slowPrint("All your Pokemon have fainted!");
          return;
        }
        await slowPrint(`Go, ${playerPokemon.name}!`);
      }

      if (wild.isFainted()) {
        await slowPrint(`Wild ${wild.name} fainted!`);
        const xp = wild.level * 8;
        for (const event of playerPokemon.gainXp(xp)) await slowPrint(event);
        return;
      }

      console.log(`\n  Wild:  ${wild}`);
      console.log(`  Yours: ${playerPokemon}`);

      const options = ["Fight", "Catch", "Pokemon", "Run"];
      const choice = await getChoice("What will you do?", options);
      const action = options[choice];

      if (action === "Fight") {
        const moveDisplay = playerPokemon.moves.map((m) => {
          const md = MOVES_DB[m];
          return md ? `${m} (${md.type} Pow:${md.power} Acc:${md.acc})` : m;
        });
        moveDisplay.push("Back");
        const mc = await getChoice("Choose a move:", moveDisplay);
        if (mc === playerPokemon.moves.length) continue;
        const chosenMove = playerPokemon.moves[mc];

        if (playerPokemon.speed >= wild.speed) {
          await doAttack(playerPokemon, wild, chosenMove);
          if (wild.isFainted()) continue;
          await doAttack(wild, playerPokemon, aiChooseMove(wild, playerPokemon));
        } else {
          await doAttack(wild, playerPokemon, aiChooseMove(wild, playerPokemon));
          if (playerPokemon.isFainted()) {
            await slowPrint(`${playerPokemon.name} fainted!`);
            continue;
          }
          await doAttack(playerPokemon, wild, chosenMove);
        }
        if (playerPokemon.isFainted()) await slowPrint(`${playerPokemon.name} fainted!`);
      } else if (action === "Catch") {
        if (this.pokeballs <= 0) {
          await slowPrint("You don't have any Poke Balls!");
          continue;
        }
        this.pokeballs--;
        await slowPrint(`You threw a Poke Ball! (${this.pokeballs} remaining)`);
        const hpRatio = wild.currentHp / wild.maxHp;
        const catchRate = Math.max(0.1, 1.0 - hpRatio * 0.7) * (wild.level > 20 ? 0.8 : 1.0);
        await sleep(500);
        await slowPrint("...");
        await sleep(500);
        if (Math.random() < catchRate) {
          await slowPrint(`Gotcha! ${wild.name} was caught!`);
          this.pokedex.add(wild.name);
          if (this.team.length < 6) {
            this.team.push(wild);
            await slowPrint(`${wild.name} was added to your team!`);
          } else {
            await slowPrint(`Your team is full! ${wild.name} was released.`);
          }
          return;
        } else {
          await slowPrint("Oh no! It broke free!");
          await doAttack(wild, playerPokemon, aiChooseMove(wild, playerPokemon));
          if (playerPokemon.isFainted()) await slowPrint(`${playerPokemon.name} fainted!`);
        }
      } else if (action === "Pokemon") {
        const alive = this.team
          .map((p, i) => [i, p])
          .filter(([, p]) => !p.isFainted() && p !== playerPokemon);
        if (alive.length === 0) {
          await slowPrint("No other Pokemon to switch to!");
          continue;
        }
        const opts = alive.map(([, p]) => p.toString());
        opts.push("Back");
        const c = await getChoice("Switch to which Pokemon?", opts);
        if (c === alive.length) continue;
        const old = playerPokemon;
        playerPokemon = alive[c][1];
        await slowPrint(`Come back, ${old.name}!`);
        await slowPrint(`Go, ${playerPokemon.name}!`);
        await doAttack(wild, playerPokemon, aiChooseMove(wild, playerPokemon));
        if (playerPokemon.isFainted()) await slowPrint(`${playerPokemon.name} fainted!`);
      } else if (action === "Run") {
        if (Math.random() < 0.7) {
          await slowPrint("Got away safely!");
          return;
        }
        await slowPrint("Can't escape!");
        await doAttack(wild, playerPokemon, aiChooseMove(wild, playerPokemon));
        if (playerPokemon.isFainted()) await slowPrint(`${playerPokemon.name} fainted!`);
      }
    }
  }

  async trainerBattle() {
    if (!this.hasAlivePokemon()) {
      await slowPrint("All your Pokemon have fainted! Visit a Pokemon Center first.");
      return;
    }
    const loc = ROUTES[this.currentLocation];
    const undefeated = loc.trainers.filter((t) => !t.defeated);
    if (undefeated.length === 0) {
      await slowPrint("No trainers to battle here.");
      return;
    }
    const names = undefeated.map((t) => t.name);
    names.push("Back");
    const choice = await getChoice("Choose a trainer to battle:", names);
    if (choice === undefeated.length) return;

    const trainer = undefeated[choice];
    const enemyTeam = trainer.pokemon.map(([name, level]) => new Pokemon(name, level));

    printSeparator();
    await slowPrint(`${trainer.name} wants to battle!`);

    let playerPokemon = this.team.find((p) => !p.isFainted());
    let enemyIndex = 0;
    let enemyPokemon = enemyTeam[enemyIndex];

    await slowPrint(`${trainer.name} sent out ${enemyPokemon.name} (Lv.${enemyPokemon.level})!`);
    await slowPrint(`Go, ${playerPokemon.name}!`);
    printSeparator();

    while (true) {
      if (playerPokemon.isFainted()) {
        playerPokemon = this.team.find((p) => !p.isFainted());
        if (!playerPokemon) {
          await slowPrint("All your Pokemon have fainted!");
          await slowPrint(`You lost to ${trainer.name}...`);
          await slowPrint("You blacked out and returned to the nearest Pokemon Center.");
          this.healAll();
          return;
        }
        await slowPrint(`Go, ${playerPokemon.name}!`);
      }

      if (enemyPokemon.isFainted()) {
        await slowPrint(`Enemy ${enemyPokemon.name} fainted!`);
        const xp = Math.floor(enemyPokemon.level * 8 * 1.5);
        for (const event of playerPokemon.gainXp(xp)) await slowPrint(event);
        enemyIndex++;
        if (enemyIndex >= enemyTeam.length) {
          // Won!
          trainer.defeated = true;
          const prize = trainer.pokemon.reduce((sum, [, lvl]) => sum + lvl * 20, 0);
          this.money += prize;
          await slowPrint(`You defeated ${trainer.name}!`);
          await slowPrint(`You received $${prize} prize money!`);

          for (const leader of Object.keys(this.gymLeaders)) {
            if (trainer.name.includes(leader) && !this.gymLeaders[leader]) {
              this.gymLeaders[leader] = true;
              this.badges.push(leader);
              await slowPrint(`\n*** You earned the ${leader} Badge! ***`);
              await slowPrint(`You now have ${this.badges.length} badge(s)!`);
              if (this.badges.length === 3) {
                console.log("\n" + "=".repeat(50));
                await slowPrint("CONGRATULATIONS! You've collected all 3 badges!");
                await slowPrint("You are the Pokemon League Champion!");
                console.log("=".repeat(50));
              }
            }
          }
          return;
        }
        enemyPokemon = enemyTeam[enemyIndex];
        await slowPrint(`${trainer.name} sent out ${enemyPokemon.name} (Lv.${enemyPokemon.level})!`);
        continue;
      }

      console.log(`\n  Enemy: ${enemyPokemon}`);
      console.log(`  Yours: ${playerPokemon}`);

      const options = ["Fight", "Pokemon"];
      const choice = await getChoice("What will you do?", options);
      const action = options[choice];

      if (action === "Fight") {
        const moveDisplay = playerPokemon.moves.map((m) => {
          const md = MOVES_DB[m];
          return md ? `${m} (${md.type} Pow:${md.power} Acc:${md.acc})` : m;
        });
        moveDisplay.push("Back");
        const mc = await getChoice("Choose a move:", moveDisplay);
        if (mc === playerPokemon.moves.length) continue;
        const chosenMove = playerPokemon.moves[mc];
        const enemyMove = aiChooseMove(enemyPokemon, playerPokemon);

        if (playerPokemon.speed >= enemyPokemon.speed) {
          await doAttack(playerPokemon, enemyPokemon, chosenMove);
          if (enemyPokemon.isFainted()) continue;
          await doAttack(enemyPokemon, playerPokemon, enemyMove);
        } else {
          await doAttack(enemyPokemon, playerPokemon, enemyMove);
          if (playerPokemon.isFainted()) {
            await slowPrint(`${playerPokemon.name} fainted!`);
            continue;
          }
          await doAttack(playerPokemon, enemyPokemon, chosenMove);
        }
        if (playerPokemon.isFainted()) await slowPrint(`${playerPokemon.name} fainted!`);
      } else if (action === "Pokemon") {
        const alive = this.team
          .map((p, i) => [i, p])
          .filter(([, p]) => !p.isFainted() && p !== playerPokemon);
        if (alive.length === 0) {
          await slowPrint("No other Pokemon to switch to!");
          continue;
        }
        const opts = alive.map(([, p]) => p.toString());
        opts.push("Back");
        const c = await getChoice("Switch to which Pokemon?", opts);
        if (c === alive.length) continue;
        const old = playerPokemon;
        playerPokemon = alive[c][1];
        await slowPrint(`Come back, ${old.name}!`);
        await slowPrint(`Go, ${playerPokemon.name}!`);
        await doAttack(enemyPokemon, playerPokemon, aiChooseMove(enemyPokemon, playerPokemon));
        if (playerPokemon.isFainted()) await slowPrint(`${playerPokemon.name} fainted!`);
      }
    }
  }

  async pokecenter() {
    await slowPrint("Welcome to the Pokemon Center!");
    await slowPrint("We'll restore your Pokemon to full health.");
    this.healAll();
    await slowPrint("Your Pokemon are fully healed!");
    await slowPrint("Come back any time!");
  }

  async pokemart() {
    while (true) {
      await slowPrint(`\nWelcome to the Poke Mart! You have $${this.money}.`);
      const items = [
        `Poke Ball ($200) - You have ${this.pokeballs}`,
        `Potion ($100) - You have ${this.potions}`,
        "Use Potion on a Pokemon",
        "Back",
      ];
      const choice = await getChoice("What would you like?", items);
      if (choice === 0) {
        if (this.money >= 200) {
          this.money -= 200;
          this.pokeballs++;
          await slowPrint(`You bought a Poke Ball! (${this.pokeballs} total)`);
        } else {
          await slowPrint("You don't have enough money!");
        }
      } else if (choice === 1) {
        if (this.money >= 100) {
          this.money -= 100;
          this.potions++;
          await slowPrint(`You bought a Potion! (${this.potions} total)`);
        } else {
          await slowPrint("You don't have enough money!");
        }
      } else if (choice === 2) {
        await this.usePotion();
      } else {
        break;
      }
    }
  }

  async usePotion() {
    if (this.potions <= 0) {
      await slowPrint("You don't have any Potions!");
      return;
    }
    const hurt = this.team
      .map((p, i) => [i, p])
      .filter(([, p]) => p.currentHp < p.maxHp && !p.isFainted());
    if (hurt.length === 0) {
      await slowPrint("No Pokemon need healing!");
      return;
    }
    const opts = hurt.map(([, p]) => `${p.name} ${p.hpBar()}`);
    opts.push("Back");
    const c = await getChoice("Use Potion on which Pokemon?", opts);
    if (c === hurt.length) return;
    const pokemon = hurt[c][1];
    pokemon.currentHp = Math.min(pokemon.maxHp, pokemon.currentHp + 50);
    this.potions--;
    await slowPrint(`${pokemon.name} was healed! ${pokemon.hpBar()}`);
  }

  async travel() {
    const loc = ROUTES[this.currentLocation];
    const options = [...loc.connections, "Stay here"];
    const choice = await getChoice("Where would you like to go?", options);
    if (choice < loc.connections.length) {
      const dest = loc.connections[choice];
      await slowPrint(`Traveling to ${dest}...`);
      this.currentLocation = dest;
    }
  }

  viewTeam() {
    printSeparator();
    console.log(`  ${this.playerName}'s Team (${this.team.length}/6)`);
    printSeparator();
    for (let i = 0; i < this.team.length; i++) {
      const p = this.team[i];
      const status = p.isFainted() ? "FNT" : "OK";
      console.log(`  ${i + 1}. ${p.name} (Lv.${p.level} ${p.type}) [${status}]`);
      console.log(`     HP: ${p.hpBar()}`);
      console.log(`     ATK: ${p.atk}  DEF: ${p.defense}  SPD: ${p.speed}`);
      console.log(`     XP: ${p.xp}/${p.xpToNext}`);
      console.log(`     Moves: ${p.moves.join(", ")}`);
      if (p.evolvesTo) console.log(`     Evolves to ${p.evolvesTo} at Lv.${p.evolveLevel}`);
    }
    printSeparator();
  }

  viewPokedex() {
    printSeparator();
    console.log(`  Pokedex: ${this.pokedex.size}/${Object.keys(POKEMON_DB).length} seen`);
    printSeparator();
    for (const name of [...this.pokedex].sort()) {
      const data = POKEMON_DB[name];
      console.log(`  ${name} (${data.type})`);
    }
    printSeparator();
  }
}

// --- Main ---

try {
  const game = new Game();
  await game.start();
} catch (e) {
  if (e.code !== "ERR_USE_AFTER_CLOSE") {
    console.log("\nThanks for playing! Goodbye!");
  }
}
process.exit(0);
