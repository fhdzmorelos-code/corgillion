# Herramienta para las consignas del Diario. Ver diario_fuente/GUIA.md. Necesita Playwright y Chrome/Chromium.
#   python3 diario_fuente/diario.py falta 2026-12-27 2027-01-01     -> días y categorías sin sus 7 consignas
#   python3 diario_fuente/diario.py parecidas clasica "Nombra ..."  -> las consignas que ya existen y más se parecen
#   python3 diario_fuente/diario.py bancos cine "terror|Óscar"      -> consignas (y cuántas respuestas tienen) para usar en "cruce"
#   python3 diario_fuente/diario.py poner tanda.json                -> valida la tanda y la escribe en data/ e index.html
#   python3 diario_fuente/diario.py probar 2026-12-27               -> abre el juego y revisa ese día
import datetime, difflib, functools, http.server, json, os, re, shutil, statistics, sys, threading, unicodedata

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep
CATS = ["clasica", "pokemon", "deportes", "geografia", "cine", "historia"]
j = lambda x: json.dumps(x, ensure_ascii=False)
no = lambda s: re.sub(r"[^a-z0-9]+", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())


def lee(p):
    with open(RAIZ + p, encoding="utf8", newline="") as f: return f.read()


def pon(p, s):
    with open(RAIZ + p, "w", encoding="utf8", newline="") as f: f.write(s)


def morir(m): sys.exit("ERROR: " + m)


class Juego:
    """Abre el juego de esta carpeta en un navegador sin ventana. Solo deja pasar lo local."""
    def __init__(self, extra=""):
        from playwright.sync_api import sync_playwright
        class H(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a): pass
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        base = "http://127.0.0.1:%d/" % self.srv.server_port
        chrome = next((c for c in map(shutil.which, ["google-chrome", "chromium", "chromium-browser"]) if c), None)
        self.pw = sync_playwright().start()
        self.nav = self.pw.chromium.launch(executable_path=chrome, args=["--no-sandbox"])
        self.pg = self.nav.new_page(); self.errores = []
        self.pg.on("pageerror", lambda e: self.errores.append(str(e)))
        self.pg.on("console", lambda m: self.errores.append(m.text) if m.type == "warning" else None)
        self.pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        marca = "  function fmtClock(s) {"; g = lee("game.js"); assert marca in g, "cambió game.js"
        g = g.replace(marca, "  window.__mazo = dailyDeck;\n" + marca, 1)
        self.pg.route("**/game.js*", lambda r: r.fulfill(body=g, content_type="text/javascript"))
        self.pg.goto(base + "index.html" + extra, wait_until="load", timeout=180000)
        self.pg.wait_for_function("CC.diariasListas===true", timeout=120000)

    def js(self, f, a=None): return self.pg.evaluate(f, a)
    def cerrar(self): self.nav.close(); self.pw.stop(); self.srv.shutdown()


CONS = "()=>Object.fromEntries(CC.order.map(c=>[c,CC.cats[c].prompts.map(p=>[p.q,p.since])]))"


def falta(d1, d2):
    g = Juego(); C = g.js(CONS); g.cerrar()
    d, fin, algo = datetime.date.fromisoformat(d1), datetime.date.fromisoformat(d2), False
    while d <= fin:
        n = {c: sum(s == str(d) for _, s in C[c]) for c in CATS}
        if min(n.values()) < 7: algo = True; print(d, "FALTA", {c: v for c, v in n.items() if v < 7})
        else: print(d, "completo")
        d += datetime.timedelta(1)
    if not algo: print("NADA PENDIENTE")


def cercanas(q, lista, n):
    corta = lambda s: s.split("(")[0]
    return sorted(((round(difflib.SequenceMatcher(None, corta(q), corta(x)).ratio(), 2), x) for x in lista), reverse=True)[:n]


