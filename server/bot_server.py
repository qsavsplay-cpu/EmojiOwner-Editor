"""EmojiOwner: Telegram-бот + HTTP API (вход по коду, паки эмодзи, подписка, админка).
Токен бота НЕ хранится в коде: переменная окружения BOT_TOKEN (на хостинге), файл .env в git не попадает.
ADMIN_ID можно держать открытым: права админа дают только после входа через Telegram с этого аккаунта."""
import os, re, time, base64, secrets, asyncio, sqlite3, logging
from aiohttp import web
from telegram import InputSticker, InputFile, Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, CallbackQueryHandler

TOKEN = os.environ.get("BOT_TOKEN")
if not TOKEN: raise SystemExit("Задай BOT_TOKEN в переменных окружения (не в коде!)")
ADMIN_ID = int(os.getenv("ADMIN_ID", "8843020703"))
ORIGIN = os.getenv("ALLOWED_ORIGIN", "*")          # лучше свой сайт: https://you.github.io
WEEK, MONTH, DAY30 = 7 * 86400, 30 * 86400, 30 * 86400
BOT = {}
db = sqlite3.connect(os.getenv("DB_PATH", "data.db"), check_same_thread=False); db.row_factory = sqlite3.Row
db.executescript("""
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT, name TEXT, sub_until INTEGER DEFAULT 0, banned INTEGER DEFAULT 0, first_seen INTEGER, last_seen INTEGER);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, ts INTEGER);
CREATE TABLE IF NOT EXISTS codes(code TEXT PRIMARY KEY, user_id INTEGER, ts INTEGER);
CREATE TABLE IF NOT EXISTS packs(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, name TEXT, cnt INTEGER, ts INTEGER);
CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v INTEGER);
""")
DEFAULTS = dict(free_packs=1, free_emoji=10, sub_packs=5, sub_emoji=35)     # подписка: 25 ⭐/мес, 5 паков в неделю, до 35 эмодзи
def cfg():
    r = {k: v for k, v in db.execute("SELECT k,v FROM settings")}
    return {k: r.get(k, d) for k, d in DEFAULTS.items()}
def now(): return int(time.time())
def user(uid): return db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
def touch(u):
    db.execute("INSERT INTO users(id,username,name,first_seen,last_seen) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET username=?,name=?,last_seen=?",
               (u.id, u.username, u.full_name, now(), now(), u.username, u.full_name, now())); db.commit()
def is_admin(uid): return uid == ADMIN_ID
def has_sub(row): return bool(row and row["sub_until"] > now())
def limits(uid):
    """(паков в неделю, эмодзи в паке); None = без лимита (админ)."""
    if is_admin(uid): return None, None
    c = cfg(); return (c["sub_packs"], c["sub_emoji"]) if has_sub(user(uid)) else (c["free_packs"], c["free_emoji"])
def used_week(uid): return db.execute("SELECT COUNT(*) FROM packs WHERE user_id=? AND ts>?", (uid, now() - WEEK)).fetchone()[0]
def me_json(uid):
    r = user(uid); lp, le = limits(uid)
    return dict(ok=True, user=dict(id=r["id"], username=r["username"], name=r["name"]), is_admin=is_admin(uid), plan="admin" if is_admin(uid) else "sub" if has_sub(r) else "free",
                sub_until=r["sub_until"], used_week=used_week(uid), limits=dict(packs=lp, emoji=le))
def plan_text(uid):
    m = me_json(uid); n = {"admin": "админ, без лимитов", "sub": "подписка до " + time.strftime("%d.%m.%Y", time.localtime(m["sub_until"])), "free": "бесплатный"}[m["plan"]]
    lim = "без лимитов" if m["is_admin"] else f'паков за неделю: {m["used_week"]}/{m["limits"]["packs"]}, эмодзи в паке: до {m["limits"]["emoji"]}'
    return f"План: {n}\n{lim}"
