# «Полярка 2»: общие правила для всех частей

Свой оригинальный тактический шутер от первого лица (раунды, 4 на 4 с ботами), телефон и компьютер, один HTML.
Сейчас вид игрушечный. Цель: **максимально реалистично**: свет, материалы, пропорции, движение, стрельба. Ориентир: современный реалистичный тактический шутер. Чужие карты, логотипы, названия и точные копии реального или игрового оружия НЕ брать, делать своё.

## Правила автора (обязательны)
- Камеру НЕ трясти нигде. Отдача двигает прицел плавно (это механика), удар показывать предметом, пылью, звуком, светом.
- На каждой руке ровно 5 пальцев. Предметы держат по-настоящему: ладонь обхватывает, пальцы касаются.
- Честный масштаб (метры): человек 1.8 м, дверь 2.1, контейнер 6.06x2.44x2.59 (или 12.2), этаж 2.8.
- Крови и расчленёнки нет: при попадании летит ткань, пух, пыль, снег.
- Всё по-русски, комментарии короткие.

## Порядок работы агента
- Править ТОЛЬКО свои файлы. Чужие читать можно. Нужна правка чужого: написать в отчёте.
- НЕ запускать других агентов, НЕ делать git commit/push, НЕ публиковать, ничего не ставить в систему, наружу ничего не отправлять.
- Черновики и пробы: `/tmp/claude-0/s/019094425821/scratchpad/ag/<своя папка>`. На диске около 3,5 ГБ на всех.
- 4 ядра на всех: каждая проверка до ~60 секунд, не больше 2 тяжёлых процессов сразу.
- Проверять глазами: рендерить кадры в Chromium (`export NODE_PATH=$(npm root -g)`, `require('playwright')`, `chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})`), открывать PNG через Read и честно критиковать: похоже на настоящее? Повторять, пока не станет хорошо. ES-модули по file:// не грузятся: собрать esbuild (`$SCR/lv/videos/dvazhdy/node_modules/.bin/esbuild`, SCR=/tmp/claude-0/s/019094425821/scratchpad) или поднять `python3 -m http.server`.
- Код: обычный JS (ES-модули, без TypeScript и новых библиотек), three.js r170 из `./three.module.min.js`. Без сборки мусора в кадре: не создавать объекты в горячих местах без нужды.
- Отчёт: до 25 строк: что сделано, точный экспорт, что проверено и как, что не вышло. Пути к 2-3 лучшим кадрам.

## Координаты
Метры, Y вверх. При yaw=0 вперёд = -Z; вперёд = (-sin yaw, 0, -cos yaw), вправо = (cos yaw, 0, -sin yaw). pitch>0 вверх.

## Файлы и хозяева
| Файл | Хозяин | Что |
|---|---|---|
| `kit.js` | главный | сборщик геометрии `Kit`, `devMat()` для проб |
| `karty.js`, `dekor.js` | карты | данные 4 карт; детальные модели окружения |
| `mir.js` | физика | правила, движение, баллистика, боты |
| `telo.js` | тела | фигура бойца, анимация, ragdoll, физика предметов |
| `oruzh.js` | оружие | модели оружия, руки от первого лица, перезарядка |
| `zvuk.js` | звук | весь звук кодом |
| `tools/tekstury.py`, `assets/tx_*.webp`, `assets/sky_*.webp` | текстуры | материалы и небо |
| `svet.js`, `tools/bake.c`, `vid.js`, `game.js`, `shell.html` | главный | запечённый свет, рендер, экран, сборка |

