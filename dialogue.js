/**
 * ============================================================================
 * ELEANOR'S BIRTHDAY QUEST — CENTRALIZED DIALOGUE & CONTENT CONFIGURATION
 * ============================================================================
 * Edit any text in this file to customize the game's story, jokes,
 * room descriptions, encounter lines, parody screens, and birthday card!
 */

window.GAME_DATA = {
  // --------------------------------------------------------------------------
  // INTRO / TITLE SCREEN
  // --------------------------------------------------------------------------
  intro: {
    title: "ELEANOR'S BIRTHDAY QUEST",
    subtitle: "AN 8-BIT INTERACTIVE BIRTHDAY CARD",
    pressStart: "PRESS [ENTER] TO START",
    storyLines: [
      "* One day, Eleanor found she had lost her vibe. . .",
      "* which was especially terrible because it was her birthday!",
      "* Help Eleanor restore their vibe",
      "* by recovering their devices and doing what they want to do",
      "* Use ARROW KEYS (or WASD) to move, and ENTER / Z to interact!"
    ]
  },

  // --------------------------------------------------------------------------
  // HUD & ROOM NAMES
  // --------------------------------------------------------------------------
  hud: {
    vibeLabel: "VIBE",
    objectives: {
      start: "EXPLORE THE HOUSE — REACH 100% VIBE (0/3)",
      oneDown: "KEEP EXPLORING — 2 FAMILY MEMBERS LEFT",
      twoDown: "ALMOST THERE — 1 FAMILY MEMBER LEFT",
      ready: "100% VIBE! ENTER THE BIRTHDAY DOOR IN THE FOYER!"
    }
  },

  rooms: {
    foyer: {
      name: "FOYER",
      props: {
        photo: [
          "* A framed family photo hangs crookedly on the wall.",
          "* Everyone is smiling. Someone is holding a spatula.",
          "* This will not help your vibe."
        ],
        shoes: [
          "* A pile of sneakers by the front door.",
          "* One of them definitely belongs to Eleanor.",
          "* This will not help your vibe."
        ]
      }
    },
    kitchen: {
      name: "KITCHEN",
      enterPrompt: [
        "* There's your phone! Those shorts aren't going to watch",
        "  themselves!"
      ],
      props: {
        fridge: [
          "* The fridge is covered in magnets and grocery lists.",
          "* 'CHICKEN. EGGS. MORE PROTEIN.' — Dad",
          "* This will not help your vibe."
        ],
        stove: [
          "* A skillet sits on the stove, still warm.",
          "* This will not help your vibe."
        ]
      },
      itemPickup: [
        "* You found your PHONE on the kitchen counter!",
        "* Time to scroll the Shorts Feed..."
      ]
    },
    bathroom: {
      name: "BATHROOM",
      props: {
        mirror: [
          "* You look in the mirror.",
          "* Despite everything, it's still your birthday.",
          "* This will not help your vibe."
        ],
        tub: [
          "* The bathtub is ready for a 45-minute soak.",
          "* This will not help your vibe."
        ]
      },
      itemPickup: [
        "* You grabbed your HEADPHONES from the sink!",
        "* Time to check the BandLab thread..."
      ]
    },
    living: {
      name: "LIVING ROOM",
      props: {
        tv: [
          "* The XBox is ready to start a new game of Hogwart's Legacy.",
          "* This def won't help your vibe."
        ],
        tvAfter: [
          "* Set to play Roblox. That definitely supports your vibe."
        ],
        couch: [
          "* A comfy couch piled with throw pillows.",
          "* This won't help your vibe unless you have your headphones."
        ]
      },
      itemPickup: [
        "* You picked up the XBOX CONTROLLER from the couch!",
        "* Time to hop on Roblox with your bestie..."
      ]
    },
    lockedDoor: [
      "* The Birthday Door is sealed with festive tape.",
      "* Reach 100% VIBE by clearing all 3 rooms first!"
    ],
    nicholasIntro: [
      "* WOOF! WOOF! WOOF!",
      "* NICHOLAS the dog blocks the Birthday Door!",
      "* He wants to play GRAB ASS—",
      "* and he's running into the Kitchen to bite DAD'S FACE!",
      "* Your VIBE dropped to 0%! Pacify your dog to restore your vibe!"
    ],
    unlockedDoor: [
      "* The Birthday Door is glowing at 100% VIBE!",
      "* Step through to claim your birthday surprise..."
    ]
  },

  // --------------------------------------------------------------------------
  // ENCOUNTERS (WITH HP STAKES & TACTICAL ACT/VIBE)
  // --------------------------------------------------------------------------
  encounters: {
    dad: {
      id: "dad",
      name: "DAD",
      title: "THE PROTEIN WARDEN",
      introLines: [
        "* 'Hey! You haven't eaten anything but sour patch kids",
        "   and chocolate milk all day. Eat some protein or there",
        "   will be no shorts for you!'"
      ],
      speechBubble: "EAT YOUR\nPROTEIN!",
      actChoices: [
        {
          label: "NEGOTIATE",
          calm: true,
          response: [
            "* You suggest half now and half after birthday cake.",
            "* DAD squints... '60/40.' (Bullets slowed down!)"
          ]
        },
        {
          label: "STALL",
          calm: true,
          response: [
            "* You ask DAD how the collards are doing in the garden.",
            "* DAD gets distracted! (Bullets slowed down!)"
          ]
        },
        {
          label: "COMPLIMENT",
          calm: false,
          response: [
            "* You tell Dad his spicy peanut chicken looks amazing!",
            "* DAD beams with pride!"
          ]
        }
      ],
      itemVibeText: [
        "* You take a tactical sip of iced water.",
        "* +6 VIBE HP restored!"
      ],
      dodgeFlavor: "* DODGE THE FLYING PROTEIN! (ARROW KEYS / WASD)",
      failLines: [
        "* DAD'S PROTEIN LECTURE OVERWHELMED YOUR VIBE!",
        "* You retreated to the kitchen doorway. Try again!"
      ],
      winLines: [
        "* DAD nods approvingly and steps aside.",
        "* 'OK, you can just fill up on birthday cake and brain rot.",
        "   But tomorrow. . .'"
      ]
    },

    mom: {
      id: "mom",
      name: "MOM",
      title: "THE SHOWER NEGOTIATOR",
      introLines: [
        "* MOM appears holding a freshly folded bath towel!",
        "* 'Eleanor, you haven't showered in a week!'"
      ],
      speechBubble: "SHOWER\nTIME NOW!",
      actChoices: [
        {
          label: "RIGHT AFTER THIS",
          calm: true,
          response: [
            "* You promise: 'Right after this round, I swear!'",
            "* MOM checks her watch. (Bullets slowed down!)"
          ]
        },
        {
          label: "CHECK TOWEL",
          calm: true,
          response: [
            "* You admire how fluffy the towel is.",
            "* MOM smiles! (Bullets slowed down!)"
          ]
        },
        {
          label: "BIRTHDAY CARD",
          calm: false,
          response: [
            "* You remind MOM it's your literal birthday.",
            "* MOM laughs. 'Fine, 5 more minutes!'"
          ]
        }
      ],
      itemVibeText: [
        "* You mentally queue up your next playlist.",
        "* +6 VIBE HP restored!"
      ],
      dodgeFlavor: "* WEAVE THROUGH THE PERSUASION BUBBLES!",
      failLines: [
        "* YOU GOT TALKED INTO TAKING A 45-MINUTE SHOWER!",
        "* You stepped back into the hallway. Try again!"
      ],
      winLines: [
        "* MOM laughs, hanging up the bath towel,",
        "* and tells you not to forget your promise. (You will).",
        "* Go grab your item to boost your VIBE!"
      ]
    },

    liliana: {
      id: "liliana",
      name: "LILIANA",
      title: "THE HOGWARTS LEGACY LOOP",
      introLines: [
        "* LILIANA approaches holding a controller with intense focus.",
        "* 'Eleanor!! Help me make a new Hogwarts Legacy character!'"
      ],
      speechBubble: "NEW SAVE\nFILE #9999!",
      actChoices: [
        {
          label: "RANDOMIZE",
          calm: true,
          response: [
            "* You suggest hitting Randomize and rolling with it.",
            "* LILIANA gasps! (Bullets slowed down!)"
          ]
        },
        {
          label: "PICK HOUSE",
          calm: true,
          response: [
            "* You declare: 'Just pick a house and start!'",
            "* LILIANA hesitates... (Bullets slowed down!)"
          ]
        },
        {
          label: "SPEEDRUN",
          calm: false,
          response: [
            "* You bet she can't finish in 30 seconds.",
            "* LILIANA accepts the challenge!"
          ]
        }
      ],
      itemVibeText: [
        "* Take a screenshot of nothing just to make her wait.",
        "* +6 VIBE HP restored!"
      ],
      dodgeFlavor: "* DODGE THE SORTING HATS & NAME-TAG PROMPTS!",
      failLines: [
        "* YOU GOT TRAPPED IN CHARACTER CREATION FOR 3 HOURS!",
        "* You escaped back to the doorway. Try again!"
      ],
      winLines: [
        "* LILIANA puts the controller down.",
        "* 'I'll let you play Roblox since it's your birthday.'",
        "* Go grab your item to boost your VIBE!"
      ]
    },
    nicholas_0: {
      id: "nicholas_0",
      name: "NICHOLAS",
      title: "THE GRAB-ASS HOUND",
      speechBubble: "WOOF!\nGRAB ASS!",
      introLines: [
        "* NICHOLAS cornered DAD in the Kitchen!",
        "* 'WOOF! Play grab ass with me or I bite Dad's face!'"
      ],
      actChoices: [
        { label: "DODGE LUNGE", calm: true, response: ["* You sidestep Nicholas's grab-ass lunge! He bonks the fridge."] },
        { label: "GET HIS GOONIES", calm: true, response: ["* His goonies are already got,", "* but he appreciates the gesture."] },
        { label: "BELLY RUB", calm: false, response: ["* You scratch behind his ears. His tail starts wagging!"] }
      ],
      itemVibeText: ["* You take a deep breath.", "* +6 VIBE HP restored!"],
      dodgeFlavor: "* DODGE THE LITTLE RED CRAYONS!",
      failLines: ["* NICHOLAS tackled you into the pantry! Try again!"],
      winLines: [
        "* NICHOLAS lets Dad go—but bolts into the BATHROOM!",
        "* 'ARF! Next up: MOM'S FACE!'"
      ]
    },
    nicholas_1: {
      id: "nicholas_1",
      name: "NICHOLAS",
      title: "THE GRAB-ASS HOUND",
      speechBubble: "ARF!\nMOM'S FACE!",
      introLines: [
        "* NICHOLAS has MOM cornered by the sink!",
        "* 'GRRR-WOOF! Grab ass time!'"
      ],
      actChoices: [
        { label: "SCRUB HIS SCROTE", calm: true, response: ["* Mmmm. Damp."] },
        { label: "SQUEAK TOY", calm: true, response: ["* You squeak a rubber duck. Nicholas is instantly distracted!"] },
        { label: "GOOD BOY", calm: false, response: ["* You tell him he's a good boy. He looks conflicted."] }
      ],
      itemVibeText: ["* You take a deep breath.", "* +6 VIBE HP restored!"],
      dodgeFlavor: "* DODGE THE LITTLE RED CRAYONS!",
      failLines: ["* NICHOLAS knocked over the shampoo! Try again!"],
      winLines: [
        "* NICHOLAS spares Mom—and sprints into the LIVING ROOM!",
        "* 'WOOF! LILIANA'S FACE IS NEXT!'"
      ]
    },
    nicholas_2: {
      id: "nicholas_2",
      name: "NICHOLAS",
      title: "THE GRAB-ASS HOUND",
      speechBubble: "FINAL\nZOOMIES!",
      introLines: [
        "* NICHOLAS is on the couch, eyeing LILIANA'S FACE!",
        "* 'FINAL ROUND OF GRAB ASS, ELEANOR!'"
      ],
      actChoices: [
        { label: "SCRATCH EARS", calm: true, response: ["* You hit the sweet spot behind Nicholas's ear!"] },
        { label: "FEED HIM FLEENUSES", calm: true, response: ["* The less said about this, the better. . ."] },
        { label: "BIRTHDAY HUG", calm: false, response: ["* You give Nicholas a big birthday hug. He melts!"] }
      ],
      itemVibeText: ["* You take a deep breath.", "* +6 VIBE HP restored!"],
      dodgeFlavor: "* DODGE THE LITTLE RED CRAYONS!",
      failLines: ["* NICHOLAS zoomed right past you! Try again!"],
      winLines: [
        "* NICHOLAS flops onto the rug, totally tuckered out!",
        "* Everyone's faces are safe, and your VIBE is 100% RESTORED!",
        "* Head back to the Birthday Door in the Foyer!"
      ]
    }
  },

  // --------------------------------------------------------------------------
  // PARODY REWARD SCREENS
  // --------------------------------------------------------------------------
  rewards: {
    shorts: {
      header: "ELEANOR'S SHORTS FEED",
      instructions: "UP/DOWN: Scroll  |  SPACE: Like  |  ENTER: Back to House",
      cards: [
        {
          creator: "@react_queen_99",
          title: "Me reacting to a video of me reacting to a video of me reacting to a video of myself.",
          caption: "",
          likes: 42100
        },
        {
          creator: "@cozy_pixels",
          title: "Rating Every Corner of My Room",
          caption: "10/10 lighting, 10/10 vibes, 0/10 chores.",
          likes: 128000
        },
        {
          creator: "@late_night_lore",
          title: "Why This 3-Second Audio Clip Slaps",
          caption: "Wait for the bass drop at 0:02...",
          likes: 89400
        },
        {
          creator: "@hamster_watch",
          title: "I think my hamster is immortal",
          caption: "day 4,218 on the wheel...",
          likes: 999000
        }
      ]
    },

    thread: {
      header: "BANDLAB THREAD",
      postTitle: "Birthday Beat Share — Drop your BandLab links!",
      originalPost: "Posted 2m ago: Share what you've been making!",
      instructions: "UP/DOWN: Scroll  |  SPACE: React/Play  |  X/ESC: Back",
      items: [
        { type: "link", author: "@maya_beats", text: "bandlab.com/track/midnight-lofi-v2" },
        { type: "reply", author: "@sam_synths", text: "the bassline on this is so cozy" },
        { type: "reply", author: "@chloe_keys", text: "adding this to my study playlist rn" },
        { type: "link", author: "@sam_synths", text: "bandlab.com/track/bday-arcade-jam" },
        { type: "reply", author: "@maya_beats", text: "8-bit birthday energy!!" },
        { type: "reply", author: "@leo_bass", text: "the synth lead goes crazy" },
        { type: "link", author: "@chloe_keys", text: "bandlab.com/track/rainy-piano-loop" },
        { type: "reply", author: "@eleanor_vibes", text: "wait this actually slaps" }
      ]
    },

    roblox: {
      header: "ROBLOX LOBBY + LIVE CALL",
      instructions: "LEFT/RIGHT: Pick Side  |  UP: Jump  |  ENTER: Next / Finish",
      callStatus: "ON CALL WITH: BESTIE (01:42:18)",
      transcript: [
        { speaker: "FRIEND", text: "ok but being a watermelon is literally S-tier" },
        { speaker: "ELEANOR", text: "nah pancreas has way better aerodynamics" },
        { speaker: "FRIEND", text: "bro you're an organ. watermelons are refreshing!" },
        { speaker: "ELEANOR", text: "pancreas regulates blood sugar, what does melon do" },
        { speaker: "FRIEND", text: "it sits on the grass looking majestic and green" },
        { speaker: "ELEANOR", text: "pancreas gang for life, happy birthday to me lol" }
      ]
    }
  },

  // --------------------------------------------------------------------------
  // FINALE: THE BIRTHDAY CARD SCREEN
  // --------------------------------------------------------------------------
  finale: {
    heading: "HAPPY BIRTHDAY, HOMIE!",
    subheading: "100% VIBE ACHIEVED",
    messageLines: [
      "It's amazing sharing a life with you and",
      "we're all so grateful that you are who you",
      "are and you love what you love. We hope you",
      "enjoy your last year of tweendom.",
      "",
      "If there's anything we can do to make this",
      "a safer, more loving space for you, please",
      "don't hesitate to let us know how.",
      "",
      "We love you so much!"
    ],
    signature: "- Daddy, Mommy, Liliana, & Nan",
    replayHint: "Press ENTER to replay from the Foyer or press ESC to exit"
  }
};
