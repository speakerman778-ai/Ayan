# Все текстуры и небо «Полярки 2». Всё рисуется кодом, результат в ../assets.
#   python3 tekstury.py             всё (около 4 минут)
#   python3 tekstury.py conc brick  отдельные материалы
#   python3 tekstury.py nebo        четыре неба (около минуты); направление солнца берётся из karty.js
# Части: tx_zemlya.py (земля), tx_steny.py (стены), tx_melkie.py (мелкое), tx_nebo.py (небо), tx_lib.py (общее)
import sys
import tx_zemlya, tx_steny, tx_melkie
ALL = {**tx_zemlya.ALL, **tx_steny.ALL, **tx_melkie.ALL}
if __name__ == '__main__':
    a = sys.argv[1:] or [*ALL, 'nebo']
    for k in a:
        if k != 'nebo': ALL[k]()
    if 'nebo' in a:
        import tx_nebo
        sys.argv = sys.argv[:1]; tx_nebo.main()