def grant(uid, months=1):
    r = user(uid); base = max(now(), r["sub_until"] if r else 0); until = base + int(months * MONTH)
    db.execute("UPDATE users SET sub_until=? WHERE id=?", (until, uid)); db.commit(); return until

# ---------- бот ----------
async def deny(u): await u.effective_message.reply_text("Эта команда только для админа."); 
async def cmd_start(u: Update, c):
    touch(u.effective_user); row = user(u.effective_user.id)
    if row["banned"]: return await u.message.reply_text("Доступ закрыт.")
    code = (c.args[0] if c.args else "").upper()
    if re.fullmatch(r"[A-Z0-9]{8}", code):
        db.execute("INSERT OR REPLACE INTO codes VALUES(?,?,?)", (code, u.effective_user.id, now())); db.commit()
        return await u.message.reply_text("Готово, аккаунт привязан к сайту ✅\n\n" + plan_text(u.effective_user.id))
    await u.message.reply_text("Привет! Открой сайт EmojiOwner, нажми «войти через telegram» и пришли мне /start КОД.\n\n/me — мой план\n/sub — подписка")
async def cmd_me(u, c): touch(u.effective_user); await u.message.reply_text(plan_text(u.effective_user.id))
async def cmd_sub(u, c):
    touch(u.effective_user); cf = cfg()
    kb = InlineKeyboardMarkup([[InlineKeyboardButton("Запросить подписку", callback_data="buy")]])
    await u.message.reply_text(f"Подписка: 25 ⭐ в месяц (оплата через админа).\nС подпиской: до {cf['sub_packs']} паков в неделю, до {cf['sub_emoji']} эмодзи в каждом.\nБез неё: {cf['free_packs']} пак в неделю, до {cf['free_emoji']} эмодзи.", reply_markup=kb)
async def on_button(u, c):
    q = u.callback_query; d = q.data; uid = q.from_user.id
    if d == "buy":
        touch(q.from_user); await q.answer("Заявка отправлена админу")
        kb = InlineKeyboardMarkup([[InlineKeyboardButton("✅ выдать на 1 мес", callback_data=f"ok:{uid}"), InlineKeyboardButton("❌ отклонить", callback_data=f"no:{uid}")]])
        return await c.bot.send_message(ADMIN_ID, f"Заявка на подписку (25 ⭐): {q.from_user.full_name} @{q.from_user.username} id {uid}", reply_markup=kb)
    if not is_admin(uid): return await q.answer("Только админ", show_alert=True)
    act, _, t = d.partition(":"); t = int(t)
    if act == "ok": until = grant(t); await q.edit_message_text(f"Подписка выдана {t} до {time.strftime('%d.%m.%Y', time.localtime(until))}"); await c.bot.send_message(t, "Подписка активна ✅ " + plan_text(t))
    elif act == "no": await q.edit_message_text(f"Заявка {t} отклонена"); await c.bot.send_message(t, "Заявка на подписку отклонена.")
    await q.answer()
def admin_only(f):
    async def w(u, c):
        if not is_admin(u.effective_user.id): return await deny(u)
        return await f(u, c)
    return w
def stats():
    q = lambda s, *a: db.execute(s, a).fetchone()[0]
    return dict(users=q("SELECT COUNT(*) FROM users"), subs=q("SELECT COUNT(*) FROM users WHERE sub_until>?", now()), banned=q("SELECT COUNT(*) FROM users WHERE banned=1"), packs=q("SELECT COUNT(*) FROM packs"), packs_week=q("SELECT COUNT(*) FROM packs WHERE ts>?", now() - WEEK), limits=cfg())
@admin_only
async def cmd_admin(u, c):
    s = stats(); await u.message.reply_text(f"Админ-панель\nпользователей {s['users']}, подписчиков {s['subs']}, в бане {s['banned']}, паков {s['packs']} (за неделю {s['packs_week']})\nЛимиты: {s['limits']}\n\n"
        "/users [id|@ник] — список\n/user ID — карточка\n/grant ID [месяцев=1] — выдать подписку\n/revoke ID — снять\n/ban ID /unban ID\n/broadcast текст — рассылка\n/setlimits free_packs free_emoji sub_packs sub_emoji")
