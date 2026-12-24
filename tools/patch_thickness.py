# trigger-2
import sys

P = 'ocr-patch.js'
src = open(P, encoding='utf-8').read()

if 'initPdfReset()}' not in src and 'initGeoGuard()}' not in src:
    print('already patched')
    sys.exit(0)

pairs = [
    ('try{initPdfReset()}catch(e){}', '/* отключено: очистка таблицы при загрузке PDF */'),
    ('try{initGeoGuard()}catch(e){}', '/* отключено: автоудаление строк Гео по таймеру */'),
]

for old, new in pairs:
    if old not in src:
        print('NOT FOUND: ' + old)
        sys.exit(1)
    src = src.replace(old, new)

open(P, 'w', encoding='utf-8', newline='\n').write(src)
print('patched ocr-patch.js')
