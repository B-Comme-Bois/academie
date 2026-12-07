"""Fabrique la voix enregistrée de l'académie (quiz-site/voix/).

Un fichier mp3 par question (énoncé, les 3 réponses, l'explication) + commun.mp3 (Réponse A/B/C, Bien joué, Raté…),
et index.json qui donne le début et la fin de chaque morceau. Seules les questions nouvelles ou modifiées sont
générées ; les enregistrements devenus inutiles sont listés à la fin (à supprimer du dépôt).

Outil : Kokoro (libre et gratuit, licence Apache 2.0). Voix « C » choisie par Robin : moitié ff_siwis, moitié am_michael.
Préparation :
  pip install kokoro-onnx soundfile        (et ffmpeg, node)
  télécharger kokoro-v1.0.onnx et voices-v1.0.bin depuis
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Usage (depuis la racine du dépôt) :
  python outils/voix/generer.py chemin/kokoro-v1.0.onnx chemin/voices-v1.0.bin
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__))
from normaliser import norm
from kokoro_onnx import Kokoro

SORTIE = "quiz-site/voix"
COMMUN = ["Réponse A.", "Réponse B.", "Réponse C.", "Bien joué !", "Raté.", "Temps écoulé.", "La lecture à voix haute est activée."]
SR = 24000
PAUSE = np.zeros(int(SR * 0.16), dtype=np.float32)

def cle(q):
    """Même calcul que cleVoix() dans quiz-site/js/voix.js : tout changement de texte change la clé."""
    h = 0
    b = "|".join([q["q"], *q["a"], q["x"]]).encode("utf-16-le")
    for i in range(0, len(b), 2):
        h = (h * 31 + b[i] + 256 * b[i + 1]) & 0xFFFFFFFF
    return np.base_repr(h, 36).lower()

def main():
    modele, voix = sys.argv[1], sys.argv[2]
    Q = json.loads(subprocess.run(["node", "-e", 'const s=require("fs").readFileSync("quiz-site/js/data.js","utf8");console.log(JSON.stringify(new Function(s+";return Q")()))'], capture_output=True, text=True, check=True).stdout)
    os.makedirs(SORTIE, exist_ok=True)
    chemin_index = f"{SORTIE}/index.json"
    index = json.load(open(chemin_index)) if os.path.exists(chemin_index) else {}
    voulu = {"commun": COMMUN, **{cle(q): [q["q"], *q["a"], q["x"]] for q in Q}}
    a_faire = {n: t for n, t in voulu.items() if len(index.get(n, [])) != len(t) or not os.path.exists(f"{SORTIE}/{n}.mp3")}
    print(f"{len(voulu)} enregistrements attendus, {len(a_faire)} à fabriquer")
    if a_faire:
        k = Kokoro(modele, voix)
        style = 0.5 * k.get_voice_style("ff_siwis") + 0.5 * k.get_voice_style("am_michael")
        for nom, textes in a_faire.items():
            segs, buf, pos = [], [], 0
            for t in textes:
                a, sr = k.create(norm(t), voice=style, speed=1.0, lang="fr-fr")
                assert sr == SR
                a = np.asarray(a, dtype=np.float32)
                nz = np.where(np.abs(a) > 0.004)[0]
                if len(nz):
                    a = a[max(0, nz[0] - 600):min(len(a), nz[-1] + 1800)]
                segs.append([round(pos / SR, 3), round((pos + len(a)) / SR, 3)])
                buf += [a, PAUSE]
                pos += len(a) + len(PAUSE)
            sf.write("voix-tmp.wav", np.concatenate(buf), SR)
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "voix-tmp.wav", "-ac", "1", "-ar", str(SR), "-b:a", "40k", f"{SORTIE}/{nom}.mp3"], check=True)
            os.remove("voix-tmp.wav")
            index[nom] = segs
            json.dump(index, open(chemin_index, "w"), separators=(",", ":"))   # sauvegarde à chaque fichier : une reprise ne refait rien
            print("fait :", nom, flush=True)
    inutiles = [n for n in index if n not in voulu]
    for n in inutiles:
        del index[n]
    json.dump(index, open(chemin_index, "w"), separators=(",", ":"))
    if inutiles:
        print("À supprimer du dépôt :", " ".join(f"{SORTIE}/{n}.mp3" for n in inutiles))

if __name__ == "__main__":
    main()