def _id(c): return int(c.args[0]) if c.args and c.args[0].lstrip("-").isdigit() else None
@admin_only
async def cmd_grant(u, c):
    t = _id(c)
    if not t or not user(t): return await u.message.reply_text("/grant ID [месяцев] — пользователь должен был хоть раз написать боту")
    until = grant(t, float(c.args[1]) if len(c.args) > 1 else 1); await u.message.reply_text("Ок, до " + time.strftime("%d.%m.%Y", time.localtime(until)))
    try: await c.bot.send_message(t, "Подписка активна ✅ " + plan_text(t))
    except Exception: pass
@admin_only
async def cmd_revoke(u, c):
    t = _id(c); db.execute("UPDATE users SET sub_until=0 WHERE id=?", (t,)); db.commit(); await u.message.reply_text("Подписка снята")
@admin_only
async def cmd_ban(u, c):
    t = _id(c)
    if t == ADMIN_ID: return await u.message.reply_text("Админа банить нельзя")
    db.execute("UPDATE users SET banned=1 WHERE id=?", (t,)); db.execute("DELETE FROM sessions WHERE user_id=?", (t,)); db.commit(); await u.message.reply_text("Забанен")
@admin_only
async def cmd_unban(u, c): db.execute("UPDATE users SET banned=0 WHERE id=?", (_id(c),)); db.commit(); await u.message.reply_text("Разбанен")
def find(q):
    q = (q or "").lstrip("@"); a = "%" + q + "%"
    return db.execute("SELECT * FROM users WHERE ?='' OR CAST(id AS TEXT)=? OR username LIKE ? OR name LIKE ? ORDER BY last_seen DESC LIMIT 40", (q, q, a, a)).fetchall()
@admin_only
async def cmd_users(u, c):
    rows = find(" ".join(c.args)); await u.message.reply_text("\n".join(f"{r['id']} @{r['username']} {'💎' if has_sub(r) else ''}{'🚫' if r['banned'] else ''} паков/нед {used_week(r['id'])}" for r in rows) or "никого")
@admin_only
async def cmd_user(u, c):
    t = _id(c); r = user(t) if t else None
    await u.message.reply_text(f"{r['id']} @{r['username']} {r['name']}\n{plan_text(t)}\nбан: {bool(r['banned'])}" if r else "не найден")
@admin_only
async def cmd_broadcast(u, c):
    text = " ".join(c.args)
    if not text: return await u.message.reply_text("/broadcast текст")
    ok = await broadcast(c.bot, text); await u.message.reply_text(f"Отправлено: {ok}")
@admin_only
async def cmd_setlimits(u, c):
    try: v = list(map(int, c.args[:4])); assert len(v) == 4
    except Exception: return await u.message.reply_text("/setlimits free_packs free_emoji sub_packs sub_emoji")
    for k, x in zip(DEFAULTS, v): db.execute("INSERT OR REPLACE INTO settings VALUES(?,?)", (k, x))
    db.commit(); await u.message.reply_text(f"Лимиты: {cfg()}")
async def broadcast(bot, text):
    n = 0
    for r in db.execute("SELECT id FROM users WHERE banned=0").fetchall():
        try: await bot.send_message(r["id"], text); n += 1
        except Exception: pass
        await asyncio.sleep(0.05)
    return n

# ---------- HTTP API ----------
@web.middleware
async def mw(req, h):
    try: r = web.Response() if req.method == "OPTIONS" else await h(req)
    except web.HTTPException: raise
    except Exception as e: logging.exception("api"); r = web.json_response(dict(ok=False, error="server"))
    r.headers.update({"Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS"}); return r
