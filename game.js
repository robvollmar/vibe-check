/**
 * ============================================================================
 * ELEANOR'S BIRTHDAY QUEST — 8-BIT ENGINE, AUDIO SYNTH & MINI-GAMES
 * ============================================================================
 * Zero-dependency HTML5 Canvas + Web Audio API game.
 * Reads all text/content from window.GAME_DATA (dialogue.js).
 */

(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const W = 640;
  const H = 480;
  const DATA = window.GAME_DATA;

  // ==========================================================================
  // 1. PROCEDURAL WEB AUDIO ENGINE
  // ==========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.unlocked = false;
    }

    unlock() {
      if (this.unlocked) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      this.unlocked = true;
    }

    toggleMute() {
      this.muted = !this.muted;
    }

    playTone(freq, duration, type = "square", volume = 0.08, slideTo = null, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    blip(voice = "narrator") {
      const profiles = {
        narrator: { freq: 440, type: "square", dur: 0.035 },
        eleanor: { freq: 580, type: "triangle", dur: 0.04 },
        dad: { freq: 190, type: "sawtooth", dur: 0.045 },
        mom: { freq: 370, type: "square", dur: 0.04 },
        liliana: { freq: 660, type: "square", dur: 0.035 }
      };
      const p = profiles[voice] || profiles.narrator;
      const jitter = (Math.random() - 0.5) * 30;
      this.playTone(p.freq + jitter, p.dur, p.type, 0.05);
    }

    menuTick() {
      this.playTone(520, 0.04, "square", 0.06);
    }

    menuConfirm() {
      this.playTone(660, 0.06, "square", 0.07);
      this.playTone(880, 0.08, "square", 0.07, null, 0.05);
    }

    encounterFlash() {
      this.playTone(300, 0.08, "sawtooth", 0.09, 120);
      this.playTone(420, 0.08, "square", 0.09, 200, 0.1);
      this.playTone(540, 0.12, "square", 0.09, 880, 0.2);
    }

    bark() {
      this.playTone(170, 0.07, "sawtooth", 0.24, 85);
      this.playTone(110, 0.08, "triangle", 0.2, 65);
      setTimeout(() => {
        this.playTone(190, 0.08, "sawtooth", 0.24, 90);
        this.playTone(120, 0.09, "triangle", 0.2, 70);
      }, 130);
    }
    whoosh() {
      this.playTone(340, 0.09, "triangle", 0.05, 140);
    }

    hit() {
      this.playTone(150, 0.14, "sawtooth", 0.1, 60);
    }

    heal() {
      this.playTone(523, 0.08, "triangle", 0.07, 659, 0);
      this.playTone(659, 0.12, "triangle", 0.07, 784, 0.07);
    }

    vibeChime(level) {
      const base = 440 + level * 110;
      this.playTone(base, 0.1, "square", 0.07, null, 0);
      this.playTone(base * 1.25, 0.1, "square", 0.07, null, 0.09);
      this.playTone(base * 1.5, 0.18, "square", 0.08, null, 0.18);
    }

    playBandLabLoop() {
      // 4-second catchy 8-bit synth arpeggio
      const pattern = [262, 330, 392, 523, 392, 330, 294, 349, 440, 587, 440, 349, 262, 330, 392, 523];
      pattern.forEach((freq, i) => {
        this.playTone(freq, 0.18, "square", 0.05, null, i * 0.22);
        if (i % 4 === 0) {
          this.playTone(freq * 0.5, 0.35, "triangle", 0.06, null, i * 0.22);
        }
      });
    }

    playBirthdayFanfare() {
      const notes = [
        [262, 0.18], [262, 0.18], [294, 0.35], [262, 0.35], [349, 0.35], [330, 0.6],
        [262, 0.18], [262, 0.18], [294, 0.35], [262, 0.35], [392, 0.35], [349, 0.6],
        [262, 0.18], [262, 0.18], [523, 0.35], [440, 0.35], [349, 0.35], [330, 0.35], [294, 0.5],
        [466, 0.18], [466, 0.18], [440, 0.35], [349, 0.35], [392, 0.35], [349, 0.7]
      ];
      let t = 0.1;
      for (const [freq, dur] of notes) {
        this.playTone(freq, dur * 0.9, "square", 0.07, null, t);
        this.playTone(freq * 0.5, dur * 0.9, "triangle", 0.05, null, t);
        t += dur;
      }
    }
  }

  const sfx = new SoundEngine();

  // ==========================================================================
  // 2. PROCEDURAL 8-BIT SPRITE MATRICES
  // ==========================================================================
  const PALETTE = {
    ".": null,
    "K": "#12101a", // deep outline
    "W": "#ffffff",
    "S": "#f8cca4", // skin mid
    "s": "#dfa276", // skin shadow
    "h": "#ffe2c6", // skin highlight
    "H": "#422718", // mom hair mid
    "E": "#26150c", // mom hair shadow
    "e": "#68412b", // mom hair highlight
    "N": "#944b18", // eleanor hair mid
    "n": "#5e2b09", // eleanor hair shadow
    "a": "#be6e32", // eleanor hair highlight
    "B": "#2f548c", // denim mid
    "b": "#1c365e", // denim shadow
    "v": "#4a76b8", // denim highlight
    "P": "#e84a7f",
    "Y": "#ffd447",
    "R": "#e63946",
    "G": "#4caf50",
    "C": "#62dfdf", // liliana cyan mid
    "c": "#38a4a4", // liliana cyan shadow
    "q": "#9ef5f5", // liliana cyan highlight
    "M": "#9e62ea", // mom purple mid
    "m": "#6f3bb3", // mom purple shadow
    "p": "#c292ff", // mom purple highlight
    "O": "#f78814", // dad orange/beard
    "T": "#8f5626", // dad tan/brown mid
    "t": "#5e3615", // dad tan/brown shadow
    "L": "#e2e2f0", // light shirt mid
    "l": "#b2b2c8", // light shirt shadow
    "D": "#bc9456", // liliana hair mid
    "d": "#876532", // liliana hair shadow
    "y": "#dec084", // liliana hair highlight
    "k": "#32323c", // dachshund charcoal mid
    "g": "#525260"  // dachshund highlight
  };

  function drawSprite(matrix, x, y, scale = 3, flipX = false) {
    for (let r = 0; r < matrix.length; r++) {
      const row = matrix[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        const color = PALETTE[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        const drawCol = flipX ? (row.length - 1 - c) : c;
        ctx.fillRect(Math.floor(x + drawCol * scale), Math.floor(y + r * scale), scale, scale);
      }
    }
  }

  const SPRITES = {
    eleanor: [
      "......KKKKKK......",
      "....KKNaaaNNKK....",
      "...KNaaaaaaaNNK...",
      "..KNaaNNNNNNnnNK..",
      "..KNNSSSSSSSSnNK..",
      ".KNNSShSSSShsSnNK.",
      ".KNnSSKSSSSKSSnNK.",
      ".KNNSSKSSSSKSSnNK.",
      ".KNNSSSSSSSSSSnNK.",
      "..KNnsSSssSSsnNK..",
      "...KKnssssssnKK...",
      "....KNLLLLLLNK....",
      "...KNNLLLLLLNNK...",
      "...KNKLLLLLLKNK...",
      "...K.KLlLLlLK.K...",
      ".....KLLLLLLK.....",
      ".....KLLllLLK.....",
      "......KBBBBK......",
      ".....KBBvvBBK.....",
      ".....KBBbbBBK.....",
      ".....KBB..BBK.....",
      ".....KBb..bBK.....",
      ".....KBB..BBK.....",
      ".....KBB..BBK.....",
      ".....KKK..KKK....."
    ],
    dachshund: [
      "....KKK...........",
      "...KgkKK..........",
      "..KWkKKKK.........",
      ".KggKKKKKK........",
      "KTTKKKKKKKKKKKKK..",
      ".KKTkkkkkkkRRkkkK.",
      "..KKTTTTkkkRRkkkkK",
      "...KTTkkkkkkkkkkk.",
      "...KTK.....KTK....",
      "...KTK.....KTK....",
      "...KKK.....KKK...."
    ],
    dad: [
      ".....KKKKKKKK.....",
      "...KKSSSSSSSSKK...",
      "..KTTShSSSShSTTK..",
      "..KTTSKSSSSKSTTK..",
      "..KTTSKSSSSKSTTK..",
      "..KTTOLLLLLLOTTK..",
      "..KTTOOLllLOOTTK..",
      "...KKTTssssTTKK...",
      "...KBBBBBBBBBBK...",
      "..KSBBvvvvvvBBSK..",
      "..KSBBBBbbbbBBSK..",
      "..KsBBBBBBBBBBsK..",
      "...KBBBBbbbbBBK...",
      "....KTTTTTTTTK....",
      "....KTTtTTtTTK....",
      "....KTTT..TTTK....",
      "....KTTt..tTTK....",
      "....KTTT..TTTK....",
      "....KTTT..TTTK....",
      "....KKKK..KKKK...."
    ],
    mom: [
      ".....KKKKKKKK.....",
      "...KKHeeHHeeHKK...",
      "..KHHeeHHHHeeHHK..",
      ".KHHehSSSSSSheHHK.",
      ".KHHSKSSSSSSKSHHK.",
      ".KHHSKSSSSSSKSHHK.",
      ".KHHSSSSSSSSSSHHK.",
      ".KHEHssSSSSssHEHK.",
      ".KHEKMMMMMMMMKEHK.",
      ".KHEMpMMMMMMpMEHK.",
      ".KSMMMMMMMMMMMMSK.",
      ".KsMMMmMMMMmMMMsK.",
      "..KKMMMMMMMMMMKK..",
      "....KBBBBBBBBK....",
      "....KBBvvvvBBK....",
      "....KBBb..bBBK....",
      "....KBBB..BBBK....",
      "....KBBB..BBBK....",
      "....KBBb..bBBK....",
      "....KKKK..KKKK...."
    ],
    liliana: [
      ".....KKKKKKKK.....",
      "...KKDyyDDyyDKK...",
      "..KDDyyDDDDyyDDK..",
      ".KDDySSSSSSSSyDDK.",
      ".KDDSKSSSSSSKSDDK.",
      ".KDDSKSSSSSSKSDDK.",
      ".KDDSSSSSSSSSSDDK.",
      "..KDDssSSSSssDDK..",
      "..KDDCCCCCCCCDDK..",
      ".KDDqCCCCCCCCqDDK.",
      ".KD.CCcCCCCcCC.DK.",
      "..KSCCCCCCCCCCSK..",
      "...KKCCCCCCCCKK...",
      "....KBBBBBBBBK....",
      "....KBBvvvvBBK....",
      "....KBBB..BBBK....",
      "....KBBb..bBBK....",
      "....KKKK..KKKK...."
    ],
    pancreas: [
      "..PPPPPP..",
      ".PPYYYYPP.",
      "PPYYYYYYPP",
      "PYYYYYYYYP",
      ".PPPYYYYPP",
      "...PPPPPP."
    ],
    watermelon: [
      "...GGGGGGGG...",
      ".GGGGGGGGGGGG.",
      "GGKGGGKGGGKGGG",
      "GGGGGGGGGGGGGG",
      "GGKGGGKGGGKGGG",
      ".GGGGGGGGGGGG.",
      "...GGGGGGGG..."
    ],
    nicholas: [
      "..TT....TT..",
      ".TTTTTTTTTT.",
      ".TTKTTTTKTT.",
      ".TTTTTTTTTT.",
      "..TTTKKTTT..",
      "..TTTTTTTT..",
      ".TTTTTTTTTT.",
      "..TT....TT..",
      "..KK....KK.."
    ],
    heart: [
      ".RR..RR.",
      "RRRRRRRR",
      "RRRRRRRR",
      ".RRRRRR.",
      "..RRRR..",
      "...RR..."
    ],
    crayon: [
      "RKRRRRKR...",
      "RKRRRRKRRRR",
      "RKRRRRKR..."
    ],
    drumstick: [
      "...RRR..",
      "..RRRRR.",
      "..RRRRR.",
      "...RRR..",
      "....WW..",
      "...WW..."
    ],
    egg: [
      "..WWWW..",
      ".WWWWWW.",
      ".WWYYWW.",
      ".WWYYWW.",
      "..WWWW.."
    ],
    bubble: [
      "..CCCC..",
      ".CCWWCC.",
      ".CCCCCC.",
      ".CCCCCC.",
      "..CCCC.."
    ],
    hat: [
      "...TT...",
      "..TTTT..",
      ".TTTTTT.",
      "TTTTTTTT",
      "KKKKKKKK"
    ],
    wand: [
      "......YY",
      ".....YY.",
      "....TT..",
      "...TT...",
      "..TT...."
    ],
    star: [
      "...YY...",
      "..YYYY..",
      "YYYYYYYY",
      ".YYYYYY.",
      "..Y..Y.."
    ],
    phone: [
      ".KKKKKK.",
      ".KCCCCK.",
      ".KCCCCK.",
      ".KCCCCK.",
      ".KWWWWK.",
      ".KKKKKK."
    ],
    xboxController: [
      "..KKKKKK..",
      ".KKGKKBKK.",
      "KKYKKKKRKK",
      "KKKKKKKKKK",
      ".KK....KK."
    ],
    headphones: [
      "..PPPP..",
      ".P....P.",
      "P......P",
      "PP....PP",
      "PP....PP"
    ],
    creatorGirl: [
      "..YYYYYY..",
      ".YYYYYYYY.",
      ".YYSSSSYY.",
      ".YSKSSKSY.",
      ".YYSSSSYY.",
      ".YYPPPPYY.",
      ".YPPPPPPY."
    ],
    headset: [
      "..CCCC..",
      ".C....C.",
      "CC....CC",
      "CC....CC",
      "..CCC..."
    ]
  };

  // ==========================================================================
  // 3. INPUT HANDLING
  // ==========================================================================
  const keys = {};
  const justPressed = {};

  window.addEventListener("keydown", (e) => {
    sfx.unlock();
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }
    if (!keys[k]) {
      justPressed[k] = true;
    }
    keys[k] = true;

    if (k === "m") {
      sfx.toggleMute();
    }

    // DEBUG: Instant win encounter (Alt+W or Ctrl+W) — REMOVE BEFORE FINAL RELEASE
    if ((e.altKey || e.ctrlKey) && k === "w" && state.mode === "ENCOUNTER") {
      e.preventDefault();
      state.enc.guard = 0;
      state.enc.phase = "WIN";
      state.completed[state.enc.id] = true;
      if (state.enc.id === "nicholas_0") {
        state.nicholasStage = 1;
      } else if (state.enc.id === "nicholas_1") {
        state.nicholasStage = 2;
      } else if (state.enc.id === "nicholas_2") {
        state.nicholasDefeated = true;
        state.nicholasStage = 3;
        state.vibe = 100;
      }
      setEncLines(state.enc.data.winLines);
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  function consumeKey(list) {
    for (const k of list) {
      if (justPressed[k]) {
        justPressed[k] = false;
        return true;
      }
    }
    return false;
  }

  function clearJustPressed() {
    for (const k in justPressed) {
      justPressed[k] = false;
    }
  }

  function isDown(list) {
    return list.some((k) => keys[k]);
  }

  // ==========================================================================
  // 4. ROOM DEFINITIONS (MULTI-ROOM UNDERTALE-STYLE HOUSE)
  // ==========================================================================
  const ROOMS = {
    foyer: {
      name: DATA.rooms.foyer.name,
      bg: "#1b1420",
      wall: "#3a2a3d",
      floor: "#5c3d2e",
      rug: "#7a2e4d",
      doors: [
        { x: 74, y: 225, w: 24, h: 56, target: "kitchen", spawnX: 500, spawnY: 235, label: "KITCHEN" },
        { x: 303, y: 92, w: 34, h: 52, target: "bathroom", spawnX: 305, spawnY: 270, label: "BATH" },
        { x: 542, y: 225, w: 24, h: 56, target: "living", spawnX: 110, spawnY: 235, label: "LIVING" }
      ],
      props: [
        { kind: "photo", x: 140, y: 100, w: 32, h: 28, lines: DATA.rooms.foyer.props.photo },
        { kind: "shoes", x: 110, y: 320, w: 36, h: 20, lines: DATA.rooms.foyer.props.shoes }
      ],
      npc: null,
      hasFinalDoor: true
    },
    kitchen: {
      name: DATA.rooms.kitchen.name,
      bg: "#181d18",
      wall: "#2f3d32",
      floor: "#4e4438",
      rug: "#3a5a40",
      doors: [
        { x: 542, y: 225, w: 24, h: 56, target: "foyer", spawnX: 110, spawnY: 235, label: "FOYER" }
      ],
      props: [
        { kind: "fridge", x: 100, y: 92, w: 40, h: 52, lines: DATA.rooms.kitchen.props.fridge },
        { kind: "stove", x: 420, y: 104, w: 48, h: 38, lines: DATA.rooms.kitchen.props.stove }
      ],
      npc: { id: "dad", x: 280, y: 220, sprite: SPRITES.dad, label: "DAD" },
      collectible: { id: "dad", x: 165, y: 155, sprite: SPRITES.phone, label: "PHONE", reward: "REWARD_SHORTS", lines: DATA.rooms.kitchen.itemPickup },
      hasFinalDoor: false
    },
    bathroom: {
      name: DATA.rooms.bathroom.name,
      bg: "#121a24",
      wall: "#263b4d",
      floor: "#3c5a6e",
      rug: "#9b5de5",
      doors: [
        { x: 303, y: 320, w: 34, h: 52, target: "foyer", spawnX: 305, spawnY: 148, label: "FOYER" }
      ],
      props: [
        { kind: "mirror", x: 295, y: 96, w: 48, h: 34, lines: DATA.rooms.bathroom.props.mirror },
        { kind: "tub", x: 90, y: 260, w: 72, h: 40, lines: DATA.rooms.bathroom.props.tub }
      ],
      npc: { id: "mom", x: 200, y: 210, sprite: SPRITES.mom, label: "MOM" },
      collectible: { id: "mom", x: 365, y: 155, sprite: SPRITES.headphones, label: "HEADPHONES", reward: "REWARD_THREAD", lines: DATA.rooms.bathroom.itemPickup },
      hasFinalDoor: false
    },
    living: {
      name: DATA.rooms.living.name,
      bg: "#1e1624",
      wall: "#3f2c4a",
      floor: "#523a48",
      rug: "#2b4c7e",
      doors: [
        { x: 74, y: 225, w: 24, h: 56, target: "foyer", spawnX: 500, spawnY: 235, label: "FOYER" }
      ],
      props: [
        { kind: "tv", x: 460, y: 98, w: 60, h: 40, lines: DATA.rooms.living.props.tv },
        { kind: "couch", x: 430, y: 270, w: 84, h: 36, lines: DATA.rooms.living.props.couch }
      ],
      npc: { id: "liliana", x: 340, y: 220, sprite: SPRITES.liliana, label: "LILIANA" },
      collectible: { id: "liliana", x: 460, y: 276, sprite: SPRITES.xboxController, label: "XBOX CONTROLLER", reward: "REWARD_ROBLOX", lines: DATA.rooms.living.itemPickup },
      hasFinalDoor: false
    }
  };

  const FINAL_DOOR = { x: 485, y: 88, w: 34, h: 52 };

  // ==========================================================================
  // 5. GAME STATE
  // ==========================================================================
  const state = {
    mode: "INTRO", // INTRO, INTRO_STORY, ROOM, FLASH, ENCOUNTER, REWARD_SHORTS, REWARD_THREAD, REWARD_ROBLOX, FINALE
    roomId: "foyer",
    vibe: 0,
    completed: { dad: false, mom: false, liliana: false },
    collected: { dad: false, mom: false, liliana: false },
    nicholasDefeated: false,
    nicholasStarted: false,
    nicholasStage: 0,
    barkTimer: 0,

    player: { x: 305, y: 235, w: 30, h: 33, speed: 3.4, bob: 0 },
    dog: { x: 270, y: 255, trail: [] },

    dialogue: {
      active: false,
      lines: [],
      index: 0,
      charIndex: 0,
      timer: 0,
      voice: "narrator",
      onDone: null
    },

    flash: { timer: 0, targetId: null },

    enc: {
      id: null,
      data: null,
      phase: "INTRO",
      menuIdx: 0,
      actIdx: 0,
      hp: 20,
      maxHp: 20,
      guard: 100,
      maxGuard: 100,
      barX: 0,
      barDir: 1,
      bulletSpeedMult: 1,
      lines: [],
      lineIdx: 0,
      charIdx: 0,
      charTimer: 0,
      dodgeTimer: 0,
      heart: { x: 320, y: 310 },
      bullets: [],
      spawnTimer: 0,
      invuln: 0
    },

    shorts: { idx: 0, liked: [false, false, false, false], viewed: [true, false, false, false], likePop: 0 },
    thread: { btnIdx: 0, replies: [], upvotes: 14, reactions: {} },
    roblox: {
      lineIdx: 0,
      avatarY: 0,
      avatarVy: 0,
      platforms: [
        { x: 60, y: 195, w: 140 },
        { x: 240, y: 175, w: 120 },
        { x: 400, y: 155, w: 140 }
      ],
      stars: [
        { x: 290, y: 140, collected: false },
        { x: 460, y: 120, collected: false }
      ],
      score: 0,
      avatarX: 290,
      roundTimer: 300, // 5 seconds
      chatTimer: 0,
      morph: null,
      morphTimer: 0,
      others: Array.from({ length: 19 }, (_, i) => ({
        x: 50 + ((i * 25) % (W - 130)),
        targetX: Math.random() < 0.5 ? 48 + (i % 6) * 36 : 336 + (i % 6) * 36,
        headColor: ["#ffd447", "#f6c89f", "#e84a7f", "#64dfdf", "#ffffff"][i % 5],
        shirtColor: ["#e63946", "#2b4c7e", "#4caf50", "#9b5de5", "#f77f00", "#64dfdf"][i % 6],
        morph: null
      }))
    },

    finale: { confetti: [], timer: 0 }
  };

  function startDialogue(lines, voice = "narrator", onDone = null) {
    state.dialogue = {
      active: true,
      lines,
      index: 0,
      charIndex: 0,
      timer: 0,
      voice,
      onDone
    };
  }

  // ==========================================================================
  // 6. UPDATE FUNCTIONS
  // ==========================================================================
  function updateIntro() {
    if (consumeKey(["z", "enter"])) {
      sfx.menuConfirm();
      state.mode = "INTRO_STORY";
      startDialogue(DATA.intro.storyLines, "narrator", () => {
        state.mode = "ROOM";
      });
    }
  }

  function updateIntroStory() {
    updateDialogueBox(state.dialogue);
  }

  function updateDialogueBox(dlg) {
    const currentLine = dlg.lines[dlg.index] || "";
    if (consumeKey(["x", "shift"])) {
      dlg.charIndex = currentLine.length;
    }

    if (dlg.charIndex < currentLine.length) {
      if (consumeKey(["enter", "z"])) {
        dlg.charIndex = currentLine.length;
        return;
      }
      dlg.timer++;
      if (dlg.timer % 2 === 0) {
        dlg.charIndex++;
        if (dlg.charIndex % 2 === 1) sfx.blip(dlg.voice);
      }
    } else if (consumeKey(["z", "enter"])) {
      sfx.menuTick();
      if (dlg.index < dlg.lines.length - 1) {
        dlg.index++;
        dlg.charIndex = 0;
        dlg.timer = 0;
      } else {
        dlg.active = false;
        if (dlg.onDone) dlg.onDone();
      }
    }
  }

  function updateRoom() {
    if (state.dialogue.active) {
      updateDialogueBox(state.dialogue);
      return;
    }

    const p = state.player;
    const room = ROOMS[state.roomId];
    let dx = 0;
    let dy = 0;
    if (isDown(["arrowleft", "a"])) dx -= p.speed;
    if (isDown(["arrowright", "d"])) dx += p.speed;
    if (isDown(["arrowup", "w"])) dy -= p.speed;
    if (isDown(["arrowdown", "s"])) dy += p.speed;

    if (dx !== 0 || dy !== 0) {
      p.bob += 0.22;
      p.x = Math.max(76, Math.min(W - 108, p.x + dx));
      p.y = Math.max(110, Math.min(325, p.y + dy));
      state.dog.trail.push({ x: p.x - 10, y: p.y + 24 });
      if (state.dog.trail.length > 14) {
        const target = state.dog.trail.shift();
        state.dog.x = target.x;
        state.dog.y = target.y;
      }
    } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
      p.bob = 0;
    }

    // Check door transitions
    for (const d of room.doors) {
      if (p.x + p.w > d.x && p.x < d.x + d.w && p.y + p.h > d.y && p.y < d.y + d.h) {
        sfx.menuTick();
        state.roomId = d.target;
        p.x = d.spawnX;
        p.y = d.spawnY;
        state.dog.x = p.x - 24;
        state.dog.y = p.y + 24;
        state.dog.trail = [];
        const nextRoom = ROOMS[state.roomId];
        if (nextRoom.npc && !state.completed[nextRoom.npc.id] && DATA.rooms[state.roomId].enterPrompt) {
          startDialogue(DATA.rooms[state.roomId].enterPrompt, "narrator");
        }
        return;
      }
    }

    // NPC intercepts between Eleanor and her device only when Eleanor moves
    if (room.npc && !state.completed[room.npc.id] && !(state.nicholasStarted && !state.nicholasDefeated)) {
      if ((dx !== 0 || dy !== 0) && room.collectible) {
        const targetX = (p.x + room.collectible.x) * 0.5;
        const targetY = (p.y + room.collectible.y) * 0.5;
        const ndx = targetX - room.npc.x;
        const ndy = targetY - room.npc.y;
        const ndist = Math.hypot(ndx, ndy);
        if (ndist > 2) {
          room.npc.x += (ndx / ndist) * 1.3;
          room.npc.y += (ndy / ndist) * 1.3;
        }
      }
      const dist = Math.hypot(p.x - room.npc.x, p.y - room.npc.y);
      if (dist < 44) {
        sfx.encounterFlash();
        state.mode = "FLASH";
        state.flash = { timer: 26, targetId: room.npc.id };
        return;
      }
    }

    // Interact with collectible object, props, or Final Door
    if (consumeKey(["z", "enter"])) {
      if (room.collectible && !(state.nicholasStarted && !state.nicholasDefeated)) {
        const col = room.collectible;
        if (Math.hypot(p.x - col.x, p.y - col.y) < 55) {
          if (state.collected[col.id]) {
            sfx.menuTick();
            openReward(col.reward);
            return;
          }
          if (!state.completed[col.id]) {
            sfx.hit();
            startDialogue([`* ${room.npc.label} is blocking the ${col.label}! Clear them first!`], "narrator");
          } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
            sfx.menuConfirm();
            state.collected[col.id] = true;
            startDialogue(col.lines, "eleanor", () => {
              launchReward(col.reward);
            });
          }
          return;
        }
      }

      if (state.nicholasStarted && !state.nicholasDefeated) {
        if (state.roomId === "kitchen" && state.nicholasStage === 0 && p.y < 235) {
          sfx.bark();
          startEncounter("nicholas_0");
          return;
        }
        if (state.roomId === "bathroom" && state.nicholasStage === 1 && p.y < 235) {
          sfx.bark();
          startEncounter("nicholas_1");
          return;
        }
        if (state.roomId === "living" && state.nicholasStage === 2 && p.y < 265) {
          sfx.bark();
          startEncounter("nicholas_2");
          return;
        }
      }

      if (room.hasFinalDoor) {
        const doorDist = Math.hypot(p.x - FINAL_DOOR.x, p.y - FINAL_DOOR.y);
        const allCollected = Object.values(state.collected).filter(Boolean).length === 3;
        if (allCollected && !state.nicholasDefeated && !state.nicholasStarted && doorDist < 95) {
          state.nicholasStarted = true;
          state.nicholasStage = 0;
          state.vibe = 0;
          sfx.bark();
          startDialogue(DATA.rooms.nicholasIntro, "narrator");
          return;
        }
        if (doorDist < 58) {
          if (state.vibe >= 100 && state.nicholasDefeated) {
            sfx.menuConfirm();
            startDialogue(DATA.rooms.unlockedDoor, "narrator", () => enterFinale());
          } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
            sfx.hit();
            startDialogue(DATA.rooms.lockedDoor, "narrator");
          }
          return;
        }
      }

      for (const prop of room.props) {
        if (Math.hypot(p.x - prop.x, p.y - prop.y) < 55) {
          sfx.menuTick();
          const lines = (prop.kind === "tv" && state.completed.liliana)
            ? DATA.rooms.living.props.tvAfter
            : prop.lines;
          startDialogue(lines, "narrator");
          return;
        }
      }
    }
  }

  function updateFlash() {
    state.flash.timer--;
    if (state.flash.timer <= 0) {
      startEncounter(state.flash.targetId);
    }
  }

  function startEncounter(id) {
    if (id.startsWith("nicholas_")) state.nicholasStarted = true;
    state.mode = "ENCOUNTER";
    const encData = DATA.encounters[id];
    state.enc = {
      id,
      data: encData,
      phase: "INTRO",
      menuIdx: 0,
      actIdx: 0,
      hp: 20,
      maxHp: 20,
      guard: 100,
      maxGuard: 100,
      barX: 0,
      barDir: 1,
      bulletSpeedMult: 1,
      lines: encData.introLines,
      lineIdx: 0,
      charIdx: 0,
      charTimer: 0,
      dodgeTimer: 0,
      heart: { x: 320, y: 310 },
      bullets: [],
      spawnTimer: 0,
      invuln: 0
    };
  }

  function setEncLines(lines) {
    state.enc.lines = lines;
    state.enc.lineIdx = 0;
    state.enc.charIdx = 0;
    state.enc.charTimer = 0;
  }

  function updateEncounter() {
    const e = state.enc;

    if (e.phase === "INTRO" || e.phase === "RESPONSE" || e.phase === "WIN" || e.phase === "FAIL") {
      const line = e.lines[e.lineIdx] || "";
      if (consumeKey(["x", "shift"])) {
        e.charIdx = line.length;
      }
      if (e.charIdx < line.length) {
        if (consumeKey(["enter", "z"])) {
          e.charIdx = line.length;
          return;
        }
        e.charTimer++;
        if (e.charTimer % 2 === 0) {
          e.charIdx++;
          if (e.charIdx % 2 === 1) sfx.blip(e.id);
        }
      } else if (consumeKey(["z", "enter"])) {
        sfx.menuTick();
        if (e.lineIdx < e.lines.length - 1) {
          e.lineIdx++;
          e.charIdx = 0;
          e.charTimer = 0;
        } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
          if (e.phase === "INTRO") {
            e.phase = "MENU";
          } else if (e.phase === "RESPONSE") {
            if (e.guard <= 0) {
              e.phase = "WIN";
              state.completed[e.id] = true;
              if (e.id === "nicholas_0") state.nicholasStage = 1;
              else if (e.id === "nicholas_1") state.nicholasStage = 2;
              else if (e.id === "nicholas_2") { state.nicholasDefeated = true; state.nicholasStage = 3; state.vibe = 100; }
              setEncLines(e.data.winLines);
            } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
              e.phase = "DODGE";
              e.dodgeTimer = 300;
              e.heart = { x: 320, y: 310 };
              e.bullets = [];
              e.spawnTimer = 0;
            }
          } else if (e.phase === "WIN") {
            finishEncounter(e.id);
          } else if (e.phase === "FAIL") {
            state.player.y = 300;
            state.mode = "ROOM";
          }
        }
      }
      return;
    }

    if (e.phase === "MENU") {
      if (consumeKey(["arrowleft", "a"])) {
        e.menuIdx = (e.menuIdx + 2) % 3;
        sfx.menuTick();
      }
      if (consumeKey(["arrowright", "d"])) {
        e.menuIdx = (e.menuIdx + 1) % 3;
        sfx.menuTick();
      }
      if (consumeKey(["z", "enter"])) {
        sfx.menuConfirm();
        if (e.menuIdx === 0) {
          e.phase = "COUNTER";
          e.barX = 0;
          e.barDir = 1;
        } else if (e.menuIdx === 1) {
          e.phase = "ACT_SELECT";
          e.actIdx = 0;
        } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
          e.hp = Math.min(e.maxHp, e.hp + 6);
          sfx.heal();
          e.phase = "RESPONSE";
          setEncLines(e.data.itemVibeText);
        }
      }
      return;
    }

    if (e.phase === "COUNTER") {
      e.barX += e.barDir * 6.5;
      if (e.barX >= 260) {
        e.barX = 260;
        e.barDir = -1;
      } else if (e.barX <= 0) {
        e.barX = 0;
        e.barDir = 1;
      }
      if (consumeKey(["z", "enter"])) {
        const distFromCenter = Math.abs(e.barX - 130);
        const dmg = distFromCenter < 35 ? 40 : 20;
        e.guard = Math.max(0, e.guard - dmg);
        e.bulletSpeedMult = 0.35;
        sfx.menuConfirm();
        e.phase = "RESPONSE";
        const slowMsg = e.guard > 0 ? " (Bullets slowed!)" : "";
        setEncLines([
          distFromCenter < 35
            ? `* CRITICAL COUNTER! Guard -${dmg}%!${slowMsg}`
            : `* Good counter! Guard -${dmg}%!${slowMsg}`
        ]);
      }
      return;
    }

    if (e.phase === "ACT_SELECT") {
      const choices = e.data.actChoices;
      if (consumeKey(["arrowup", "w", "arrowleft", "a"])) {
        e.actIdx = (e.actIdx - 1 + choices.length) % choices.length;
        sfx.menuTick();
      }
      if (consumeKey(["arrowdown", "s", "arrowright", "d"])) {
        e.actIdx = (e.actIdx + 1) % choices.length;
        sfx.menuTick();
      }
      if (consumeKey(["x", "shift"])) {
        e.phase = "MENU";
        sfx.menuTick();
      }
      if (consumeKey(["enter", "z"])) {
        sfx.menuConfirm();
        const chosen = choices[e.actIdx];
        if (e.guard > 50) {
          e.phase = "RESPONSE";
          setEncLines([`* ${e.data.name}'s Guard is too high! Use [COUNTER] first!`]);
        } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
          e.guard = Math.max(0, e.guard - 50);
          e.phase = "RESPONSE";
          setEncLines(chosen.response);
        }
      }
      return;
    }

    if (e.phase === "DODGE") {
      const box = { x: 220, y: 240, w: 200, h: 140 };
      const speed = 3.5;
      if (isDown(["arrowleft", "a"])) e.heart.x -= speed;
      if (isDown(["arrowright", "d"])) e.heart.x += speed;
      if (isDown(["arrowup", "w"])) e.heart.y -= speed;
      if (isDown(["arrowdown", "s"])) e.heart.y += speed;

      e.heart.x = Math.max(box.x + 12, Math.min(box.x + box.w - 12, e.heart.x));
      e.heart.y = Math.max(box.y + 12, Math.min(box.y + box.h - 12, e.heart.y));

      e.spawnTimer++;
      if (e.spawnTimer % 16 === 0) {
        sfx.whoosh();
        const fromLeft = Math.random() < 0.5;
        e.bullets.push({
          x: fromLeft ? box.x - 10 : box.x + box.w + 10,
          y: box.y + 16 + Math.random() * (box.h - 32),
          vx: (fromLeft ? 1 : -1) * (2.4 + Math.random() * 1.6) * e.bulletSpeedMult,
          vy: (Math.random() - 0.5) * 1.3 * e.bulletSpeedMult,
          kind: e.id.startsWith("nicholas_") ? "crayon"
            : e.id === "dad" ? (Math.random() < 0.5 ? "drumstick" : "egg")
              : e.id === "mom" ? "bubble"
              : (Math.random() < 0.5 ? "hat" : "wand")
        });
      }

      if (e.invuln > 0) e.invuln--;

      for (const b of e.bullets) {
        b.x += b.vx;
        b.y += b.vy;
        if (e.invuln === 0 && Math.hypot(b.x - e.heart.x, b.y - e.heart.y) < 14) {
          sfx.hit();
          e.hp = Math.max(0, e.hp - 4);
          e.invuln = 28;
          if (e.hp <= 0) {
            e.phase = "FAIL";
            setEncLines(e.data.failLines);
            return;
          }
        }
      }
      e.bullets = e.bullets.filter((b) => b.x > box.x - 30 && b.x < box.x + box.w + 30);

      e.dodgeTimer--;
      if (e.dodgeTimer <= 0) {
        e.phase = "MENU";
      }
    }
  }

  function finishEncounter(id) {
    state.completed[id] = true;
    state.mode = "ROOM";
  }

  function launchReward(rewardMode) {
    if (rewardMode === "REWARD_SHORTS") {
      state.mode = "REWARD_SHORTS";
      state.shorts = { idx: 0, liked: [false, false, false, false], viewed: [true, false, false, false], likePop: 0 };
    } else if (rewardMode === "REWARD_THREAD") {
      state.mode = "REWARD_THREAD";
      state.thread = { btnIdx: 0, replies: [], upvotes: 14 };
    } else if (rewardMode === "REWARD_ROBLOX") {
      state.mode = "REWARD_ROBLOX";
      state.roblox.lineIdx = 0;
      state.roblox.avatarY = 0;
      state.roblox.avatarVy = 0;
      state.roblox.stars.forEach((s) => (s.collected = false));
      state.roblox.score = 0;
      state.roblox.avatarX = 290;
      state.roblox.roundTimer = 300;
      state.roblox.chatTimer = 0;
      state.roblox.morph = null;
      state.roblox.morphTimer = 0;
      state.roblox.others.forEach((o, i) => {
        o.x = 50 + ((i * 25) % (W - 130));
        o.targetX = Math.random() < 0.5 ? 48 + (i % 6) * 36 : 336 + (i % 6) * 36;
        o.morph = null;
      });
    }
  }

  function awardVibe() {
    const count = (state.nicholasStarted && !state.nicholasDefeated)
      ? 0
      : Object.values(state.collected).filter(Boolean).length;
    state.vibe = count >= 3 ? 100 : count * 33;
    sfx.vibeChime(count);
  }

  function updateShorts() {
    const cards = DATA.rewards.shorts.cards;
    if (state.shorts.likePop > 0) state.shorts.likePop--;

    if (consumeKey(["arrowup", "w"])) {
      state.shorts.idx = (state.shorts.idx - 1 + cards.length) % cards.length;
      state.shorts.viewed[state.shorts.idx] = true;
      sfx.menuTick();
    }
    if (consumeKey(["arrowdown", "s"])) {
      state.shorts.idx = (state.shorts.idx + 1) % cards.length;
      state.shorts.viewed[state.shorts.idx] = true;
      sfx.menuTick();
    }
    if (consumeKey([" "])) {
      if (!state.shorts.liked[state.shorts.idx]) {
        state.shorts.liked[state.shorts.idx] = true;
        cards[state.shorts.idx].likes++;
        state.shorts.likePop = 20;
        sfx.heal();
      }
    }
    if (consumeKey(["z", "enter"])) {
      if (state.shorts.viewed.every(Boolean)) {
        awardVibe();
        state.mode = "ROOM";
      } else {
        sfx.hit();
      }
    }
  }

  function updateThread() {
    const items = DATA.rewards.thread.items;
    if (consumeKey(["arrowup", "w"])) {
      state.thread.btnIdx = (state.thread.btnIdx - 1 + items.length) % items.length;
      sfx.menuTick();
    }
    if (consumeKey(["arrowdown", "s"])) {
      state.thread.btnIdx = (state.thread.btnIdx + 1) % items.length;
      sfx.menuTick();
    }
    if (consumeKey([" ", "enter"])) {
      if (!state.thread.reactions) state.thread.reactions = {};
      const emojis = ["♥", "★", "♪", "!"];
      const cur = state.thread.reactions[state.thread.btnIdx];
      const nextIdx = cur ? (emojis.indexOf(cur) + 1) % (emojis.length + 1) : 0;
      state.thread.reactions[state.thread.btnIdx] = nextIdx < emojis.length ? emojis[nextIdx] : null;
      if (items[state.thread.btnIdx].type === "link") {
        sfx.playBandLabLoop();
      } else {
        sfx.heal();
      }
    }
    if (consumeKey(["x", "shift", "escape"])) {
      sfx.menuTick();
      state.mode = "ROOM";
      return;
    }
  }

  function updateRoblox() {
    const r = state.roblox;
    const lines = DATA.rewards.roblox.transcript;

    // Move Eleanor left/right between Watermelon (< 320) and Pancreas (>= 320)
    if (keys["arrowleft"] || keys["a"]) r.avatarX = Math.max(52, r.avatarX - 4);
    if (keys["arrowright"] || keys["d"]) r.avatarX = Math.min(W - 88, r.avatarX + 4);

    // Move other avatars toward their chosen sides
    r.others.forEach((o) => {
      if (Math.abs(o.x - o.targetX) > 2) {
        o.x += o.x < o.targetX ? 2 : -2;
      }
    });

    if (r.morphTimer > 0) {
      r.morphTimer--;
      if (r.morphTimer === 0) {
        r.morph = null;
        r.roundTimer = 300;
        r.others.forEach((o, i) => {
          o.morph = null;
          o.targetX = Math.random() < 0.5 ? 48 + (i % 6) * 36 : 336 + (i % 6) * 36;
        });
        sfx.whoosh();
      }
    } else if (r.roundTimer > 0) {
      r.roundTimer--;
      if (r.roundTimer === 0) {
        r.morph = r.avatarX + 15 < W / 2 ? "watermelon" : "pancreas";
        r.others.forEach((o) => {
          o.morph = o.x + 15 < W / 2 ? "watermelon" : "pancreas";
        });
        r.morphTimer = 240; // ~4 seconds morphed
        sfx.heal();
      }
    }

    if (consumeKey(["arrowup", "w", " "]) && r.avatarY === 0) {
      r.avatarVy = -8;
      sfx.whoosh();
    }

    r.chatTimer++;
    if (r.chatTimer >= 150) {
      r.chatTimer = 0;
      if (r.lineIdx < lines.length - 1) {
        r.lineIdx++;
      }
    }
    r.avatarY += r.avatarVy;
    r.avatarVy += 0.45;
    if (r.avatarY >= 0) {
      r.avatarY = 0;
      r.avatarVy = 0;
    }

    // Collect stars when jumping
    r.stars.forEach((s) => {
      if (!s.collected && r.avatarY < -20) {
        s.collected = true;
        r.score++;
        sfx.heal();
      }
    });

    if (consumeKey(["z", "enter"])) {
      sfx.menuTick();
      if (r.lineIdx < lines.length - 1) {
        r.lineIdx++;
      } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
        awardVibe();
        state.mode = "ROOM";
      }
    }
  }

  function enterFinale() {
    state.mode = "FINALE";
    state.finale.timer = 0;
    state.finale.confetti = Array.from({ length: 45 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vy: 1 + Math.random() * 2,
      color: ["#ffd447", "#e84a7f", "#64dfdf", "#4caf50", "#ffffff"][Math.floor(Math.random() * 5)]
    }));
    sfx.playBirthdayFanfare();
  }

  function updateFinale() {
    state.finale.timer++;
    for (const c of state.finale.confetti) {
      c.y += c.vy;
      if (c.y > H) {
        c.y = -8;
        c.x = Math.random() * W;
      }
    }
    if (consumeKey(["z", "enter"])) {
      sfx.menuConfirm();
      state.mode = "ROOM";
      state.roomId = "foyer";
      state.player.x = 305;
      state.player.y = 235;
    }
  }

  // ==========================================================================
  // 7. RENDER FUNCTIONS
  // ==========================================================================
  function drawBox(x, y, w, h, fill = "#000000", border = "#ffffff", bw = 4) {
    ctx.fillStyle = border;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fillRect(x + bw, y + bw, w - bw * 2, h - bw * 2);
  }

  function drawContinueIndicator(x, y) {
    if (Math.floor(Date.now() / 350) % 2 === 0) {
      ctx.fillStyle = "#ffd447";
      ctx.font = "bold 14px 'Courier New', monospace";
      ctx.fillText("▼", x, y);
    }
  }

  function renderIntro() {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 32px 'Courier New', monospace";
    ctx.fillText(DATA.intro.title, 105, 130);

    ctx.fillStyle = "#64dfdf";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillText(DATA.intro.subtitle, 165, 168);

    drawSprite(SPRITES.heart, 304, 220, 4);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px 'Courier New', monospace";
    if (Math.floor(Date.now() / 500) % 2 === 0) {
      ctx.fillText(DATA.intro.pressStart, 168, 320);
    }
  }

  function renderIntroStory() {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, H);
    drawSprite(SPRITES.eleanor, 295, 120, 5);
    drawBox(24, 340, W - 48, 115, "#000000", "#ffffff", 4);
    const line = state.dialogue.lines[state.dialogue.index] || "";
    ctx.fillStyle = "#ffffff";
    ctx.font = "15px 'Courier New', monospace";
    ctx.fillText(line.slice(0, state.dialogue.charIndex), 42, 384);
    ctx.fillStyle = "#888899";
    ctx.font = "12px 'Courier New', monospace";
    ctx.fillText("[ENTER] Next", 42, 434);
    if (state.dialogue.charIndex >= line.length) {
      drawContinueIndicator(W - 60, 434);
    }
  }

  function drawHUD() {
    const room = ROOMS[state.roomId];
    drawBox(12, 10, W - 24, 52, "#101018", "#ffffff", 3);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillText(`${room.name} | ${DATA.hud.vibeLabel}: ${state.vibe}%`, 24, 32);

    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(280, 20, 150, 14);
    ctx.fillStyle = state.vibe >= 100 ? "#4caf50" : "#e84a7f";
    ctx.fillRect(280, 20, Math.floor((150 * state.vibe) / 100), 14);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(280, 20, 150, 14);

    const count = (state.nicholasStarted && !state.nicholasDefeated)
      ? 0
      : Object.values(state.collected).filter(Boolean).length;
    const objText = count === 0 ? DATA.hud.objectives.start
                  : count === 1 ? DATA.hud.objectives.oneDown
                  : count === 2 ? DATA.hud.objectives.twoDown
                  : DATA.hud.objectives.ready;
    ctx.fillStyle = "#ffd447";
    ctx.font = "12px 'Courier New', monospace";
    ctx.fillText(objText, 24, 52);
  }

  function drawProp(prop) {
    const { kind, x, y, w, h } = prop;
    if (kind === "photo") {
      drawBox(x, y, w, h, "#2b4c7e", "#8d5524", 3);
      ctx.fillStyle = "#5c2d0c";
      ctx.fillRect(x + 3, y + 3, w - 6, 2);
      ctx.fillStyle = "#f6c89f";
      ctx.fillRect(x + 7, y + 9, 6, 6);
      ctx.fillRect(x + 19, y + 9, 6, 6);
      ctx.fillStyle = "#e84a7f";
      ctx.fillRect(x + 7, y + 16, 6, 6);
      ctx.fillStyle = "#64dfdf";
      ctx.fillRect(x + 19, y + 16, 6, 6);
    } else if (kind === "shoes") {
      ctx.fillStyle = "#1a3254";
      ctx.fillRect(x, y + 6, 15, 10);
      ctx.fillRect(x + 19, y + 4, 15, 10);
      ctx.fillStyle = "#2b4c7e";
      ctx.fillRect(x + 2, y + 7, 11, 6);
      ctx.fillRect(x + 21, y + 5, 11, 6);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, y + 14, 15, 3);
      ctx.fillRect(x + 19, y + 12, 15, 3);
      ctx.fillRect(x + 4, y + 8, 5, 2);
      ctx.fillRect(x + 23, y + 6, 5, 2);
    } else if (kind === "fridge") {
      drawBox(x, y, w, h, "#d8d8e8", "#000000", 2);
      ctx.fillStyle = "#b8b8cc";
      ctx.fillRect(x + 2, y + 2, 4, h - 4);
      ctx.fillStyle = "#888899";
      ctx.fillRect(x + 2, y + 18, w - 4, 2);
      ctx.fillRect(x + w - 8, y + 6, 3, 8);
      ctx.fillRect(x + w - 8, y + 24, 3, 12);
      ctx.fillStyle = "#e84a7f";
      ctx.fillRect(x + 8, y + 7, 5, 5);
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(x + 15, y + 24, 6, 7);
    } else if (kind === "stove") {
      drawBox(x, y, w, h, "#444455", "#000000", 2);
      ctx.fillStyle = "#666677";
      ctx.fillRect(x + 2, y + 2, w - 4, 3);
      ctx.fillStyle = "#111118";
      ctx.fillRect(x + 6, y + 7, 14, 9);
      ctx.fillRect(x + 26, y + 7, 14, 9);
      ctx.fillStyle = "#e63946";
      ctx.fillRect(x + 10, y + 10, 6, 3);
      ctx.fillStyle = "#22222c";
      ctx.fillRect(x + 8, y + 20, w - 16, 12);
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(x + 12, y + 23, w - 24, 6);
    } else if (kind === "mirror") {
      drawBox(x, y, w, h, "#64dfdf", "#ffffff", 3);
      ctx.fillStyle = "#a8f0f0";
      ctx.fillRect(x + 6, y + 6, 8, 16);
    } else if (kind === "tub") {
      drawBox(x, y, w, h, "#ffffff", "#263b4d", 3);
      ctx.fillStyle = "#64dfdf";
      ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    } else if (kind === "tv") {
      drawBox(x, y, w, h, "#111118", "#333344", 3);
      ctx.fillStyle = "#64dfdf";
      ctx.fillRect(x + 6, y + 6, w - 12, h - 14);
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(x + 12, y + 12, 10, 10);
    } else if (kind === "couch") {
      drawBox(x, y, w, h, "#7a2e4d", "#000000", 2);
      ctx.fillStyle = "#9b3d63";
      ctx.fillRect(x + 6, y + 12, w - 12, h - 16);
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(x + 10, y + 6, 12, 10);
    }
  }

  function renderRoom() {
    const room = ROOMS[state.roomId];
    ctx.fillStyle = room.bg;
    ctx.fillRect(0, 0, W, H);

    // Walls & Floor (NES-style trim + wood planks)
    ctx.fillStyle = room.wall;
    ctx.fillRect(70, 80, W - 140, 70);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let wx = 86; wx < W - 78; wx += 28) {
      ctx.fillRect(wx, 80, 2, 62);
    }
    // Baseboard molding
    ctx.fillStyle = "#3d2618";
    ctx.fillRect(70, 142, W - 140, 8);
    ctx.fillStyle = "#5c3a24";
    ctx.fillRect(70, 142, W - 140, 2);

    ctx.fillStyle = room.floor;
    ctx.fillRect(70, 150, W - 140, 215);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let fy = 166; fy < 365; fy += 18) {
      ctx.fillRect(70, fy, W - 140, 2);
      const offset = ((fy / 18) % 2) * 32;
      for (let fx = 100 + offset; fx < W - 75; fx += 64) {
        ctx.fillRect(fx, fy - 16, 2, 16);
      }
    }

    // Rug with fringe (foyer & living room only)
    if (state.roomId === "foyer" || state.roomId === "living") {
      ctx.fillStyle = room.rug;
      ctx.fillRect(140, 198, 360, 105);
      ctx.strokeStyle = "#ffd447";
      ctx.lineWidth = 2;
      ctx.strokeRect(144, 202, 352, 97);
      ctx.fillStyle = "#ffd447";
      for (let ry = 202; ry < 300; ry += 8) {
        ctx.fillRect(136, ry, 4, 4);
        ctx.fillRect(500, ry, 4, 4);
      }
    }

    // Room-appropriate non-interactive amenities
    if (state.roomId === "foyer") {
      // Welcome mat by Birthday Door
      drawBox(290, 152, 60, 14, "#8d5524", "#ffd447", 2);
      // Coat rack in top-right corner
      ctx.fillStyle = "#5c2d0c";
      ctx.fillRect(520, 96, 6, 54);
      ctx.fillRect(512, 146, 22, 4);
      ctx.fillStyle = "#e84a7f";
      ctx.fillRect(514, 102, 8, 12);
    } else if (state.roomId === "kitchen") {
      // Back counter with sink & faucet
      drawBox(220, 122, 160, 28, "#b8b8cc", "#383842", 2);
      ctx.fillStyle = "#64dfdf";
      ctx.fillRect(280, 128, 36, 14);
      ctx.fillStyle = "#888899";
      ctx.fillRect(296, 120, 4, 10);
      // Wall clock
      drawBox(420, 94, 24, 24, "#ffffff", "#000000", 2);
      ctx.fillStyle = "#000000";
      ctx.fillRect(431, 99, 2, 8);
      ctx.fillRect(431, 105, 6, 2);
    } else if (state.roomId === "bathroom") {
      // Small striped bathmat
      ctx.fillStyle = "#9b5de5";
      ctx.fillRect(190, 225, 52, 22);
      ctx.fillStyle = "#e84a7f";
      ctx.fillRect(194, 229, 44, 4);
      ctx.fillRect(194, 239, 44, 4);
      // Sink vanity
      drawBox(260, 122, 70, 28, "#d8d8e8", "#383842", 2);
      ctx.fillStyle = "#64dfdf";
      ctx.fillRect(282, 128, 26, 12);
      ctx.fillStyle = "#888899";
      ctx.fillRect(293, 120, 4, 10);
    } else if (state.roomId === "living") {
      // Potted plant in corner
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(92, 132, 20, 18);
      ctx.fillStyle = "#4caf50";
      ctx.fillRect(88, 114, 28, 18);
      ctx.fillStyle = "#64dfdf";
      ctx.fillRect(96, 118, 6, 6);
      // Framed wall art
      drawBox(290, 92, 60, 32, "#2b4c7e", "#ffd447", 2);
      ctx.fillStyle = "#e84a7f";
      ctx.fillRect(306, 102, 14, 12);
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(324, 100, 12, 14);
    }

    // Doors
    for (const d of room.doors) {
      drawBox(d.x, d.y, d.w, d.h, "#3d2618", "#ffffff", 2);
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(d.x + d.w - 8, d.y + Math.floor(d.h / 2) - 2, 4, 4);
      ctx.font = "bold 10px 'Courier New', monospace";
      ctx.fillText(d.label, d.x, d.y - 4);
    }

    // Final Birthday Door in Foyer
    if (room.hasFinalDoor) {
      const unlocked = state.vibe >= 100;
      drawBox(FINAL_DOOR.x, FINAL_DOOR.y, FINAL_DOOR.w, FINAL_DOOR.h,
              unlocked ? "#ffd447" : "#4a3022", "#ffffff", 3);
      ctx.fillStyle = "#000000";
      ctx.fillRect(FINAL_DOOR.x + FINAL_DOOR.w - 9, FINAL_DOOR.y + 24, 4, 4);
      ctx.fillStyle = unlocked ? "#4caf50" : "#ffffff";
      ctx.font = "bold 10px 'Courier New', monospace";
      ctx.fillText("BDAY DOOR", FINAL_DOOR.x - 10, FINAL_DOOR.y - 5);
    }

    // Props (detailed pixel objects)
    for (const prop of room.props) {
      drawProp(prop);
      if (Math.hypot(state.player.x - prop.x, state.player.y - prop.y) < 55) {
        ctx.fillStyle = "#ffd447";
        ctx.font = "bold 11px 'Courier New', monospace";
        ctx.fillText("[ENTER]", prop.x, prop.y - 6);
      }
    }

    // Collectible Vibe Object
    if (room.collectible && !(state.nicholasStarted && !state.nicholasDefeated)) {
      const col = room.collectible;
      const pulse = Math.sin(Date.now() / 180) * 2;
      drawSprite(col.sprite, col.x, col.y + pulse, 4);
      ctx.fillStyle = "#64dfdf";
      ctx.font = "bold 10px 'Courier New', monospace";
      ctx.fillText(col.label, col.x - 4, col.y - 6);
      if (Math.hypot(state.player.x - col.x, state.player.y - col.y) < 55) {
        ctx.fillStyle = "#ffd447";
        ctx.font = "bold 11px 'Courier New', monospace";
        ctx.fillText("[ENTER] PICK UP", col.x - 10, col.y - 18);
      }
    }

    // NPC
    if (room.npc) {
      const done = state.completed[room.npc.id];
      drawSprite(room.npc.sprite, room.npc.x, room.npc.y, 2);
      ctx.fillStyle = done ? "#4caf50" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(done ? `${room.npc.label} (OK)` : room.npc.label, room.npc.x, room.npc.y - 6);
    }

    // Draw Nicholas in his current chase room
    if (!state.nicholasDefeated) {
      const showInFoyer = state.roomId === "foyer" && Object.values(state.collected).filter(Boolean).length === 3 && !state.nicholasStarted;
      const showInChase = state.nicholasStarted && (
        (state.roomId === "kitchen" && state.nicholasStage === 0) ||
        (state.roomId === "bathroom" && state.nicholasStage === 1) ||
        (state.roomId === "living" && state.nicholasStage === 2)
      );
      if (showInFoyer) {
        drawSprite(SPRITES.dachshund, FINAL_DOOR.x - 10, FINAL_DOOR.y + 56, 2);
      } else if (showInChase && room.npc) {
        drawSprite(SPRITES.dachshund, room.npc.x + 48, room.npc.y + 8, 2);
      }
    }

    // Dachshund follower & Player
    const bobOffset = Math.sin(state.player.bob) * 2;
    const allCollected = Object.values(state.collected).filter(Boolean).length === 3;
    const bossActive = (state.roomId === "foyer" && allCollected && !state.nicholasDefeated) || (state.nicholasStarted && !state.nicholasDefeated);
    if (!bossActive) {
      drawSprite(SPRITES.dachshund, state.dog.x, state.dog.y - bobOffset * 0.5, 2, state.player.x > state.dog.x);
    }
    drawSprite(SPRITES.eleanor, state.player.x, state.player.y + bobOffset, 2);

    drawHUD();

    if (state.dialogue.active) {
      drawBox(24, 358, W - 48, 108, "#000000", "#ffffff", 4);
      const line = state.dialogue.lines[state.dialogue.index] || "";
      ctx.fillStyle = "#ffffff";
      ctx.font = "15px 'Courier New', monospace";
      ctx.fillText(line.slice(0, state.dialogue.charIndex), 42, 396);
      ctx.fillStyle = "#888899";
      ctx.font = "12px 'Courier New', monospace";
      ctx.fillText("[ENTER] Next", 42, 446);
      if (state.dialogue.charIndex >= line.length) {
        drawContinueIndicator(W - 60, 446);
      }
    }
  }

  function renderFlash() {
    ctx.fillStyle = state.flash.timer % 4 < 2 ? "#ffffff" : "#000000";
    ctx.fillRect(0, 0, W, H);
    drawSprite(SPRITES.heart, state.player.x, state.player.y, 3);
  }

  function renderEncounter() {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, H);

    const e = state.enc;
    if (e.id.startsWith("nicholas_")) {
      drawBox(265, 82, 110, 82, "#2b2438", "#ffd447", 2);
    }
    const encSprite = e.id.startsWith("nicholas_") ? SPRITES.dachshund : SPRITES[e.id];
    drawSprite(encSprite, 295, 96, 5);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px 'Courier New', monospace";
    ctx.fillText(`${e.data.name} — ${e.data.title}`, 36, 32);

    if (e.phase === "WIN") {
      ctx.fillStyle = "#ffd447";
      ctx.font = "bold 13px 'Courier New', monospace";
      ctx.fillText(`${DATA.hud.vibeLabel}: ${state.vibe}%`, 36, 56);
      ctx.fillStyle = "#2a2a3a";
      ctx.fillRect(140, 44, 150, 14);
      ctx.fillStyle = state.vibe >= 100 ? "#4caf50" : "#e84a7f";
      ctx.fillRect(140, 44, Math.floor((150 * state.vibe) / 100), 14);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(140, 44, 150, 14);
    }

    // HP Bar & Guard Bar
    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 13px 'Courier New', monospace";
    ctx.fillText(`HP ${e.hp}/${e.maxHp}`, 480, 26);
    ctx.fillStyle = "#331111";
    ctx.fillRect(480, 32, 120, 10);
    ctx.fillStyle = "#ffd447";
    ctx.fillRect(480, 32, Math.floor((120 * e.hp) / e.maxHp), 10);

    ctx.fillStyle = "#64dfdf";
    ctx.fillText(`GUARD ${e.guard}%`, 480, 60);
    ctx.fillStyle = "#112233";
    ctx.fillRect(480, 66, 120, 10);
    ctx.fillStyle = "#64dfdf";
    ctx.fillRect(480, 66, Math.floor((120 * e.guard) / e.maxGuard), 10);

    // Speech bubble (positioned below HP/Guard metrics)
    drawBox(375, 92, 150, 56, "#ffffff", "#ffffff", 2);
    ctx.fillStyle = "#000000";
    ctx.font = "bold 13px 'Courier New', monospace";
    e.data.speechBubble.split("\n").forEach((bl, idx) => ctx.fillText(bl, 390, 114 + idx * 18));

    if (e.phase === "DODGE") {
      drawBox(220, 240, 200, 140, "#000000", "#ffffff", 4);
      if (e.invuln % 4 < 2) {
        drawSprite(SPRITES.heart, e.heart.x - 12, e.heart.y - 9, 3);
      }
      for (const b of e.bullets) {
        drawSprite(SPRITES[b.kind], b.x - 10, b.y - 8, 3);
      }
      ctx.fillStyle = "#ffd447";
      ctx.font = "14px 'Courier New', monospace";
      ctx.fillText(e.data.dodgeFlavor, 130, 415);
      ctx.fillStyle = "#ffffff";
      const slowTag = e.bulletSpeedMult < 1 ? " (SLOWED)" : "";
      ctx.fillText(`TIME: ${Math.ceil(e.dodgeTimer / 60)}s${slowTag}`, 270, 224);
      return;
    }

    drawBox(36, 240, W - 72, 130, "#000000", "#ffffff", 4);

    if (e.phase === "INTRO" || e.phase === "RESPONSE" || e.phase === "WIN" || e.phase === "FAIL") {
      const line = e.lines[e.lineIdx] || "";
      ctx.fillStyle = e.phase === "FAIL" ? "#e63946" : "#ffffff";
      ctx.font = "15px 'Courier New', monospace";
      ctx.fillText(line.slice(0, e.charIdx), 54, 285);
      if (e.charIdx >= line.length) {
        drawContinueIndicator(W - 68, 348);
      }
    } else if (e.phase === "MENU") {
      ctx.fillStyle = e.hp < e.maxHp * 0.5 ? "#e63946" : "#ffffff";
      ctx.font = "15px 'Courier New', monospace";
      const cue = e.hp < e.maxHp * 0.5
        ? "* HP is LOW! Use [VIBE] to restore +6 HP!"
        : e.guard > 50
          ? `* ${e.data.name}'s Guard is HIGH! Use [COUNTER] to lower it!`
          : `* ${e.data.name}'s Guard is LOW! Use [ACT] now!`;
      ctx.fillText(cue, 54, 285);
    } else if (e.phase === "COUNTER") {
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px 'Courier New', monospace";
      ctx.fillText("PRESS [ENTER] IN THE CENTER!", 195, 272);
      drawBox(190, 290, 260, 36, "#111111", "#ffffff", 3);
      ctx.fillStyle = "#4caf50";
      ctx.fillRect(285, 293, 70, 30);
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(190 + e.barX - 4, 286, 8, 44);
    } else if (e.phase === "ACT_SELECT") {
      ctx.font = "16px 'Courier New', monospace";
      e.data.actChoices.forEach((ch, idx) => {
        ctx.fillStyle = idx === e.actIdx ? "#ffd447" : "#ffffff";
        ctx.fillText(`${idx === e.actIdx ? ">" : " "} * ${ch.label}`, 70, 278 + idx * 30);
      });
    }

    const counterActive = e.phase === "MENU" && e.menuIdx === 0;
    const actActive = e.phase === "MENU" && e.menuIdx === 1;
    const itemActive = e.phase === "MENU" && e.menuIdx === 2;

    drawBox(56, 395, 160, 48, "#000000", counterActive ? "#ffd447" : "#ff8800", 3);
    drawBox(240, 395, 160, 48, "#000000", actActive ? "#ffd447" : "#ff8800", 3);
    drawBox(424, 395, 160, 48, "#000000", itemActive ? "#ffd447" : "#ff8800", 3);

    ctx.font = "bold 16px 'Courier New', monospace";
    ctx.fillStyle = counterActive ? "#ffd447" : "#ff8800";
    ctx.fillText("[ COUNTER ]", 80, 425);
    ctx.fillStyle = actActive ? "#ffd447" : "#ff8800";
    ctx.fillText("[ ACT ]", 282, 425);
    ctx.fillStyle = itemActive ? "#ffd447" : "#ff8800";
    ctx.fillText("[ VIBE ]", 460, 425);
  }

  function renderShorts() {
    ctx.fillStyle = "#0e0e16";
    ctx.fillRect(0, 0, W, H);
    const s = DATA.rewards.shorts;
    const card = s.cards[state.shorts.idx];
    const isLiked = state.shorts.liked[state.shorts.idx];

    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.fillText(s.header, 215, 36);

    drawBox(190, 56, 260, 360, "#1c1c2c", "#ffffff", 4);
    ctx.fillStyle = "#64dfdf";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillText(card.creator, 212, 92);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px 'Courier New', monospace";
    const words = card.title.split(" ");
    let line = "";
    let ty = 114;
    for (const w of words) {
      if ((line + w).length > 30) {
        ctx.fillText(line.trim(), 208, ty);
        line = w + " ";
        ty += 15;
      } else {
        line += w + " ";
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), 208, ty);

    if (state.shorts.idx === 0) {
      // Nested picture-in-picture talking heads
      const t = Date.now() / 180;
      const boxes = [
        { x: 252, y: 174, w: 136, h: 190, headScale: 12, phase: 0 },
        { x: 336, y: 290, w: 44, h: 64, headScale: 4, phase: 1.5 },
        { x: 354, y: 316, w: 22, h: 32, headScale: 2, phase: 3.1 }
      ];
      boxes.forEach((b, i) => {
        drawBox(b.x, b.y, b.w, b.h, i % 2 === 0 ? "#24243a" : "#1a1a2e", "#64dfdf", 2);
        const talk = Math.sin(t + b.phase) > 0 ? 1 : 0;
        const hx = b.x + Math.floor((b.w - 10 * b.headScale) / 2);
        const hy = b.y + Math.floor((b.h - 7 * b.headScale) / 2) - talk * 2;
        drawSprite(SPRITES.creatorGirl, hx, hy, b.headScale);
        if (talk) {
          ctx.fillStyle = "#000000";
          ctx.fillRect(hx + b.headScale * 4, hy + b.headScale * 4, b.headScale * 2, b.headScale);
        }
      });
    } else if (state.shorts.idx === 1) {
      // Continuous one-direction 3D room corner rotation
      const fx = 252, fy = 174, fw = 136, fh = 190;
      drawBox(fx, fy, fw, fh, "#1a1426", "#64dfdf", 2);
      const t = (Date.now() / 1800) % 1; // 0..1 infinite loop
      const cornerX = fx + fw - Math.floor(t * fw);
      const topY = fy + 16;
      const botY = fy + fh - 22;

      // Left wall
      ctx.fillStyle = "#2b2140";
      ctx.beginPath();
      ctx.moveTo(fx + 2, fy + 2);
      ctx.lineTo(cornerX, topY);
      ctx.lineTo(cornerX, botY);
      ctx.lineTo(fx + 2, fy + fh - 2);
      ctx.closePath();
      ctx.fill();

      // Right wall
      ctx.fillStyle = "#3a2c54";
      ctx.beginPath();
      ctx.moveTo(cornerX, topY);
      ctx.lineTo(fx + fw - 2, fy + 2);
      ctx.lineTo(fx + fw - 2, fy + fh - 2);
      ctx.lineTo(cornerX, botY);
      ctx.closePath();
      ctx.fill();

      // Floor
      ctx.fillStyle = "#4e3d2e";
      ctx.beginPath();
      ctx.moveTo(fx + 2, fy + fh - 2);
      ctx.lineTo(cornerX, botY);
      ctx.lineTo(fx + fw - 2, fy + fh - 2);
      ctx.closePath();
      ctx.fill();

      // Ceiling
      ctx.fillStyle = "#1a1426";
      ctx.beginPath();
      ctx.moveTo(fx + 2, fy + 2);
      ctx.lineTo(cornerX, topY);
      ctx.lineTo(fx + fw - 2, fy + 2);
      ctx.closePath();
      ctx.fill();

      // Corner seam
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cornerX, topY);
      ctx.lineTo(cornerX, botY);
      ctx.stroke();

      // Live chat bar to the right
      drawBox(462, 56, 166, 360, "#12121e", "#64dfdf", 3);
      ctx.fillStyle = "#64dfdf";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText("LIVE CHAT", 474, 78);
      const chatMsgs = [
        ["@room_inspo", "omg so cozy!!"],
        ["@vibe_chk", "10/10 corner"],
        ["@lofi_fan", "need that rug!!"],
        ["@pixel_luvr", "SO CUTE AHHH"],
        ["@aesthetic", "lighting = peak"],
        ["@pals4life", "LEEEEROY JENKINSSSSS!"],
        ["@bestie99", "room tour pt 2?!"],
        ["@cozy_core", "obsessed w this"]
      ];
      const chatStep = Math.floor(Date.now() / 1100);
      for (let i = 0; i < 6; i++) {
        const msg = chatMsgs[(chatStep + i) % chatMsgs.length];
        const cy = 104 + i * 48;
        ctx.fillStyle = "#ffd447";
        ctx.font = "bold 11px 'Courier New', monospace";
        ctx.fillText(msg[0], 474, cy);
        ctx.fillStyle = "#ffffff";
        ctx.font = "11px 'Courier New', monospace";
        ctx.fillText(msg[1], 474, cy + 16);
      }
    } else if (state.mode === "REWARD_SHORTS" && state.shorts.idx === 2) {
      // Audio waveform + background color visualizer with 0:02 bass drop
      const fx = 248, fy = 158, fw = 144, fh = 210;
      const now = Date.now();
      const loopMs = now % 3000;
      const isDrop = loopMs >= 2000 && loopMs < 2450;
      const buildupStep = Math.floor(loopMs / 500);
      if (!isDrop && loopMs < 2000 && buildupStep !== state.shorts.lastBeat) {
        state.shorts.lastBeat = buildupStep;
        const notes = [330, 392, 440, 523];
        sfx.playTone(notes[buildupStep % 4], 0.14, "square", 0.06);
      }
      if (isDrop && !state.shorts.dropPlayed) {
        sfx.playTone(130, 0.45, "sawtooth", 0.18, 55);
        sfx.playTone(90, 0.45, "square", 0.12, 45);
        state.shorts.dropPlayed = true;
      } else if (!isDrop) {
        state.shorts.dropPlayed = false;
      }
      const beat = Math.floor(now / 350) % 4;
      const bgColors = ["#1a0f2e", "#2e0f3a", "#0f2e3a", "#3a1a0f"];
      drawBox(fx, fy, fw, fh, isDrop ? "#4a0e2e" : bgColors[beat], isDrop ? "#ffd447" : "#e84a7f", 2);

      // Bouncing waveform bars
      const bars = 11;
      const barW = 9;
      const startX = fx + 8;
      const midY = fy + fh / 2;
      for (let i = 0; i < bars; i++) {
        const amp = isDrop ? 150 : 18 + Math.abs(Math.sin(now / 140 + i * 0.65)) * 72;
        ctx.fillStyle = isDrop ? "#ffd447" : (i % 2 === 0 ? "#64dfdf" : "#ffd447");
        ctx.fillRect(startX + i * 12, Math.floor(midY - amp / 2), barW, Math.floor(amp));
      }
      ctx.fillStyle = isDrop ? "#ffd447" : "#ffffff";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isDrop ? "0:02 BASS DROP!" : `0:0${Math.floor(loopMs / 1000)}`, fx + 10, fy + 20);
    } else if (state.shorts.idx === 3) {
      // Vertical cage + spinning wheel + running hamster
      const fx = 248, fy = 158, fw = 144, fh = 210;
      drawBox(fx, fy, fw, fh, "#1a1824", "#ffd447", 2);
      // Cage bars
      ctx.fillStyle = "#444455";
      for (let bx = fx + 12; bx < fx + fw - 8; bx += 14) {
        ctx.fillRect(bx, fy + 2, 2, fh - 4);
      }
      // Bedding
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(fx + 2, fy + fh - 24, fw - 4, 22);

      // Spinning wheel
      const cx = fx + fw / 2;
      const cy = fy + 115;
      const r = 44;
      const angle = Date.now() / 120;
      ctx.strokeStyle = "#64dfdf";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = angle + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      // Hamster running at bottom of wheel
      const legBob = Math.sin(Date.now() / 55) * 3;
      ctx.fillStyle = "#f77f00";
      ctx.fillRect(cx - 12, cy + 20, 24, 14); // body
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(cx + 8, cy + 16, 8, 8);   // head
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 8, cy + 34 + legBob, 4, 5);
      ctx.fillRect(cx + 4, cy + 34 - legBob, 4, 5);
    } else {
      drawSprite(SPRITES.eleanor, 295, 195, 5);
    }
    if (state.shorts.likePop > 0) {
      drawSprite(SPRITES.heart, 308, 160 - (20 - state.shorts.likePop), 3);
    }

    ctx.fillStyle = isLiked ? "#e84a7f" : "#888899";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillText(`${isLiked ? "♥" : "♡"} ${card.likes.toLocaleString()}   (${state.shorts.idx + 1}/${s.cards.length})`, 212, 385);

    if (card.caption) {
      ctx.fillStyle = "#e0e0f0";
      ctx.font = "italic 13px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText(card.caption, W / 2, 412);
      ctx.textAlign = "left";
    }

    const allViewed = state.shorts.viewed.every(Boolean);
    const viewedCount = state.shorts.viewed.filter(Boolean).length;

    ctx.textAlign = "center";
    if (allViewed) {
      ctx.fillStyle = "#4ee88a";
      ctx.font = "bold 15px 'Courier New', monospace";
      ctx.fillText("★ ALL 4 WATCHED! VIBE UNLOCKED — ENTER: Back to House ★", W / 2, 452);
    } else {
      ctx.fillStyle = "#b8b8c8";
      ctx.font = "bold 15px 'Courier New', monospace";
      ctx.fillText(`UP/DOWN: Scroll  |  SPACE: Like  |  Watched: ${viewedCount}/${s.cards.length}`, W / 2, 452);
    }
    ctx.textAlign = "left";
  }

  function renderThread() {
    ctx.fillStyle = "#12101a";
    ctx.fillRect(0, 0, W, H);
    const t = DATA.rewards.thread;

    ctx.fillStyle = "#e84a7f";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.fillText(t.header, 32, 36);

    drawBox(32, 54, W - 64, 72, "#1e1a2b", "#ffffff", 3);
    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillText(t.postTitle, 48, 80);
    ctx.fillStyle = "#b8b8c8";
    ctx.font = "13px 'Courier New', monospace";
    ctx.fillText(`${t.originalPost}  |  ▲ ${state.thread.upvotes}`, 48, 106);

    drawBox(32, 140, W - 64, 275, "#0b0a10", "#64dfdf", 3);
    const windowSize = 5;
    const startIdx = Math.max(0, Math.min(state.thread.btnIdx - 2, t.items.length - windowSize));
    const visible = t.items.slice(startIdx, startIdx + windowSize);
    visible.forEach((item, offset) => {
      const idx = startIdx + offset;
      const ry = 160 + offset * 52;
      const active = idx === state.thread.btnIdx;
      const isLink = item.type === "link";
      drawBox(
        isLink ? 46 : 64,
        ry - 12,
        isLink ? W - 92 : W - 110,
        44,
        active ? "#1e1a2b" : "#12101a",
        active ? "#ffd447" : (isLink ? "#64dfdf" : "#444455"),
        2
      );
      ctx.fillStyle = active ? "#ffd447" : (isLink ? "#64dfdf" : "#b8b8c8");
      ctx.font = "bold 12px 'Courier New', monospace";
      ctx.fillText(`${active ? "> " : "  "}${item.author}${isLink ? " [LINK]" : ""}`, isLink ? 56 : 74, ry + 4);
      ctx.fillStyle = isLink ? "#64dfdf" : "#ffffff";
      ctx.font = "12px 'Courier New', monospace";
      ctx.fillText(item.text, isLink ? 72 : 90, ry + 22);

      const emoji = (state.thread.reactions || {})[idx];
      if (emoji) {
        const badgeColors = { "♥": "#e84a7f", "★": "#ffd447", "♪": "#64dfdf", "!": "#4caf50" };
        ctx.fillStyle = badgeColors[emoji] || "#ffd447";
        ctx.font = "bold 15px 'Courier New', monospace";
        ctx.fillText(`[${emoji}]`, W - 88, ry + 16);
      }
    });

    ctx.fillStyle = "#b8b8c8";
    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(t.instructions, W / 2, 450);
    ctx.textAlign = "left";
  }

  function renderRoblox() {
    ctx.fillStyle = "#101824";
    ctx.fillRect(0, 0, W, H);
    const r = DATA.rewards.roblox;

    ctx.fillStyle = "#64dfdf";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.fillText(`${r.header}  |  STARS: ${state.roblox.score}/2`, 32, 34);

    drawBox(32, 48, W - 64, 185, "#5eb5f7", "#ffffff", 3);
    ctx.fillStyle = "#4caf50";
    ctx.fillRect(35, 195, W - 70, 35);

    state.roblox.stars.forEach((s) => {
      if (!s.collected) drawSprite(SPRITES.star, s.x, s.y, 3);
    });

    // Center divider line
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(W / 2 - 1, 50, 2, 180);

    // Side labels
    ctx.fillStyle = "#4caf50";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("WATERMELON", W / 4 + 16, 72);
    ctx.fillStyle = "#e84a7f";
    ctx.fillText("PANCREAS", (W * 3) / 4 - 16, 72);

    // Big prompt + 5-second countdown
    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 18px 'Courier New', monospace";
    if (state.roblox.morph) {
      const secs = Math.ceil(state.roblox.morphTimer / 60);
      ctx.fillText(`YOU BECAME A ${state.roblox.morph.toUpperCase()}! (${secs}s)`, W / 2, 102);
    } else {
      const secs = Math.ceil(state.roblox.roundTimer / 60);
      ctx.fillText(`WATERMELON OR PANCREAS? (${secs})`, W / 2, 100);
      ctx.font = "bold 12px 'Courier New', monospace";
      ctx.fillText("USE LEFT / RIGHT ARROW KEYS TO CHOOSE!", W / 2, 118);
    }
    ctx.textAlign = "left";

    // Draw other Roblox avatars (19 + Eleanor = 20 total)
    state.roblox.others.forEach((o) => {
      if (o.morph === "watermelon") {
        drawSprite(SPRITES.watermelon, o.x, 168, 2);
      } else if (o.morph === "pancreas") {
        drawSprite(SPRITES.pancreas, o.x, 168, 2);
      } else {
        // Simple blocky Roblox avatar
        ctx.fillStyle = o.headColor;
        ctx.fillRect(Math.floor(o.x) + 4, 164, 12, 10);
        ctx.fillStyle = "#000000";
        ctx.fillRect(Math.floor(o.x) + 7, 167, 2, 2);
        ctx.fillRect(Math.floor(o.x) + 11, 167, 2, 2);
        ctx.fillStyle = o.shirtColor;
        ctx.fillRect(Math.floor(o.x) + 2, 174, 16, 12);
        ctx.fillStyle = "#2b4c7e";
        ctx.fillRect(Math.floor(o.x) + 3, 186, 6, 8);
        ctx.fillRect(Math.floor(o.x) + 11, 186, 6, 8);
      }
    });

    // Draw Eleanor
    const activeSprite = state.roblox.morph === "watermelon"
      ? SPRITES.watermelon
      : state.roblox.morph === "pancreas"
        ? SPRITES.pancreas
        : SPRITES.eleanor;
    drawSprite(activeSprite, state.roblox.avatarX, 162 + state.roblox.avatarY, 3);

    drawBox(32, 248, W - 64, 170, "#0b0f14", "#4caf50", 3);
    ctx.fillStyle = "#4caf50";
    ctx.font = "bold 13px 'Courier New', monospace";
    ctx.fillText(r.callStatus, 48, 274);

    const startLine = Math.max(0, state.roblox.lineIdx - 3);
    for (let i = startLine; i <= state.roblox.lineIdx; i++) {
      const item = r.transcript[i];
      const ly = 302 + (i - startLine) * 28;
      ctx.fillStyle = item.speaker === "ELEANOR" ? "#e84a7f" : "#ffd447";
      ctx.font = "bold 13px 'Courier New', monospace";
      ctx.fillText(`${item.speaker}:`, 48, ly);
      ctx.fillStyle = "#ffffff";
      ctx.font = "13px 'Courier New', monospace";
      ctx.fillText(item.text, 120, ly);
    }

    ctx.fillStyle = "#b8b8c8";
    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(r.instructions, W / 2, 450);
    ctx.textAlign = "left";
  }

  function renderFinale() {
    ctx.fillStyle = "#1a1028";
    ctx.fillRect(0, 0, W, H);

    for (const c of state.finale.confetti) {
      ctx.fillStyle = c.color;
      ctx.fillRect(Math.floor(c.x), Math.floor(c.y), 6, 6);
    }

    const f = DATA.finale;
    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 28px 'Courier New', monospace";
    ctx.fillText(f.heading, 145, 58);

    ctx.fillStyle = "#64dfdf";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillText(f.subheading, 235, 84);

    const bounce = Math.sin(state.finale.timer * 0.1) * 4;
    drawSprite(SPRITES.dad, 140, 108 + bounce, 3);
    drawSprite(SPRITES.eleanor, 245, 108 - bounce, 3);
    drawSprite(SPRITES.mom, 355, 108 + bounce, 3);
    drawSprite(SPRITES.liliana, 460, 108 - bounce, 3);

    drawBox(60, 170, W - 120, 240, "#000000", "#ffffff", 4);
    ctx.fillStyle = "#ffffff";
    ctx.font = "15px 'Courier New', monospace";
    f.messageLines.forEach((line, idx) => {
      ctx.fillText(line, 86, 206 + idx * 22);
    });

    ctx.fillStyle = "#e84a7f";
    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.fillText(f.signature, 86, 392);

    ctx.fillStyle = "#b8b8c8";
    ctx.font = "12px 'Courier New', monospace";
    ctx.fillText(f.replayHint, 170, 448);
  }

  // ==========================================================================
  // 8. MAIN LOOP
  // ==========================================================================
  let lastFrameTime = 0;
  const FRAME_MS = 1000 / 60;

  function loop(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const elapsed = timestamp - lastFrameTime;
    if (elapsed < FRAME_MS - 1) {
      requestAnimationFrame(loop);
      return;
    }
    lastFrameTime = timestamp - (elapsed % FRAME_MS);
    switch (state.mode) {
      case "INTRO":
        updateIntro();
        renderIntro();
        break;
      case "INTRO_STORY":
        updateIntroStory();
        renderIntroStory();
        break;
      case "ROOM":
        updateRoom();
        renderRoom();
        break;
      case "FLASH":
        updateFlash();
        renderFlash();
        break;
      case "ENCOUNTER":
        updateEncounter();
        renderEncounter();
        break;
      case "REWARD_SHORTS":
        updateShorts();
        renderShorts();
        break;
      case "REWARD_THREAD":
        updateThread();
        renderThread();
        break;
      case "REWARD_ROBLOX":
        updateRoblox();
        renderRoblox();
        break;
      case "FINALE":
        updateFinale();
        renderFinale();
        break;
    }

    const inNicholasRoom = state.mode === "ROOM" && state.nicholasStarted && !state.nicholasDefeated && (
      (state.roomId === "kitchen" && state.nicholasStage === 0) ||
      (state.roomId === "bathroom" && state.nicholasStage === 1) ||
      (state.roomId === "living" && state.nicholasStage === 2)
    );
    if (inNicholasRoom) {
      state.barkTimer++;
      if (state.barkTimer >= 55) {
        state.barkTimer = 0;
        sfx.bark();
      }
    }

    clearJustPressed();
    requestAnimationFrame(loop);
  }

  const urlScreen = new URLSearchParams(window.location.search).get("screen");
  if (urlScreen === "shorts") state.mode = "REWARD_SHORTS";
  else if (urlScreen === "foyer") state.mode = "ROOM";
  else if (urlScreen === "kitchen") { state.mode = "ROOM"; state.roomId = "kitchen"; }
  else if (urlScreen === "thread") state.mode = "REWARD_THREAD";
  else if (urlScreen === "roblox") state.mode = "REWARD_ROBLOX";
  else if (urlScreen === "finale") enterFinale();
  else if (urlScreen === "nicholas") {
    state.collected = { dad: true, mom: true, liliana: true };
    state.completed = { dad: true, mom: true, liliana: true };
    startEncounter("nicholas_0");
  }
  else if (urlScreen === "boss") {
    state.mode = "ROOM";
    state.roomId = "foyer";
    state.collected = { dad: true, mom: true, liliana: true };
    state.completed = { dad: true, mom: true, liliana: true };
    state.vibe = 100;
    state.player.x = 320;
    state.player.y = 180;
  }

  requestAnimationFrame(loop);
})();
