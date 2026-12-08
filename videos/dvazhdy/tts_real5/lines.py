# 365 дней до Реала, серия 5 «Пятеро». K Гоша, T Тимур, P Палыч, L Лиза, A пацан-«Роналду», B «Месси», S Шестой
VOICE = {'K': 'RjY1wx8VeYo2R2WFDXfX', 'T': 'uvpiNlIfVenoU2clhFbO', 'P': '0vJ96DzHePfGJitmI6UX', 'L': 'iFe2eguusPG0FB7v6sbF', 'A': 'ZleKRMCJL4E5Uc5viWNH', 'B': 'LPf2cDNk9zbJ4Ldj29gC', 'S': 'bEB1ivLXp6ETU5XKk49b'}
LINES = [
 ('K', '[deadpan] Вы выбрали пацанов со двора. [pause] Пацаны со двора выбрали — снимать.'),
 ('A', '[smirking] Мы не играем. [pause] Мы — контент.'),
 ('K', '[smiling] Если выиграем — все видосы ваши. [pause] Самые залетевшие.'),
 ('A', '[excited] Тогда я Роналду!'),
 ('B', '[excited] А я Месси!'),
 ('S', '[shouting] А я шестой! [pause] Запасной!'),
 ('K', '[warmly] Шестым тоже бывает полезно. [pause] Итак, состав: я на воротах, Роналду, Месси, Сеня и Шестой. [pause] Тренер — Палыч.'),
 ('L', '[cold] Я тут случайно. [pause] Плакат тоже случайно.'),
 ('P', '[quiet] Пасуйте. [pause] Не геройствуйте. [pause] Гоша — не выходи из ворот.'),
 ('K', '[deadpan] Собака с планом согласна.'),
 ('T', '[mocking] Это твоя команда? [pause] Двое блогеров и детский сад?'),
 ('K', '[quiet] Это моя команда.'),
 ('K', '[tense] Первая атака. [pause] Удар в упор. [pause] И я лечу.'),
 ('K', '[warmly] Что дальше? [pause] Пиши в комментариях.'),
]
if __name__ == '__main__':
    for v in VOICE:
        print(v, ' [long pause] '.join(t for w, t in LINES if w == v))
