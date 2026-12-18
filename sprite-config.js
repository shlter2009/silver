// Image paths, optional crop [x,y,width,height], foot anchors and animation speeds.
window.SPRITE_CONFIG={
  "sources": {
    "player-movement.png": [
      [
        [
          0,
          0,
          322,
          315
        ],
        [
          322,
          0,
          646,
          315
        ],
        [
          646,
          0,
          985,
          315
        ],
        [
          985,
          0,
          1284,
          315
        ]
      ],
      [
        [
          0,
          315,
          322,
          620
        ],
        [
          322,
          315,
          646,
          620
        ],
        [
          646,
          315,
          985,
          620
        ],
        [
          985,
          315,
          1284,
          620
        ]
      ],
      [
        [
          0,
          620,
          330,
          923
        ],
        [
          330,
          620,
          650,
          923
        ],
        [
          650,
          620,
          985,
          923
        ],
        [
          985,
          620,
          1284,
          923
        ]
      ],
      [
        [
          0,
          923,
          322,
          1225
        ],
        [
          322,
          923,
          646,
          1225
        ],
        [
          646,
          923,
          985,
          1225
        ],
        [
          985,
          923,
          1284,
          1225
        ]
      ]
    ],
    "player-shoot.png": [
      [
        [
          55,
          100,
          443,
          690
        ],
        [
          448,
          100,
          1040,
          690
        ],
        [
          1100,
          100,
          1720,
          690
        ],
        [
          1740,
          15,
          2120,
          690
        ]
      ]
    ],
    "beam-effect.png": [
      [
        [
          0,
          185,
          370,
          530
        ],
        [
          495,
          50,
          1075,
          675
        ],
        [
          1080,
          50,
          1650,
          675
        ],
        [
          1655,
          50,
          2172,
          675
        ]
      ]
    ],
    "eunjun-walk.png": [
      [
        [
          50,
          0,
          370,
          371
        ],
        [
          385,
          0,
          710,
          371
        ],
        [
          725,
          0,
          1055,
          371
        ],
        [
          1065,
          0,
          1448,
          371
        ]
      ],
      [
        [
          50,
          371,
          370,
          711
        ],
        [
          385,
          371,
          710,
          711
        ],
        [
          725,
          371,
          1055,
          711
        ],
        [
          1065,
          371,
          1448,
          711
        ]
      ],
      [
        [
          50,
          711,
          370,
          1086
        ],
        [
          385,
          711,
          710,
          1086
        ],
        [
          725,
          711,
          1055,
          1086
        ],
        [
          1065,
          711,
          1448,
          1086
        ]
      ]
    ],
    "eunjun-dash-aura.png": [
      [
        [
          0,
          0,
          535,
          724
        ],
        [
          535,
          0,
          1075,
          724
        ],
        [
          1075,
          0,
          1615,
          724
        ],
        [
          1615,
          0,
          2172,
          724
        ]
      ]
    ]
  },
  "frames": {
    "player-movement-0-0": {
      "file": "player-movement-0-0.png",
      "sourceRect": [
        0,
        0,
        322,
        315
      ],
      "trim": [
        77,
        25,
        259,
        309
      ],
      "width": 182,
      "height": 284,
      "anchor": [
        0.511,
        0.9824
      ]
    },
    "player-movement-0-1": {
      "file": "player-movement-0-1.png",
      "sourceRect": [
        322,
        0,
        646,
        315
      ],
      "trim": [
        69,
        25,
        255,
        311
      ],
      "width": 186,
      "height": 286,
      "anchor": [
        0.5027,
        0.9755
      ]
    },
    "player-movement-0-2": {
      "file": "player-movement-0-2.png",
      "sourceRect": [
        646,
        0,
        985,
        315
      ],
      "trim": [
        66,
        25,
        253,
        311
      ],
      "width": 187,
      "height": 286,
      "anchor": [
        0.4572,
        0.965
      ]
    },
    "player-movement-0-3": {
      "file": "player-movement-0-3.png",
      "sourceRect": [
        985,
        0,
        1284,
        315
      ],
      "trim": [
        12,
        28,
        270,
        309
      ],
      "width": 258,
      "height": 281,
      "anchor": [
        0.4845,
        0.9644
      ]
    },
    "player-movement-1-0": {
      "file": "player-movement-1-0.png",
      "sourceRect": [
        0,
        315,
        322,
        620
      ],
      "trim": [
        16,
        6,
        257,
        297
      ],
      "width": 241,
      "height": 291,
      "anchor": [
        0.5913,
        0.9725
      ]
    },
    "player-movement-1-1": {
      "file": "player-movement-1-1.png",
      "sourceRect": [
        322,
        315,
        646,
        620
      ],
      "trim": [
        15,
        7,
        250,
        298
      ],
      "width": 235,
      "height": 291,
      "anchor": [
        0.6106,
        0.9931
      ]
    },
    "player-movement-1-2": {
      "file": "player-movement-1-2.png",
      "sourceRect": [
        646,
        315,
        985,
        620
      ],
      "trim": [
        11,
        7,
        243,
        298
      ],
      "width": 232,
      "height": 291,
      "anchor": [
        0.6336,
        0.9656
      ]
    },
    "player-movement-1-3": {
      "file": "player-movement-1-3.png",
      "sourceRect": [
        985,
        315,
        1284,
        620
      ],
      "trim": [
        43,
        11,
        298,
        299
      ],
      "width": 255,
      "height": 288,
      "anchor": [
        0.4715,
        0.9652
      ]
    },
    "player-movement-2-0": {
      "file": "player-movement-2-0.png",
      "sourceRect": [
        0,
        620,
        330,
        923
      ],
      "trim": [
        74,
        4,
        325,
        291
      ],
      "width": 251,
      "height": 287,
      "anchor": [
        0.3486,
        0.9652
      ]
    },
    "player-movement-2-1": {
      "file": "player-movement-2-1.png",
      "sourceRect": [
        330,
        620,
        650,
        923
      ],
      "trim": [
        58,
        4,
        316,
        296
      ],
      "width": 258,
      "height": 292,
      "anchor": [
        0.3624,
        0.9863
      ]
    },
    "player-movement-2-2": {
      "file": "player-movement-2-2.png",
      "sourceRect": [
        650,
        620,
        985,
        923
      ],
      "trim": [
        62,
        4,
        319,
        296
      ],
      "width": 257,
      "height": 292,
      "anchor": [
        0.3619,
        0.9658
      ]
    },
    "player-movement-2-3": {
      "file": "player-movement-2-3.png",
      "sourceRect": [
        985,
        620,
        1284,
        923
      ],
      "trim": [
        66,
        9,
        294,
        296
      ],
      "width": 228,
      "height": 287,
      "anchor": [
        0.5241,
        0.9652
      ]
    },
    "player-movement-3-0": {
      "file": "player-movement-3-0.png",
      "sourceRect": [
        0,
        923,
        322,
        1225
      ],
      "trim": [
        63,
        2,
        256,
        287
      ],
      "width": 193,
      "height": 285,
      "anchor": [
        0.5311,
        0.993
      ]
    },
    "player-movement-3-1": {
      "file": "player-movement-3-1.png",
      "sourceRect": [
        322,
        923,
        646,
        1225
      ],
      "trim": [
        63,
        3,
        248,
        288
      ],
      "width": 185,
      "height": 285,
      "anchor": [
        0.527,
        0.9684
      ]
    },
    "player-movement-3-2": {
      "file": "player-movement-3-2.png",
      "sourceRect": [
        646,
        923,
        985,
        1225
      ],
      "trim": [
        60,
        3,
        245,
        289
      ],
      "width": 185,
      "height": 286,
      "anchor": [
        0.5378,
        0.9685
      ]
    },
    "player-movement-3-3": {
      "file": "player-movement-3-3.png",
      "sourceRect": [
        985,
        923,
        1284,
        1225
      ],
      "trim": [
        66,
        5,
        284,
        286
      ],
      "width": 218,
      "height": 281,
      "anchor": [
        0.4335,
        0.9715
      ]
    },
    "player-shoot-0-0": {
      "file": "player-shoot-0-0.png",
      "sourceRect": [
        55,
        100,
        443,
        690
      ],
      "trim": [
        35,
        46,
        377,
        564
      ],
      "width": 342,
      "height": 518,
      "anchor": [
        0.4971,
        0.971
      ]
    },
    "player-shoot-0-1": {
      "file": "player-shoot-0-1.png",
      "sourceRect": [
        448,
        100,
        1040,
        690
      ],
      "trim": [
        14,
        37,
        578,
        564
      ],
      "width": 564,
      "height": 527,
      "anchor": [
        0.6977,
        0.9734
      ]
    },
    "player-shoot-0-2": {
      "file": "player-shoot-0-2.png",
      "sourceRect": [
        1100,
        100,
        1720,
        690
      ],
      "trim": [
        23,
        37,
        597,
        564
      ],
      "width": 574,
      "height": 527,
      "anchor": [
        0.2936,
        0.9715
      ]
    },
    "player-shoot-0-3": {
      "file": "player-shoot-0-3.png",
      "sourceRect": [
        1740,
        15,
        2120,
        690
      ],
      "trim": [
        28,
        17,
        342,
        649
      ],
      "width": 314,
      "height": 632,
      "anchor": [
        0.5159,
        0.9778
      ]
    },
    "beam-effect-0-0": {
      "file": "beam-effect-0-0.png",
      "sourceRect": [
        0,
        185,
        370,
        530
      ],
      "trim": [
        42,
        53,
        332,
        300
      ],
      "width": 290,
      "height": 247,
      "anchor": [
        0.5,
        1
      ]
    },
    "beam-effect-0-1": {
      "file": "beam-effect-0-1.png",
      "sourceRect": [
        495,
        50,
        1075,
        675
      ],
      "trim": [
        24,
        30,
        554,
        592
      ],
      "width": 530,
      "height": 562,
      "anchor": [
        0.5,
        1
      ]
    },
    "beam-effect-0-2": {
      "file": "beam-effect-0-2.png",
      "sourceRect": [
        1080,
        50,
        1650,
        675
      ],
      "trim": [
        20,
        30,
        545,
        592
      ],
      "width": 525,
      "height": 562,
      "anchor": [
        0.5,
        1
      ]
    },
    "beam-effect-0-3": {
      "file": "beam-effect-0-3.png",
      "sourceRect": [
        1655,
        50,
        2172,
        675
      ],
      "trim": [
        14,
        30,
        499,
        592
      ],
      "width": 485,
      "height": 562,
      "anchor": [
        0.5,
        1
      ]
    },
    "eunjun-walk-0-0": {
      "file": "eunjun-walk-0-0.png",
      "sourceRect": [
        50,
        0,
        370,
        371
      ],
      "trim": [
        41,
        24,
        294,
        362
      ],
      "width": 253,
      "height": 338,
      "anchor": [
        0.5474,
        0.9763
      ]
    },
    "eunjun-walk-0-1": {
      "file": "eunjun-walk-0-1.png",
      "sourceRect": [
        385,
        0,
        710,
        371
      ],
      "trim": [
        24,
        25,
        271,
        363
      ],
      "width": 247,
      "height": 338,
      "anchor": [
        0.5385,
        0.9763
      ]
    },
    "eunjun-walk-0-2": {
      "file": "eunjun-walk-0-2.png",
      "sourceRect": [
        725,
        0,
        1055,
        371
      ],
      "trim": [
        25,
        24,
        281,
        366
      ],
      "width": 256,
      "height": 342,
      "anchor": [
        0.5586,
        0.9766
      ]
    },
    "eunjun-walk-0-3": {
      "file": "eunjun-walk-0-3.png",
      "sourceRect": [
        1065,
        0,
        1448,
        371
      ],
      "trim": [
        25,
        24,
        274,
        366
      ],
      "width": 249,
      "height": 342,
      "anchor": [
        0.5582,
        0.9766
      ]
    },
    "eunjun-walk-1-0": {
      "file": "eunjun-walk-1-0.png",
      "sourceRect": [
        50,
        371,
        370,
        711
      ],
      "trim": [
        84,
        5,
        283,
        335
      ],
      "width": 199,
      "height": 330,
      "anchor": [
        0.4698,
        0.9758
      ]
    },
    "eunjun-walk-1-1": {
      "file": "eunjun-walk-1-1.png",
      "sourceRect": [
        385,
        371,
        710,
        711
      ],
      "trim": [
        62,
        5,
        260,
        340
      ],
      "width": 198,
      "height": 335,
      "anchor": [
        0.4798,
        0.9612
      ]
    },
    "eunjun-walk-1-2": {
      "file": "eunjun-walk-1-2.png",
      "sourceRect": [
        725,
        371,
        1055,
        711
      ],
      "trim": [
        70,
        4,
        268,
        340
      ],
      "width": 198,
      "height": 336,
      "anchor": [
        0.4975,
        0.9613
      ]
    },
    "eunjun-walk-1-3": {
      "file": "eunjun-walk-1-3.png",
      "sourceRect": [
        1065,
        371,
        1448,
        711
      ],
      "trim": [
        66,
        5,
        263,
        340
      ],
      "width": 197,
      "height": 335,
      "anchor": [
        0.5152,
        0.9642
      ]
    },
    "eunjun-walk-2-0": {
      "file": "eunjun-walk-2-0.png",
      "sourceRect": [
        50,
        711,
        370,
        1086
      ],
      "trim": [
        57,
        0,
        295,
        358
      ],
      "width": 238,
      "height": 358,
      "anchor": [
        0.5021,
        0.9777
      ]
    },
    "eunjun-walk-2-1": {
      "file": "eunjun-walk-2-1.png",
      "sourceRect": [
        385,
        711,
        710,
        1086
      ],
      "trim": [
        44,
        0,
        279,
        358
      ],
      "width": 235,
      "height": 358,
      "anchor": [
        0.4766,
        0.9777
      ]
    },
    "eunjun-walk-2-2": {
      "file": "eunjun-walk-2-2.png",
      "sourceRect": [
        725,
        711,
        1055,
        1086
      ],
      "trim": [
        49,
        0,
        286,
        358
      ],
      "width": 237,
      "height": 358,
      "anchor": [
        0.5021,
        0.9777
      ]
    },
    "eunjun-walk-2-3": {
      "file": "eunjun-walk-2-3.png",
      "sourceRect": [
        1065,
        711,
        1448,
        1086
      ],
      "trim": [
        56,
        0,
        290,
        358
      ],
      "width": 234,
      "height": 358,
      "anchor": [
        0.4786,
        0.9749
      ]
    },
    "eunjun-dash-aura-0-0": {
      "file": "eunjun-dash-aura-0-0.png",
      "sourceRect": [
        0,
        0,
        535,
        724
      ],
      "trim": [
        20,
        20,
        535,
        704
      ],
      "width": 515,
      "height": 684,
      "anchor": [
        0.4942,
        0.9751
      ]
    },
    "eunjun-dash-aura-0-1": {
      "file": "eunjun-dash-aura-0-1.png",
      "sourceRect": [
        535,
        0,
        1075,
        724
      ],
      "trim": [
        0,
        20,
        540,
        661
      ],
      "width": 540,
      "height": 641,
      "anchor": [
        0.5019,
        0.9719
      ]
    },
    "eunjun-dash-aura-0-2": {
      "file": "eunjun-dash-aura-0-2.png",
      "sourceRect": [
        1075,
        0,
        1615,
        724
      ],
      "trim": [
        0,
        20,
        504,
        704
      ],
      "width": 504,
      "height": 684,
      "anchor": [
        0.5278,
        0.9781
      ]
    },
    "eunjun-dash-aura-0-3": {
      "file": "eunjun-dash-aura-0-3.png",
      "sourceRect": [
        1615,
        0,
        2172,
        724
      ],
      "trim": [
        0,
        20,
        523,
        661
      ],
      "width": 523,
      "height": 641,
      "anchor": [
        0.5067,
        0.9704
      ]
    }
  },
  "anchors": {
    "player": [
      0.5,
      1
    ],
    "enemy": [
      0.5,
      1
    ]
  },
  "fps": {
    "playerWalk": 8,
    "enemyWalk": 7,
    "dash": 12,
    "beam": 16
  },
  "playerBodyHeight": 58,
  "enemyBodyHeight": 61,
  "muzzles": {
    "down": [
      0,
      -12
    ],
    "left": [
      -34,
      -29
    ],
    "right": [
      35,
      -29
    ],
    "up": [
      4,
      -65
    ]
  }
};
