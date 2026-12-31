# Блочные 3D-герои Roblox (по референсу автора) — герои и волосы одобрены автором 2026-12-31

Герои свои: Рия (сиреневые волосы с красными прядями, маленькие красные рожки) и Кай (чёрные с белой прядью).

- **Тело и голова:** официальный BlockyCharacter.fbx с https://create.roblox.com/docs/avatar/resources .
  В репозиторий не кладём, скачивать заново. `rbext.js` + `rbext_run.js` вынимают модели в `rbx.json`
  (плюс Robuta.fbx, Hair.fbx и hairalb.jpg: TXT_Hair_ALB.png в 1024).
- **Волосы:** `rhair.js`, свои: тонкие слоёные пряди двух тонов, как в референсе.
- Лица, одежда, улица и свет нарисованы кодом.
- Причёски из магазина Roblox (UGC) принадлежат их авторам, без разрешения не брать.

Сборка: `esbuild main.js --bundle --format=esm --outfile=b.js`, кадр: `node run.js 2 para`
(или `ria`, `kai`; полный рост на сером: `rost`, `ria-krug`, `kai-krug`). Нужны three 0.169 и playwright.