def session(token):
    s = db.execute("SELECT * FROM sessions WHERE token=? AND ts>?", (token or "", now() - 30 * 86400)).fetchone()
    return (s["user_id"], None) if s else (None, "auth")
def authed(admin=False):
    def deco(f):
        async def w(req):
            data = await req.json() if req.method == "POST" else {}
            uid, err = session(req.query.get("token") or data.get("token"))
            if err: return web.json_response(dict(ok=False, error=err))
            r = user(uid)
            if r["banned"]: return web.json_response(dict(ok=False, error="banned"))
            if admin and not is_admin(uid): return web.json_response(dict(ok=False, error="forbidden"))   # проверка только на сервере
            return await f(req, uid, data)
        return w
    return deco
async def api_info(_): return web.json_response(dict(ok=True, bot=BOT["name"]))
async def api_auth(req):
    code = req.query.get("code", ""); r = db.execute("SELECT * FROM codes WHERE code=? AND ts>?", (code, now() - 600)).fetchone()
    if not r: return web.json_response(dict(ok=False))
    db.execute("DELETE FROM codes WHERE code=?", (code,)); tok = secrets.token_urlsafe(32)
    db.execute("INSERT INTO sessions VALUES(?,?,?)", (tok, r["user_id"], now())); db.commit(); m = me_json(r["user_id"])
    return web.json_response(dict(ok=True, token=tok, user=m["user"]))
@authed()
async def api_me(req, uid, d): return web.json_response(me_json(uid))
@authed()
async def api_buy(req, uid, d):
    kb = InlineKeyboardMarkup([[InlineKeyboardButton("✅ выдать на 1 мес", callback_data=f"ok:{uid}"), InlineKeyboardButton("❌ отклонить", callback_data=f"no:{uid}")]])
    r = user(uid); await req.app["bot"].send_message(ADMIN_ID, f"Заявка на подписку (25 ⭐) с сайта: {r['name']} @{r['username']} id {uid}", reply_markup=kb); return web.json_response(dict(ok=True))
@authed()
async def api_pack(req, uid, d):
    files = d.get("files") or []; lp, le = limits(uid)
    if not files: return web.json_response(dict(ok=False, error="пак пуст"))
    if len(files) > (le or 200): return web.json_response(dict(ok=False, error=f"в твоём плане максимум {le} эмодзи в паке"))
    if lp is not None and used_week(uid) >= lp:
        t = db.execute("SELECT MIN(ts) FROM packs WHERE user_id=? AND ts>?", (uid, now() - WEEK)).fetchone()[0] + WEEK
        return web.json_response(dict(ok=False, error="лимит паков на неделю исчерпан, снова можно " + time.strftime("%d.%m %H:%M", time.localtime(t))))
    raws = []
    for f in files:
        try: b = base64.b64decode(f)
        except Exception: return web.json_response(dict(ok=False, error="битый файл"))
        if len(b) > 70000: return web.json_response(dict(ok=False, error="эмодзи больше 64 КБ"))
        raws.append(b)
    bot = req.app["bot"]; name = f"eo{uid}_{now()}_by_{BOT['name']}"
    mk = lambda i, b: InputSticker(sticker=InputFile(b, filename=f"{i}.tgs"), emoji_list=["⭐"], format="animated")
    try:
        await bot.create_new_sticker_set(uid, name, str(d.get("title") or "EmojiOwner pack")[:64], [mk(i, b) for i, b in enumerate(raws[:50])], sticker_type="custom_emoji")
        for i, b in enumerate(raws[50:], 50): await bot.add_sticker_to_set(uid, name, mk(i, b))
    except Exception as e: return web.json_response(dict(ok=False, error=str(e)[:200]))
    db.execute("INSERT INTO packs(user_id,name,cnt,ts) VALUES(?,?,?,?)", (uid, name, len(raws), now())); db.commit()
    link = f"https://t.me/addemoji/{name}"; await bot.send_message(uid, "Твой пак готов: " + link); return web.json_response(dict(ok=True, link=link))
