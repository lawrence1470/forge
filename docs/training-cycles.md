# Forge Training Cycles System

> How Forge creates smart, periodized workout programs that adapt to you.

---

## The Big Picture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         YOUR FITNESS JOURNEY                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐        │
│   │  CYCLE   │    │  CYCLE   │    │  CYCLE   │    │  CYCLE   │  ...   │
│   │    1     │───▶│    2     │───▶│    3     │───▶│    4     │        │
│   │ 4 weeks  │    │ 4 weeks  │    │ 4 weeks  │    │ 4 weeks  │        │
│   └──────────┘    └──────────┘    └──────────┘    └──────────┘        │
│        │               │               │               │               │
│        ▼               ▼               ▼               ▼               │
│   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐           │
│   │ +5 lbs  │    │ +5 lbs  │    │ +5 lbs  │    │ +5 lbs  │           │
│   │ stronger│    │ stronger│    │ stronger│    │ stronger│           │
│   └─────────┘    └─────────┘    └─────────┘    └─────────┘           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

Each **Training Cycle** (also called a mesocycle) is a 4-week block designed to:
1. Progressively build volume and intensity
2. Force adaptation through strategic overload
3. Recover with a deload week before the next cycle

---

## Inside a Training Cycle

```
                            TRAINING CYCLE (4 WEEKS)
    ═══════════════════════════════════════════════════════════════════

    VOLUME
    (sets per
    muscle)        ┌─────┐
                   │     │
         5 ────────│     │─────────────────────────  ← PEAK WEEK
                   │     │
                   │     │  ┌─────┐
         4 ────────│     │──│     │────────────────
                   │     │  │     │
                   │     │  │     │  ┌─────┐
         3 ────────│     │──│     │──│     │───────
                   │     │  │     │  │     │
                   │     │  │     │  │     │  ┌─────┐
         2 ────────│     │──│     │──│     │──│     │ ← DELOAD
                   │     │  │     │  │     │  │     │
         1 ────────│     │──│     │──│     │──│     │
                   │     │  │     │  │     │  │     │
         0 ────────┴─────┴──┴─────┴──┴─────┴──┴─────┴──────────────────
                   WEEK 1   WEEK 2   WEEK 3   WEEK 4

                   BUILD    BUILD    PEAK     RECOVER
                   ─────    ─────    ────     ───────
```

### Week-by-Week Breakdown

| Week | Phase | Sets/Muscle | Intensity | Purpose |
|------|-------|-------------|-----------|---------|
| 1 | **Build** | 3 sets | 70-75% | Ease in, establish baseline |
| 2 | **Build** | 4 sets | 75-80% | Increase volume |
| 3 | **Peak** | 5 sets | 80-85% | Maximum productive volume |
| 4 | **Deload** | 2 sets | 60-65% | Recovery & supercompensation |

---

## The Science: Why This Works

```
    FATIGUE vs ADAPTATION
    ════════════════════════════════════════════════════════════════

    Performance
    Capacity
         ▲
         │                                              ┌────────────
         │                                             /│  NEW
         │  ─────────────────────────────────────────/  │  BASELINE
         │  BASELINE                                │   │
         │                                         │    │
         │                                        │     │
         │                                       │      │
         │                           DELOAD     │       │
         │                           WEEK      │        │
         │                              │     │         │
         │     ┌─ FATIGUE ACCUMULATES ─┐│    │          │
         │    /                        \│   │           │
         │   /                          \  │            │
         │──/────────────────────────────\/─────────────────────────▶
         │                                                        Time
         │  Week 1    Week 2    Week 3    Week 4    Week 5
         │  ──────    ──────    ──────    ──────    ──────
         │   Low       Med       High      Rest      Start
         │  Volume    Volume    Volume    (Deload)   Next
         │                                           Cycle
```

**Key Insight**: You don't get stronger *during* training—you get stronger during *recovery*. The deload week allows your body to fully adapt to the stress you've accumulated.

---

## How Forge Manages Your Cycle

### 1. Cycle Initialization

When you complete onboarding, Forge creates your first training cycle:

