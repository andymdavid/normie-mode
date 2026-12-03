# Refresh reliability — 3 December 2026

The daily pipeline succeeds with the catch-up mappings at `2d74bf4`, while scheduled V2 defaults still use the older `b49630d` tooling branch. Keep exact-version safeguards in place; correct the source dependency instead of accepting changed aliases.

Registered review-only run: `5a626336-9a95-4c4c-b357-8d89f00b1bdf`. Source branch: `maintenance/model-catchup`; `pushReviewBranch: false`. Install, health checks, imports and full `npm run verify` passed, retaining content/SEO review warnings. Imports produced 1,609 Epoch results, 35 specifications and 917 leaderboard entries (source date 22 November). Ten hub-task picks differ from the catch-up baseline, not from production. Nothing was published.

## Recommendation changes against catch-up baseline

```json
[
  {
    "task": "studying",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gpt-6-2-astra",
            "plan": "plus",
            "app": "chatgpt",
            "price": 20
          },
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gpt-6-2-astra",
            "plan": "plus",
            "app": "chatgpt",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          },
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "business",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard",
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best",
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "research",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          },
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "health",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          },
          {
            "model": "kimi-k3",
            "plan": "free",
            "app": "kimi",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "documents-notes",
    "before": [
      {
        "kinds": [
          "best",
          "standard"
        ],
        "options": [
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "claude-haiku-5-5",
            "plan": "free",
            "app": "claude",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          },
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "finance-accounting",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          },
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "maths-science",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          },
          {
            "model": "claude-fable-5-1",
            "plan": "max",
            "app": "claude",
            "price": 100
          }
        ]
      },
      {
        "kinds": [
          "standard",
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "excel-spreadsheets",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "claude-fable-5-2",
            "plan": "max",
            "app": "claude",
            "price": 100
          },
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "claude-sonnet-5-5",
            "plan": "free",
            "app": "claude",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "presentations",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          },
          {
            "model": "claude-opus-5-5",
            "plan": "pro",
            "app": "claude",
            "price": 20
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  },
  {
    "task": "legal",
    "before": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard",
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ],
    "after": [
      {
        "kinds": [
          "best"
        ],
        "options": [
          {
            "model": "gemini-4-carbon",
            "plan": "ai-ultra",
            "app": "gemini",
            "price": 99.99
          }
        ]
      },
      {
        "kinds": [
          "standard"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          },
          {
            "model": "gemini-4-neon",
            "plan": "ai-pro",
            "app": "gemini",
            "price": 19.99
          }
        ]
      },
      {
        "kinds": [
          "free"
        ],
        "options": [
          {
            "model": "gemini-4-hydrogen",
            "plan": "free",
            "app": "gemini",
            "price": 0
          }
        ]
      }
    ]
  }
]
```

## V3 changes

- Review definitions select the catch-up branch until approved merges allow main.
- Calculate and retain pick changes independently of PR creation/reuse.
- Retain the substantive candidate snapshots before deleting the temporary clone.
- Launcher chooses the highest installed definition version explicitly.
- Keep V2 files for review/rollback; deployment, paid-run and editorial gates remain.

Visitor feedback is deferred by the owner. Human review of changed advice remains required before public publication.

V3 direct integration verification also completed successfully; its separate live source fetch produced 10 changed hub-task picks against the same catch-up baseline. Exact snapshots and comparisons are retained at `/workspace/lara/mycode/normie-maintenance-state/v3-check-20261203/runs/2026-12-03T11-33-37-551Z/report.json`. Separate live fetches may differ; use each report with its own retained snapshot.