async def api_packfetch(req):
    bot = req.app["bot"]
    try:
        s = await bot.get_sticker_set(req.query["name"]); out = []
        for x in s.stickers:
            if x.is_animated: out.append(base64.b64encode(bytes(await (await bot.get_file(x.file_id)).download_as_bytearray())).decode())
        return web.json_response(dict(ok=True, files=out))
    except Exception as e: return web.json_response(dict(ok=False, error="пак не найден"))
@authed(True)
async def adm_stats(req, uid, d): return web.json_response(dict(ok=True, **stats()))
@authed(True)
async def adm_users(req, uid, d):
    return web.json_response(dict(ok=True, users=[dict(id=r["id"], username=r["username"], name=r["name"], sub_until=r["sub_until"], banned=r["banned"], packs_week=used_week(r["id"])) for r in find(req.query.get("q", ""))]))
@authed(True)
async def adm_grant(req, uid, d): return web.json_response(dict(ok=True, sub_until=grant(int(d["id"]), float(d.get("months", 1)))))
@authed(True)
async def adm_revoke(req, uid, d): db.execute("UPDATE users SET sub_until=0 WHERE id=?", (int(d["id"]),)); db.commit(); return web.json_response(dict(ok=True))
@authed(True)
async def adm_ban(req, uid, d):
    t = int(d["id"])
    if t == ADMIN_ID: return web.json_response(dict(ok=False))
    db.execute("UPDATE users SET banned=? WHERE id=?", (1 if d.get("ban", True) else 0, t)); db.execute("DELETE FROM sessions WHERE user_id=?", (t,)); db.commit(); return web.json_response(dict(ok=True))
@authed(True)
async def adm_settings(req, uid, d):
    for k in DEFAULTS:
        if k in d: db.execute("INSERT OR REPLACE INTO settings VALUES(?,?)", (k, max(0, int(d[k]))))
    db.commit(); return web.json_response(dict(ok=True, limits=cfg()))
@authed(True)
async def adm_broadcast(req, uid, d): return web.json_response(dict(ok=True, sent=await broadcast(req.app["bot"], str(d.get("text", ""))[:3500])))

async def main():
    logging.basicConfig(level=logging.INFO)
    tg = Application.builder().token(TOKEN).build()
    for n, f in dict(start=cmd_start, me=cmd_me, sub=cmd_sub, admin=cmd_admin, grant=cmd_grant, revoke=cmd_revoke, ban=cmd_ban, unban=cmd_unban, users=cmd_users, user=cmd_user, broadcast=cmd_broadcast, setlimits=cmd_setlimits).items(): tg.add_handler(CommandHandler(n, f))
    tg.add_handler(CallbackQueryHandler(on_button))
    app = web.Application(middlewares=[mw], client_max_size=64 * 1024 * 1024); app["bot"] = tg.bot
    app.add_routes([web.get("/info", api_info), web.get("/auth", api_auth), web.get("/me", api_me), web.post("/buy", api_buy), web.post("/pack", api_pack), web.get("/packfetch", api_packfetch),
                    web.get("/admin/stats", adm_stats), web.get("/admin/users", adm_users), web.post("/admin/grant", adm_grant), web.post("/admin/revoke", adm_revoke), web.post("/admin/ban", adm_ban),
                    web.post("/admin/settings", adm_settings), web.post("/admin/broadcast", adm_broadcast), web.route("OPTIONS", "/{p:.*}", api_info)])
    async with tg:
        BOT["name"] = (await tg.bot.get_me()).username; await tg.start(); await tg.updater.start_polling()
        r = web.AppRunner(app); await r.setup(); await web.TCPSite(r, "0.0.0.0", int(os.getenv("PORT", 8080))).start()
        logging.info("бот @%s, админ %s", BOT["name"], ADMIN_ID); await asyncio.Event().wait()
if __name__ == "__main__": asyncio.run(main())
