# Prueba muchas reglas de una vez: python probar_lote.py lote.json  (lote = [[texto, regla], ...])
# Dice cuántas respuestas da cada una y muestra ejemplos de los niveles 0, 2 y 5.
import io, json, sys
src = io.open("generar_cine.py", encoding="utf-8").read()
exec(src[:src.index('if len(sys.argv) > 2 and sys.argv[1] == "--probar":')])
for texto, regla in json.load(io.open(sys.argv[1], encoding="utf-8")):
    f, n, nv, tipo = fila(texto, regla)
    s = NT if tipo == "t" else NP
    ok = "OK " if MIN <= n <= MAX else "XX "
    print(ok + "%5d  %s" % (n, texto))
    for j in (0, 2, 5):
        print("        n%d: %s" % (j, "; ".join(s[x].split("/")[0] for x in nv[j][:6])))