## karty.js (чистые данные, без three, работает в Node)
`export const MAPS = { stanciya, port, dvor, angar }`, каждая:
```
{ id, name, note,            // «Станция», короткая строка для меню
  HX, HZ,                    // половины размеров поля, граница непроходима (стены/дома/заборы — тоже boxes)
  boxes: [{x0,x1,y0,y1,z0,z1, m, tint:'#rrggbb'}],  // ВСЯ проходимость и защита от пуль. m из списка ниже. Оси параллельны.
  ghosts: [{x0..z1, m, tint}],  // только для запекания теней/света (высокие дома вокруг, кроны, кран), без столкновений; рисует их dekor.js
  sites: [{x,z,name}, {x,z,name}],  // два генератора; сам генератор — box m:'gen' 1.7x1.7x2.1 в центре, вокруг круг 4.7 м свободен для боя
  spawns: [[{x,z}x4],[{x,z}x4]],    // команда 0 на -X, команда 1 на +X
  vias: [[x,z],...],         // точки обходов для ботов, 6-10 штук
  sun: {dir:[x,y,z] (к солнцу), color:[r,g,b] линейный с силой, soft: угловой радиус}, sky:{top:[..],hor:[..],gnd:[..]} (линейная яркость неба),
  lamps: [{x,y,z,color:[r,g,b],power,r}],  // лампы: свет запекается
  fog:{color:'#..',d:плотность}, exposure, indoor:bool, snow:0..1 (сколько снега лежит), fall:0..1 (снегопад), wind,
  ground:{a:'tx-имя основного', b:'tx-имя троп'}, paths:[[[x,z],...], ...],  // где натоптано/наезжено
  props:[{kind:'barrel'|'fuel'|'crate'|'tyre'|'can'|'cone'|'pallet', x,y,z,ry}],  // 12-24 подвижных предмета
  decor:[{kind,...}] }       // что строит dekor.js
```
Материалы коробок `m`: conc, corr (контейнер/профлист), wood, brick, plast (панель дома/штукатурка), steel, sand (мешки), gen, glass.
Проход: шаг вверх до 0.46 м; дверной проём не уже 1.6 м и не ниже 2.1; перемахнуть можно препятствие до 1.35 м.

## dekor.js
`export function buildDecor(map)` → `[{geo, mat, cast:true|false}]`, geo из `Kit().geo()`, координаты мировые, mat: `paint`, `steel`, `corr`, `wood`, `conc`, `brick`, `plast`, `asph`, `emit` (светится цветом вершин), `glass`. Слить всё одинаковое: не больше ~10 геометрий и 120 тыс. треугольников на карту.
`export function sitePart()` не нужна. Кольцо зоны и луч рисует главный.

## mir.js (без three)
Сохраняет нынешние `Match`, `GUNS`, `GEAR`, `RULES`, `LEVELS`, `clamp, lerp, angd`, поля бойцов (`x,y,z,vx,vy,vz,yaw,pitch,h,ground,aim,rp,ry,reload,draw,cool,heat,hp,arm,alive,inv,ammo,cur,spot,cmd,team,id,name,k,d,money`). Новое:
- живые привязки `export let MAP, SOLID, SITES, HX, HZ`, `loadMap(id)`; `new Match(level, mapId)`.
- `rayMap(ox,oy,oz,dx,dy,dz,max)` → `{t,nx,ny,nz,mat,b,t1}` (t1 выход из той же коробки).
- у бойца ещё: `reloadT` (полное время), `climb` 0..1 (перелезание), `sy` (сглаживание ступенек: глаз рисуется на y+sy), `walk` 0..1, `hurtT`.
- `match.bullets`: летящие пули `{id,x,y,z,px,py,pz,vx,vy,vz,by,gun,trace}`.
- события `match.ev` (поле `t`): round, live, end, over, zone, buy, swap, dry, reload{e,id}, loaded, jump, land{e,v}, climb{e}, step{e,side,mat,x,z}, shot{e,id}, impact{x,y,z,nx,ny,nz,mat,k,out,ric,id}, whiz{x,y,z,d}, hurt{q,by,dm,part,head,x,y,z,ix,iy,iz}, kill{q,by,head,id,part,ix,iy,iz}, toss, bounce{p,mat}, smoke{p}, boom{x,y,z,by}.
- `match.propRay = null | (ox,oy,oz,dx,dy,dz,max)=>null|{t,mat,push(ix,iy,iz)}` ставит игра; `match.explode(x,y,z,by)`.
- зоны попадания: голова — шар r .125 в точке `y+h-.13`, вынесен вперёд по yaw на .08; тело — вертикальный цилиндр r .23 до `h-.3`; ноги — ниже .48*h, r .2.