def cruzar(g, c):
    """c = {"grupos": [[{"cat","q"},...], ...], filtros...}: une dentro de cada grupo y cruza entre grupos."""
    grupos = []
    for gr in c["grupos"]:
        D = {}
        for x in gr:
            r = g.js("([c,q])=>{const p=CC.cats[c].prompts.find(p=>p.q===q);return p&&p.answers.map(a=>[a.name,a.keys,a.tier])}", [x["cat"], x["q"]])
            if not r: morir("no existe la consigna de cruce: " + x["q"])
            por = {}
            for a in r: por.setdefault(a[2], []).append(a)
            for t, l in por.items():
                for i, a in enumerate(l):
                    v = D.setdefault(no(a[0]), [a[0], set(), []]); v[1] |= set(a[1]); v[2].append(t + .9 * i / len(l))
        grupos.append(D)
    R = []
    for k, v in grupos[0].items():
        if all(k in D for D in grupos):
            R.append([v[0], set().union(*[D[k][1] for D in grupos]), sum([D[k][2] for D in grupos], [])])
    fuera = set(map(no, c.get("excluir", [])))
    ini, fin = tuple(map(no, c.get("empieza", []))), tuple(map(no, c.get("termina", [])))
    R = [v for v in R if no(v[0]) not in fuera and (not ini or no(v[0]).startswith(ini)) and (not fin or no(v[0]).endswith(fin))
         and not (c.get("una_palabra") and " " in v[0])]
    R.sort(key=lambda v: (sum(v[2]) + 2.8) / (len(v[2]) + 1)); R = R[:c.get("max", 500)]
    oro = set(map(no, c["oro"])); G = [v for v in R if no(v[0]) in oro]
    if len(G) != len(oro): morir("los Huesos de Oro del cruce no están: %s. Hay, de más raras a menos: %s" % (c["oro"], [v[0] for v in R[::-1][:40]]))
    R = [v for v in R if v not in G]; usadas = set(); N = [[], [], [], [], [], []]; lim = []; t = 0
    for p in (.06, .14, .25, .3): t += max(2, round(len(R) * p)); lim.append(t)
    limpio = lambda s: s.replace(";", ",").replace("/", "-")
    for lista, fijo in ((R, None), (G, 5)):
        for i, v in enumerate(lista):
            al = [k for k in sorted(v[1]) if k not in usadas and k != no(v[0])][:6]; usadas |= v[1]
            N[5 if fijo else sum(i >= x for x in lim)].append("/".join([limpio(v[0])] + al))
    return [";".join(x) for x in N]


def poner(archivo):
    T = json.load(open(archivo, encoding="utf8")); f = T["fecha"]; datetime.date.fromisoformat(f)
    g = Juego(); C = g.js(CONS); mal = []
    for c in CATS:
        L = T.get(c, [])
        if len(L) != 7: mal.append("%s tiene %d consignas; deben ser 7" % (c, len(L)))
        if any(s == f for _, s in C[c]): mal.append("%s ya tiene consignas del %s" % (c, f))
        for x in L:
            if x["q"] in [q for q, _ in C[c]]: mal.append("repetida: " + x["q"])
            else:
                r, q = cercanas(x["q"], [q for q, _ in C[c]], 1)[0]
                if r > .85: print("OJO, se parece (%.2f): %s <> %s" % (r, x["q"], q))
            if not x.get("en"): mal.append("sin inglés: " + x["q"])
            if "«" in x["q"]: mal.append('usa comillas rectas "": ' + x["q"])
            if c == "historia": int(x["anio"]); continue
            if c == "pokemon" and "regla" in x:
                r = g.js("r=>{try{return CC.reglasRespuestas(r).n}catch(e){return String(e)}}", x["regla"])
                if not isinstance(r, int) or not 12 <= r <= 160: mal.append("regla fuera de rango (%s; van de 12 a 160): %s" % (r, x["q"]))
                continue
            if "cruce" in x: x["n"] = cruzar(g, x["cruce"])
            n = x["n"]; vis = {}
            if len(n) != 6: mal.append("deben ser 6 niveles: " + x["q"]); continue
            oro = [a for a in n[5].split(";") if a.strip()]
            if not 1 <= len(oro) <= 2: mal.append("debe haber 1 o 2 Huesos de Oro: " + x["q"])
            tot = sum(len([a for a in t.split(";") if a.strip()]) for t in n)
            if tot < 15: mal.append("solo %d respuestas: %s" % (tot, x["q"]))
            if "cruce" not in x:
                for t in n:
                    for a in t.split(";"):
                        for k in set(map(no, a.split("/"))) - {""}:
                            if k in vis: mal.append("alias repetido '%s' en: %s" % (k, x["q"]))
                            vis[k] = 1
    g.cerrar()
    if mal: morir("no se escribió nada.\n - " + "\n - ".join(mal))

    s = lee("index.html"); nl = "\r\n" if "\r\n" in s else "\n"; cambiados = set()
    def agrega(p, texto):
        t = lee(p); n = "\r\n" if "\r\n" in t else "\n"; pon(p, t.rstrip() + (n * 2 + texto).replace("\r\n", "\n").replace("\n", n)); cambiados.add(p)
    def bloque(c, L):
        return 'CC.add("%s", { since: "%s" }, [\n%s\n]);\n' % (c, f, ",\n".join("  [" + j(x["q"]) + ",\n" + ",\n".join("    " + j(t) for t in x["n"]) + "]" for x in L))
    mes = "data/diarias/%s.js" % f[:7]
    if not os.path.exists(RAIZ + mes):
        pon(mes, "// Consignas del Diario que se estrenan en %s. NO borrar lo que ya está aquí. Los bloques nuevos van al final." % f[:7])
        i = s.index("</template>", s.index('<template id="diarias">')); s = s[:i] + '<script src="%s?v=1"></script>%s' % (mes, nl) + s[i:]
    pk = [x for x in T["pokemon"] if "n" in x]
    agrega(mes, "\n".join(bloque(c, T[c]) for c in ("clasica", "deportes", "geografia")) + ("\n" + bloque("pokemon", pk) if pk else ""))
    agrega("data/cine_diarias.js", bloque("cine", T["cine"]))
    rg = [x for x in T["pokemon"] if "regla" in x]
    if rg: agrega("data/reglas_diarias.js", 'CC.regla("pokemon", { since: "%s" }, [\n%s\n]);\n' % (f, ",\n".join("  [%s, %s]" % (j(x["q"]), j(x["regla"])) for x in rg)))
    agrega("data/historia_diarias.js", 'CC.add("historia", { since: "%s", anios: true }, [\n%s\n]);\n' % (f, ",\n".join("  " + j([x["q"], str(x["anio"]), x["en"]]) for x in T["historia"])))
    e = lee("data/en_consignas.js"); i = e.rstrip().rindex("});"); b = e[:i].rstrip(); n = "\r\n" if "\r\n" in e else "\n"
    pares = [(x["q"], x["en"]) for c in CATS if c != "historia" for x in T[c]]
    pon("data/en_consignas.js", b + ("" if b.endswith(",") else ",") + n + ("," + n).join("  %s: %s" % (j(a), j(v)) for a, v in pares) + n + e[i:]); cambiados.add("data/en_consignas.js")
    for p in cambiados:
        s, k = re.subn("(" + re.escape(p) + r"\?v=)(\d+)", lambda m: m[1] + str(int(m[2]) + 1), s)
        if k != 1: morir("no encontré la versión de %s en index.html" % p)
    pon("index.html", s); print("Escrito:", f, sorted(cambiados)); probar(f)


