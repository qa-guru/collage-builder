# collage-builder

MVP-редактор Telegram collage для [allure-notifications](https://github.com/qa-guru/allure-notifications).
Репозиторий: [qa-guru/collage-builder](https://github.com/qa-guru/collage-builder). Nested clone в monorepo `projects/allure-notifications-home/collage-builder/` — **не** jar / `CollageRenderer`.

## Canon (MVP)

| | |
|--|--|
| Canvas | **870×1080** (пресеты 1080² / 1410×1080 — disabled stubs) |
| Grid | **10×10** · visible grid lines |
| Cell | **87×108** |
| Margin / padding | **0** |
| Float / overlap | **off** (collision-safe place) |
| Min size | **1×1** |
| Panels | `pie` · `testingPyramid` · `durations` |
| Default | pie + pyramid top (5×5), durations full-width bottom (10×5) |
| Ops | move · resize · select → Copy/Delete (+ Del) |
| State | `{ version:1, canvas:{w,h,cols,rows}, items:[{id,type,x,y,w,h}] }` |
| Persist | `localStorage` key `collage-builder:v1` |
| Export / Import | JSON (`canvas` + `items`; legacy `panels` on import) |
| Export jar | `chart-snippet.json` → `base.chart` (`layout: free` lossless; `_panelsRowsLossy` fallback) |
| Empty | empty-state overlay when no items |

**Canon + wiring:** [CANON.md](CANON.md) — preset **CB-870-grid**.

## UI

`palette` | `editor` (scale-to-fit) | `Full 405×503` + `TG 405×503`.

## Run

```bash
cd projects/allure-notifications-home/collage-builder
python -m http.server 3010
```

Open: [http://localhost:3010/](http://localhost:3010/)

Порт **≠ 3000** (design-system preview). Default stand: **3010**.

## Out of scope

Design-system `widget-tile` · monorepo meta (см. hub README).
Jar free-grid: [PR #478](https://github.com/qa-guru/allure-notifications/pull/478) (`feature/collage-free-grid`); этот builder экспортирует `layout: free`.