## oruzh.js
- `gunParts(id)` → `{geo:{body,bolt,mag,...}, anchor:{grip:[x,y,z], fore:[..], muzzle:[..], eject:[..], mag:[..], sight:[..], stock:[..]}}`; дуло в -Z, начало координат в рукояти; id: iskra (пистолет), osa (пистолет-пулемёт), kuvalda (помповый дробовик), granit (автомат), iceberg (болтовая снайперская).
- `gunGeo(id)` → одна слитая облегчённая геометрия для третьего лица (до 2500 треугольников).
- `class View { constructor(mat); obj (Object3D для отдельной сцены, камера в нуле смотрит в -Z); update(e, dt, {id, portrait, dx, dy, near}); shot(id); muzzle (Vector3 в координатах камеры) }`. near — расстояние до стены перед стволом.

## telo.js
- `class Body { constructor(mat, team, i); root; update(e, dt, {id, time}); die(e, {ix,iy,iz,part}, phys); reset() }` — один SkinnedMesh на бойца плюс оружие.
- `class Phys { constructor(boxes); setMap(boxes); props(list, matFor) ; step(dt, ents); ray(...) ; blast(x,y,z,power); shell(x,y,z,vx,vy,vz,kind); onHit(v,mat), onFuel(x,y,z) }`: ragdoll, гильзы, магазины, подвижные предметы; только картинка, на правила не влияет (кроме взрыва бочки через onFuel).

## Дополнение: огонь, туман, новые гранаты
Каждый правит только свои файлы. Камеру не трясти нигде. Чужих названий, моделей, логотипов и карт не копировать. Проверку писать свою, в своей папке `$S/qa_<имя>`, не дольше минуты.
- **Гранаты**: `inv.frag|smoke|fire|flash` (0/1), `cmd.nade='frag'|'smoke'|'fire'|'flash'`. Названия: Граната, Дым, Горючка, Вспышка.
- **События mir.js**: `toss{e,kind,p}`, `fire{p,f}` (бутылка разбилась, вспыхнул огонь), `burn{q,dm,by}`, `fizz{p}` (дым погасил огонь), `flash{p,me:0..1}`, `boom{p,small}`; `kill.id='fire'`.
- **Поля**: `G.fires=[{id,x,y,z,age,life,max,n,cells:Float32Array(max*3)}]`, `s.cut:Float32Array` у дыма, `e.blind` (секунды), `e.burnT` (секунды, как давно горел: 0 = сейчас).
- **karty.js** `map.fx=[...]` — живые источники на карте, рисует effekt.js:
  `{kind:'fire', x,y,z, s, light}` пламя (s = высота в метрах, y = низ пламени, light 0..1), `{kind:'chimney', x,y,z, s, k}` дым из трубы (k 0 белый .. 1 чёрный), `{kind:'steam', x,y,z, dx,dy,dz, s}` струя пара, `{kind:'sparks', x,y,z, every}` искрящий провод (раз в every секунд), `{kind:'mist', x,z,r,h,d}` низкий туман пятном (радиус, высота, плотность), `{kind:'dust', x,y,z,w,h,d}` пылинки в луче (коробка).
  `map.fog` дополняется: `vol` (плотность объёмного тумана на метр, 0..0.03), `hk` (спад с высотой, 1/м), `amt` 0..1 (клубистость), `ray` 0..2 (сила лучей солнца).
- **oruzh.js**: `view.toss(kind)` показывает левую руку с нужным предметом и бросок; `nadeGeo(kind)` → геометрия предмета (до 700 треугольников) для полёта в мире.
- **telo.js**: `body.toss(kind)`, реакция на огонь (`e.burnT`) и ослепление (`e.blind`).
- **zvuk.js**: `play('fire'|'fire_break'|'fizz'|'flash'|'boom_small'|'spark'|'burn', где, сила)`; постоянные звуки мест: `snd.places([{kind,x,y,z,k}])` раз в кадр (kind: fire, steam, hum, wind), `snd.deaf(k)` — глухота и звон после вспышки, спадает сама.
- **effekt.js** (главный): рисует всё перечисленное.