def probar(f):
    J = """f=>CC.order.map(c=>{const d=__mazo(c,f);return [c,d.length,d.filter(p=>p.since===f).length,d.map(p=>{if(p.anio!==undefined)return [p.q,1,0,CC.qEN(p.q)!==p.q,''];
      const g=p.answers.filter(a=>a.tier===5);return [p.q,g.length,p.answers.length,CC.qEN(p.q)!==p.q,g.map(a=>a.name).join(' | ')]})]})"""
    a = Juego(); x = a.js(J, f); a.cerrar()
    b = Juego("?diarias=tarde"); y = b.js(J, f); b.cerrar(); mal = a.errores + b.errores
    for c, n, nuevas, ps in x:
        print("##", c, "%d consignas, %d nuevas" % (n, nuevas))
        if n != 7 or nuevas != 7: mal.append("%s: el mazo no tiene 7 nuevas" % c)
        for q, oro, tot, en, quien in ps:
            print("   ", q, "" if c == "historia" else "(%d) ORO: %s" % (tot, quien))
            if not 1 <= oro <= 2: mal.append("%d Huesos de Oro: %s" % (oro, q))
            if not en: mal.append("sin inglés: " + q)
    if [[p[0] for p in m[3]] for m in x] != [[p[0] for p in m[3]] for m in y]: mal.append("el mazo cambia si los meses cargan tarde")
    if mal: morir("la prueba falló.\n - " + "\n - ".join(mal))
    print("TODO BIEN", f)


if __name__ == "__main__":
    o, r = (sys.argv + [""])[1], sys.argv[2:]
    if o == "falta": falta(*r)
    elif o == "poner": poner(*r)
    elif o == "probar": probar(*r)
    elif o == "parecidas":
        g = Juego(); C = g.js(CONS); g.cerrar()
        for t in r[1:]: print("\n" + t, *["  %.2f %s" % x for x in cercanas(t, [q for q, _ in C[r[0]]], 4)], sep="\n")
    elif o == "bancos":
        g = Juego()
        for q, n in g.js("([c,re])=>CC.cats[c].prompts.filter(p=>p.anio===undefined&&new RegExp(re,'i').test(p.q)).map(p=>[p.q,p.answers.length])", r[:2]): print(n, q)
        g.cerrar()
    else: print(__doc__ or "Ver diario_fuente/GUIA.md")