```
┌─────────────────────────────────────────────────────────────┐
│                    NEW USER ONBOARDING                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Experience Level: INTERMEDIATE                             │
│   Workout Frequency: 4x/week                                 │
│   Equipment: DUMBBELLS, BARBELL                              │
│                                                              │
│                         ▼                                    │
│                                                              │
│   ┌─────────────────────────────────────────────────────┐   │
│   │              CYCLE 1 GENERATED                       │   │
│   ├─────────────────────────────────────────────────────┤   │
│   │  Duration: 4 weeks                                   │   │
│   │  Split: Upper/Lower (4 days)                         │   │
│   │  Starting Volume: 12 sets/muscle/week                │   │
│   │  Progression: +1 set/week until deload               │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 2. Weekly Volume Targets

Forge tracks volume per muscle group and adjusts targets weekly:

```
    WEEKLY VOLUME TRACKING (Example: Chest)
    ════════════════════════════════════════════════════════════════

    Week 1 Target: 9 sets          Week 2 Target: 12 sets
    ┌──────────────────────┐       ┌──────────────────────┐
    │ ████████████░░░░░░░░ │       │ ██████████████████░░ │
    │ 9/9 sets ✓           │       │ 12/12 sets ✓         │
    └──────────────────────┘       └──────────────────────┘

    Week 3 Target: 15 sets         Week 4 Target: 6 sets (DELOAD)
    ┌──────────────────────┐       ┌──────────────────────┐
    │ ██████████████████████│       │ ██████░░░░░░░░░░░░░░ │
    │ 15/15 sets ✓         │       │ 6/6 sets ✓           │
    └──────────────────────┘       └──────────────────────┘
```

### 3. Muscle Freshness + Cycle Phase

Forge combines **real-time muscle fatigue** with **cycle phase** to generate workouts:

```
┌─────────────────────────────────────────────────────────────────────┐
│                    WORKOUT GENERATION ENGINE                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   INPUT 1: MUSCLE FRESHNESS (Real-time)                             │
│   ┌─────────────────────────────────────────────────────────┐       │
│   │  Chest:     ████████████████████░░░░░  80% recovered    │       │
│   │  Back:      ██████████████████████████  100% recovered  │       │
│   │  Shoulders: ████████████░░░░░░░░░░░░░  50% recovered    │       │
│   │  Quads:     ██████████████████████████  100% recovered  │       │
│   │  Hamstrings:████████████████████████░░  90% recovered   │       │
│   └─────────────────────────────────────────────────────────┘       │
│                              +                                       │
│   INPUT 2: CYCLE PHASE                                               │
│   ┌─────────────────────────────────────────────────────────┐       │
│   │  Current Week: 3 (PEAK)                                  │       │
│   │  Target Sets/Muscle: 5                                   │       │
│   │  Intensity: 80-85% of max                                │       │
│   └─────────────────────────────────────────────────────────┘       │
│                              ▼                                       │
│   OUTPUT: TODAY'S WORKOUT                                            │
│   ┌─────────────────────────────────────────────────────────┐       │
│   │  Focus: BACK + QUADS (freshest muscles)                  │       │
│   │  Exercises: 6 total                                      │       │
│   │  Sets per exercise: 4-5                                  │       │
│   │  Rep range: 6-10 (strength focus for peak week)          │       │
│   └─────────────────────────────────────────────────────────┘       │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Cycle Transitions

### End of Cycle Detection

