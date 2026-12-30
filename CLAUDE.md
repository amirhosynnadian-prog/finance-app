# دستیار مالی ماهانه (finance-app)

> راهنمای فنی برنامه برای Claude. کنار `index.html` در ریشه‌ی ریپو نگهش دار.

Reply to the owner in Persian. RTL offline PWA, vanilla JS, no build step, dependencies or external requests.

- `index.html`: CSS (two embedded Vazirmatn fonts, never print the base64), HTML, `FinCore` script, UI script, SW registration.
- `sw.js`: network-first, `CACHE='fin-assistant-v7'` (bump on release), deletes only `fin-assistant-*` caches.

## Owner rules
- No month preselected on launch; entry is blocked with «لطفا ماه و سال مورد نظر را انتخاب کنید».
- Data must never be lost; each device has its own data; responsive.
- Need = installments + essentials + charity. Want = other expenses. Investment is neither (optional).
- No Avini font. Name placeholders read «عنوان …». No budget-cap feature.
- Never change the what's-new text or bump `WN_VER`: it shows once, only to people who have not seen it. (Its budget-cap line is outdated; the owner asked to keep the text.)

## Data and invariants
`D = {v:3, rev, ts, periods:{"y-m":{ts,inc,inst,inv,ess,oth:[{n,a}],ch}}, assets, ui:{blur,wn}, sec:{h,s,it}|null}`
in `localStorage['fin-assistant-v3']` and IndexedDB `fin-assistant-db/kv/data`; v1/v2 are migrated.
- Nothing is written before both stores are read (`boot` → `pickData`).
- `ts`/`rev` change only on real changes (`commit`).
- After replacing `D`, call `loadPeriod()` before any save.

## Analysis
- `future = max(0, income - need - want)`.
- Health: savings 40 (≥20%), needs 25 (≤50%, zero at 80), installments 20 (≤20%, zero at 45), wants 15 (≤30%, zero at 50). Spending deficit caps at 35; investment beyond leftover cash caps at 79.
- `FinCore` is exported with `module.exports` for node tests; serve over localhost for crypto and SW.
