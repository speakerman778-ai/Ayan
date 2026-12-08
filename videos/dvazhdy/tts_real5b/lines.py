# 365 дней до Реала, серия 5 v2 «Пять на пять». K Гоша, T Тимур, P Палыч, L Лиза, A пацан (красный), B пацан (синий)
VOICE = {'K': 'RjY1wx8VeYo2R2WFDXfX', 'T': 'uvpiNlIfVenoU2clhFbO', 'P': '0vJ96DzHePfGJitmI6UX', 'L': 'iFe2eguusPG0FB7v6sbF', 'A': 'ZleKRMCJL4E5Uc5viWNH', 'B': 'LPf2cDNk9zbJ4Ldj29gC'}
LINES = [
 ('K', '[tense] Если проиграем — у меня больше не будет, где тренироваться. [pause] А до Реала — двести семьдесят четыре дня.'),
 ('K', '[pleading] Пацаны. Играйте за меня.'),
 ('A', '[smirking] Мы не играем. [pause] Мы — контент.'),
 ('K', '[smiling] Если выиграем — видос ваш. [pause] Миллион просмотров.'),
 ('B', '[sighs] Ладно. [pause] Но если проиграем — снимаем, как ты плачешь.'),
 ('T', '[quiet] Это не я его позвал.'),
 ('A', '[disappointed] Ну-у-у.'),
 ('K', '[quiet] Я вышел. [pause] Палыч сказал не выходить. [pause] Я вышел.'),
 ('P', '[quiet] Вратарь не только ловит. [pause] Вратарь начинает атаку.'),
 ('L', '[cold] Пей. [pause] Не для тебя. [pause] Просто лишняя.'),
 ('B', '[shouting] Гол!'),
 ('T', '[angry] Ты чё творишь?!'),
 ('P', '[shouting] Стой!'),
 ('A', '[shouting] Выходи!'),
 ('K', '[tense] Что мне делать? [pause] Пиши в комментариях.'),
]
if __name__ == '__main__':
    for v in VOICE:
        print(v, ' [long pause] '.join(t for w, t in LINES if w == v))