```
┌─────────────────────────────────────────────────────────────┐
│                   CYCLE COMPLETION CHECK                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Week 4 Complete? ─────────────────────────────▶ YES        │
│                                                   │          │
│                                                   ▼          │
│   ┌─────────────────────────────────────────────────────┐   │
│   │              CYCLE SUMMARY                           │   │
│   ├─────────────────────────────────────────────────────┤   │
│   │                                                      │   │
│   │  📊 VOLUME COMPLETED                                 │   │
│   │     Chest: 42 sets (target: 42) ✓                   │   │
│   │     Back: 45 sets (target: 42) ✓                    │   │
│   │     Legs: 38 sets (target: 42) ⚠️                   │   │
│   │                                                      │   │
│   │  💪 STRENGTH GAINS                                   │   │
│   │     Bench Press: +5 lbs                             │   │
│   │     Squat: +10 lbs                                  │   │
│   │     Deadlift: +15 lbs                               │   │
│   │                                                      │   │
│   │  🏆 NEW PRs: 4                                       │   │
│   │                                                      │   │
│   └─────────────────────────────────────────────────────┘   │
│                              │                               │
│                              ▼                               │
│   ┌─────────────────────────────────────────────────────┐   │
│   │           START CYCLE 2                              │   │
│   │  • Base weights increased by 2.5-5%                  │   │
│   │  • Volume resets to Week 1 levels                    │   │
│   │  • New exercise variations introduced                │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## User Experience Flow

### Daily Workout Screen

```
┌─────────────────────────────────────────────────────────────┐
│  ◀  FORGE                                    Week 2 / Day 3 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                    CYCLE 1 • BUILD PHASE                     │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  ░░░░░░░░░░░████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░ ││
│  │  Week 1      Week 2 ▲       Week 3       Week 4         ││
│  │              YOU ARE HERE                                ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  TODAY'S FOCUS                                          ││
│  │                                                          ││
│  │  🎯 PUSH DAY                                             ││
│  │                                                          ││
│  │  ┌────────┐  ┌────────┐  ┌────────┐                     ││
│  │  │ CHEST  │  │SHOULDER│  │TRICEPS │                     ││
│  │  │  ████  │  │  ███   │  │  ████  │                     ││
│  │  │  100%  │  │  75%   │  │  100%  │                     ││
│  │  └────────┘  └────────┘  └────────┘                     ││
│  │                                                          ││
│  │  Volume Target: 4 sets per muscle                        ││
│  │  Estimated Time: 45 min                                  ││
│  │                                                          ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                                                          ││
│  │              [ START WORKOUT ]                           ││
│  │                                                          ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Deload Week Notification

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                         🌟                                   │
│                                                              │
│                   DELOAD WEEK                                │
│                                                              │
│         Time to recover and come back stronger               │
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                                                          ││
│  │  This week:                                              ││
│  │                                                          ││
│  │  • 50% less volume                                       ││
│  │  • Lighter weights (60-65%)                              ││
│  │  • Focus on form and recovery                            ││
│  │                                                          ││
│  │  Your body will adapt to the last 3 weeks                ││
│  │  of hard training during this recovery period.           ││
│  │                                                          ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
│              [ GOT IT, LET'S RECOVER ]                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Model

### Training Cycle Table

```sql
training_cycles
├── id                  UUID
├── user_id             UUID → auth.users
├── cycle_number        INTEGER (1, 2, 3...)
├── started_at          TIMESTAMP
├── ends_at             TIMESTAMP
├── current_week        INTEGER (1-4)
├── current_phase       ENUM (build, peak, deload)
├── base_volume         INTEGER (starting sets/muscle)
├── intensity_modifier  DECIMAL (1.0 = normal)
└── completed_at        TIMESTAMP (null if active)
```

### Weekly Targets Table

```sql
weekly_volume_targets
├── id                  UUID
├── cycle_id            UUID → training_cycles
├── week_number         INTEGER (1-4)
├── muscle_group        ENUM
├── target_sets         INTEGER
├── completed_sets      INTEGER
└── target_intensity    DECIMAL (0.70 - 0.85)
```

---

## Algorithm Summary

```
┌─────────────────────────────────────────────────────────────────────┐
│                    FORGE TRAINING ALGORITHM                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. CHECK CYCLE STATUS                                               │
│     └─▶ Is user in active cycle? Create one if not.                 │
│     └─▶ What week/phase are we in?                                  │
│                                                                      │
│  2. GET WEEKLY TARGETS                                               │
│     └─▶ How many sets per muscle this week?                         │
│     └─▶ What intensity range?                                       │
│                                                                      │
│  3. CHECK MUSCLE FRESHNESS                                           │
│     └─▶ Which muscles are recovered (>70%)?                         │
│     └─▶ Which muscles still need volume this week?                  │
│                                                                      │
│  4. GENERATE WORKOUT                                                 │
│     └─▶ Select muscles: Fresh + Need Volume                         │
│     └─▶ Pick exercises from ExerciseDB                              │
│     └─▶ Set rep ranges based on phase intensity                     │
│     └─▶ Recommend weights from history                              │
│                                                                      │
│  5. LOG & UPDATE                                                     │
│     └─▶ Track completed sets toward weekly target                   │
│     └─▶ Update muscle fatigue                                       │
│     └─▶ Check for PRs                                               │
│                                                                      │
│  6. END OF WEEK CHECK                                                │
│     └─▶ Did user hit volume targets?                                │
│     └─▶ Advance to next week                                        │
│     └─▶ If Week 4 complete → Start new cycle                        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Benefits for Users

| Feature | Without Periodization | With Periodization |
|---------|----------------------|-------------------|
| **Progress** | Random, plateaus common | Structured, continuous |
| **Recovery** | Hope you rest enough | Guaranteed deload weeks |
| **Motivation** | Same thing every week | Clear phases and goals |
| **Injury Risk** | Accumulating fatigue | Built-in recovery |
| **Long-term** | Burnout likely | Sustainable for years |

---

## Next Steps

1. **Implement** `training_cycles` and `weekly_volume_targets` tables
2. **Build** cycle management functions in `workout-engine.ts`
3. **Create** UI for cycle progress visualization
4. **Add** deload week notifications and guidance
5. **Track** cycle-over-cycle progression metrics
