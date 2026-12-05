# pip install "python-telegram-bot>=21.4" aiohttp
# BOT_TOKEN=123:ABC PORT=8080 python bot_server.py   (нужен https: Render / VPS + Caddy / Cloudflare Tunnel)
import os, re, time, base64, secrets, asyncio, io
from aiohttp import web
from telegram import InputSticker, InputFile
from telegram.ext import Application, CommandHandler

PENDING, SESS, BOT = {}, {}, {}

async def start(u, c):
    code = (c.args[0] if c.args else "").upper()
    if not re.fullmatch(r"[A-Z0-9]{8}", code):
        return await u.message.reply_text("Открой сайт, нажми «войти через telegram» и пришли мне /start КОД")
    us = u.effective_user
    PENDING[code] = dict(id=us.id, username=us.username, name=us.full_name, first_name=us.first_name, ts=time.time())
    await u.message.reply_text("Готово, аккаунт привязан к сайту ✅")

@web.middleware
async def cors(req, h):
    r = web.Response() if req.method == "OPTIONS" else await h(req)
    r.headers.update({"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*"})
    return r

async def info(_): return web.json_response(dict(bot=BOT["name"]))

async def auth(req):
    u = PENDING.pop(req.query.get("code", ""), None)
    if not u or time.time() - u["ts"] > 600: return web.json_response(dict(ok=False))
    tok = secrets.token_urlsafe(24); SESS[tok] = u
    return web.json_response(dict(ok=True, token=tok, user=u))

async def pack(req):
    d = await req.json(); u = SESS.get(d.get("token"))
    if not u: return web.json_response(dict(ok=False, error="нет входа"))
    bot = req.app["bot"]; name = f"t{int(time.time())}_by_{BOT['name']}"
    st = [InputSticker(InputFile(base64.b64decode(f), filename=f"{i}.tgs"), ["⭐"], "animated") for i, f in enumerate(d["files"][:50])]
    try:
        await bot.create_new_sticker_set(u["id"], name, d.get("title", "EmojiOwner pack")[:64], st, sticker_type="custom_emoji")
        await bot.send_message(u["id"], f"Твой пак готов: https://t.me/addemoji/{name}")
        return web.json_response(dict(ok=True, link=f"https://t.me/addemoji/{name}"))
    except Exception as e:
        return web.json_response(dict(ok=False, error=str(e)))

async def packfetch(req):
    bot = req.app["bot"]
    try:
        s = await bot.get_sticker_set(req.query["name"]); out = []
        for x in s.stickers:
            if x.is_animated: out.append(base64.b64encode(bytes(await (await bot.get_file(x.file_id)).download_as_bytearray())).decode())
        return web.json_response(dict(ok=True, files=out))
    except Exception as e:
        return web.json_response(dict(ok=False, error=str(e)))

async def main():
    tg = Application.builder().token(os.environ["BOT_TOKEN"]).build(); tg.add_handler(CommandHandler("start", start))
    web_app = web.Application(middlewares=[cors], client_max_size=64 * 1024 * 1024); web_app["bot"] = tg.bot
    web_app.add_routes([web.get("/info", info), web.get("/auth", auth), web.post("/pack", pack), web.get("/packfetch", packfetch), web.route("OPTIONS", "/{p:.*}", info)])
    async with tg:
        BOT["name"] = (await tg.bot.get_me()).username
        await tg.start(); await tg.updater.start_polling()
        r = web.AppRunner(web_app); await r.setup(); await web.TCPSite(r, "0.0.0.0", int(os.getenv("PORT", 8080))).start()
        await asyncio.Event().wait()

asyncio.run(main())
