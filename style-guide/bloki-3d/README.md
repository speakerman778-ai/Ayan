# Блочные 3D-герои Roblox (по референсу автора) — проба, ещё не утверждено

Герои свои: Рия (белые волосы с красным) и Кай (чёрные с белой прядью).

- **Тело и голова:** официальный BlockyCharacter.fbx, **волосы Кая:** Hair.fbx из Robuta-HigherFidelity.zip.
  Файлы лежат на https://create.roblox.com/docs/avatar/resources . В репозиторий их не кладём, скачивать заново.
- **Волосы Рии:** VRoid Project (Sendagaya Shino), CC0, https://opengameart.org/content/vroid-studio-cc0-models
- Лица, одежда, улица и свет нарисованы кодом.

Сборка: `rbext.js` + `rbext_run.js` вынимают модели в `rbx.json` (плюс hairalb.jpg: TXT_Hair_ALB.png в 1024),
`ext.js` + `ext_run.js` вынимают волосы Рии. Потом `esbuild main.js --bundle --format=esm --outfile=b.js`
и `node run.js 2 para` (или `ria`, `kai`; полный рост на сером: `rost`, `ria-krug`, `kai-krug`). Нужны three 0.169 и playwright.
Чужие предметы из магазина Roblox (UGC) принадлежат их авторам, без разрешения не брать.
