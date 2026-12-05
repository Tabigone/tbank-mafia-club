import type { ClubState } from './club';
const initial: ClubState = {
  "demo": true,
  "players": [
    {
      "id": "p0",
      "nickname": "Фантом",
      "active": true
    },
    {
      "id": "p1",
      "nickname": "Лиса",
      "active": true
    },
    {
      "id": "p2",
      "nickname": "Профессор",
      "active": true
    },
    {
      "id": "p3",
      "nickname": "Тень",
      "active": true
    },
    {
      "id": "p4",
      "nickname": "Вишня",
      "active": true
    },
    {
      "id": "p5",
      "nickname": "Космос",
      "active": true
    },
    {
      "id": "p6",
      "nickname": "Север",
      "active": true
    },
    {
      "id": "p7",
      "nickname": "Марта",
      "active": true
    },
    {
      "id": "p8",
      "nickname": "Джаз",
      "active": true
    },
    {
      "id": "p9",
      "nickname": "Тихий",
      "active": true
    },
    {
      "id": "p10",
      "nickname": "Искра",
      "active": true
    },
    {
      "id": "p11",
      "nickname": "Май",
      "active": true
    },
    {
      "id": "p12",
      "nickname": "Шторм",
      "active": true
    },
    {
      "id": "p13",
      "nickname": "Соня",
      "active": true
    },
    {
      "id": "p14",
      "nickname": "Честер",
      "active": true
    },
    {
      "id": "p15",
      "nickname": "Рысь",
      "active": true
    },
    {
      "id": "p16",
      "nickname": "Ник",
      "active": true
    },
    {
      "id": "p17",
      "nickname": "Алиса",
      "active": true
    }
  ],
  "seasons": [
    {
      "id": "test-season",
      "name": "Тестовый сезон",
      "openedAt": "2026-12-02T12:00:00Z",
      "closedAt": null,
      "members": [
        "p0",
        "p1",
        "p2",
        "p3",
        "p4",
        "p5",
        "p6",
        "p7",
        "p8",
        "p9",
        "p10",
        "p11",
        "p12",
        "p13",
        "p14",
        "p15",
        "p16",
        "p17"
      ]
    }
  ],
  "games": [
    {
      "id": "test-game-1",
      "seasonId": "test-season",
      "date": "2026-12-02",
      "winner": "red",
      "entries": [
        {
          "playerId": "p0",
          "seat": 1,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0.1,
          "extra": -0.1
        },
        {
          "playerId": "p1",
          "seat": 2,
          "role": "Шериф",
          "base": 1,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p2",
          "seat": 3,
          "role": "Мафия",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p3",
          "seat": 4,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p4",
          "seat": 5,
          "role": "Дон",
          "base": 0,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p5",
          "seat": 6,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.1,
          "extraMinus": 0.1,
          "extra": 0
        },
        {
          "playerId": "p6",
          "seat": 7,
          "role": "Мафия",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p7",
          "seat": 8,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p8",
          "seat": 9,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p9",
          "seat": 10,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        }
      ],
      "firstKilled": "p0",
      "bestMove": [
        3,
        5,
        7
      ],
      "comment": "Тестовая игра. Вымышленные результаты для проверки сайта."
    },
    {
      "id": "test-game-2",
      "seasonId": "test-season",
      "date": "2026-12-02",
      "winner": "black",
      "entries": [
        {
          "playerId": "p3",
          "seat": 1,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p4",
          "seat": 2,
          "role": "Шериф",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p5",
          "seat": 3,
          "role": "Мафия",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p6",
          "seat": 4,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p7",
          "seat": 5,
          "role": "Дон",
          "base": 1,
          "extraPlus": 0.2,
          "extraMinus": 0.1,
          "extra": 0.1
        },
        {
          "playerId": "p8",
          "seat": 6,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p9",
          "seat": 7,
          "role": "Мафия",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p10",
          "seat": 8,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p11",
          "seat": 9,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p12",
          "seat": 10,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0.1,
          "extra": 0.2
        }
      ],
      "firstKilled": "p4",
      "bestMove": [
        3,
        5,
        7
      ],
      "comment": "Тестовая игра. Вымышленные результаты для проверки сайта."
    },
    {
      "id": "test-game-3",
      "seasonId": "test-season",
      "date": "2026-12-03",
      "winner": "red",
      "entries": [
        {
          "playerId": "p6",
          "seat": 1,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p7",
          "seat": 2,
          "role": "Шериф",
          "base": 1,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p8",
          "seat": 3,
          "role": "Мафия",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p9",
          "seat": 4,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.3,
          "extraMinus": 0.1,
          "extra": 0.2
        },
        {
          "playerId": "p10",
          "seat": 5,
          "role": "Дон",
          "base": 0,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p11",
          "seat": 6,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p12",
          "seat": 7,
          "role": "Мафия",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p13",
          "seat": 8,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p14",
          "seat": 9,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0.1,
          "extra": -0.1
        },
        {
          "playerId": "p15",
          "seat": 10,
          "role": "Мирный",
          "base": 1,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        }
      ],
      "firstKilled": "p6",
      "bestMove": [
        3,
        5,
        7
      ],
      "comment": "Тестовая игра. Вымышленные результаты для проверки сайта."
    },
    {
      "id": "test-game-4",
      "seasonId": "test-season",
      "date": "2026-12-03",
      "winner": "black",
      "entries": [
        {
          "playerId": "p9",
          "seat": 1,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p10",
          "seat": 2,
          "role": "Шериф",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p11",
          "seat": 3,
          "role": "Мафия",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0.1,
          "extra": -0.1
        },
        {
          "playerId": "p12",
          "seat": 4,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p13",
          "seat": 5,
          "role": "Дон",
          "base": 1,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p14",
          "seat": 6,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p15",
          "seat": 7,
          "role": "Мафия",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p16",
          "seat": 8,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0.1,
          "extra": 0
        },
        {
          "playerId": "p17",
          "seat": 9,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p0",
          "seat": 10,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        }
      ],
      "firstKilled": "p10",
      "bestMove": [
        3,
        5,
        7
      ],
      "comment": "Тестовая игра. Вымышленные результаты для проверки сайта."
    },
    {
      "id": "test-game-5",
      "seasonId": "test-season",
      "date": "2026-12-04",
      "winner": "draw",
      "entries": [
        {
          "playerId": "p12",
          "seat": 1,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p13",
          "seat": 2,
          "role": "Шериф",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0.1,
          "extra": 0
        },
        {
          "playerId": "p14",
          "seat": 3,
          "role": "Мафия",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p15",
          "seat": 4,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p16",
          "seat": 5,
          "role": "Дон",
          "base": 0,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p17",
          "seat": 6,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p0",
          "seat": 7,
          "role": "Мафия",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0.1,
          "extra": 0.1
        },
        {
          "playerId": "p1",
          "seat": 8,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p2",
          "seat": 9,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p3",
          "seat": 10,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        }
      ],
      "firstKilled": "p12",
      "bestMove": [
        3,
        5,
        7
      ],
      "comment": "Тестовая игра. Вымышленные результаты для проверки сайта."
    },
    {
      "id": "test-game-6",
      "seasonId": "test-season",
      "date": "2026-12-04",
      "winner": "black",
      "entries": [
        {
          "playerId": "p15",
          "seat": 1,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0.1,
          "extra": 0.1
        },
        {
          "playerId": "p16",
          "seat": 2,
          "role": "Шериф",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        },
        {
          "playerId": "p17",
          "seat": 3,
          "role": "Мафия",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p0",
          "seat": 4,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p1",
          "seat": 5,
          "role": "Дон",
          "base": 1,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p2",
          "seat": 6,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0.1,
          "extra": 0.2
        },
        {
          "playerId": "p3",
          "seat": 7,
          "role": "Мафия",
          "base": 1,
          "extraPlus": 0,
          "extraMinus": 0,
          "extra": 0
        },
        {
          "playerId": "p4",
          "seat": 8,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.1,
          "extraMinus": 0,
          "extra": 0.1
        },
        {
          "playerId": "p5",
          "seat": 9,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.2,
          "extraMinus": 0,
          "extra": 0.2
        },
        {
          "playerId": "p6",
          "seat": 10,
          "role": "Мирный",
          "base": 0,
          "extraPlus": 0.3,
          "extraMinus": 0,
          "extra": 0.3
        }
      ],
      "firstKilled": "p16",
      "bestMove": [
        3,
        5,
        7
      ],
      "comment": "Тестовая игра. Вымышленные результаты для проверки сайта."
    }
  ],
  "audit": []
};
export function initialSharedClub(): ClubState { return structuredClone(initial); }
