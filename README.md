# EmojiOwner — редактор анимированных эмодзи Telegram

Статический сайт (без сборки): `index.html + style.css + app.js + font.js + templates.js`.
Залей корень репозитория на GitHub Pages / Cloudflare Pages — всё работает сразу.

## Что умеет
- 18 шаблонов, слово «tier» везде заменено на **EmojiOwner**
- надпись находится автоматически (точно — в шаблонах, по форме — в любых загруженных .tgs/.json)
- размер текста (20–400 %), сдвиг стрелками с шагом 1/2/5/10/25 px, точные X/Y
- цвет, обводка, перекраска всех цветов, варианты и темы, проверка лимитов Telegram (512×512, ≤3 с, ≤64 КБ)
- экспорт: .tgs, zip всего пака, PNG-кадр
- вход через Telegram и отправка пака ботом (нужен `server/bot_server.py`)

## Структура
| путь | что это |
|---|---|
| `index.html`, `style.css`, `app.js` | интерфейс и вся логика |
| `font.js` | контуры Montserrat ExtraBold (лат + кириллица), нужны для векторного текста |
| `templates.js` | шаблоны (сжатые, base64) — генерируется `build.py` |
| `templates_original/` | исходные 18 json (со словом tier) |
| `templates/` | то же, с текстом EmojiOwner (генерирует `tools/bake.js`) |
| `tools/bake.js` | `node tools/bake.js [ТЕКСТ]` — заменяет надпись во всех шаблонах |
| `tools/make_font.py` | пересобрать `font.js` из другого шрифта |
| `build.py` | `python build.py` — пересобрать `templates.js` и `single/EmojiOwner.html` |
| `single/EmojiOwner.html` | всё в одном файле (для артефакта Claude) |
| `server/bot_server.py` | бот + API (вход по коду, создание пака эмодзи, ссылка в личку) |

## Бот
```
pip install -r requirements.txt
BOT_TOKEN=123:ABC PORT=8080 python server/bot_server.py
```
Нужен https-адрес (VPS + Caddy, Render, Cloudflare Tunnel). На сайте: «войти через telegram» →
вставь адрес сервера → отправь боту `/start КОД`. Дальше «отправить пак боту» создаёт пак и присылает ссылку.

## Свой шаблон
Закинь Lottie-json (512×512, ≤3 с) в `templates_original/`, затем `python build.py`.
Если слово в нём набрано контурами в одной группе, оно найдётся автоматически.
