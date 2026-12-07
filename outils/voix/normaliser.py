import re
MOTS={"CARB":"Carb","INIES":"Iniesse"}
REMP=[(r"24 ?h ?/ ?24","24 heures sur 24"),(r"7 ?j ?/ ?7","7 jours sur 7"),(r"\bJ\+(\d)",r"J pluss \1"),(r"Ø ?","diamètre "),(r"(\d) h\b",r"\1 heures"),
 (r"XTreme","Extrême"),(r"E-Z","E Z"),(r"B’CONFIG","B config"),(r"B’COUPE","B coupe"),(r"MDF\.HLS","MDF point H L S"),(r"\bUS\b","U S"),(r"\bV2\b","V 2"),(r"10/10\s?[eè]me","dix dixièmes"),(r"\b2/3\b","deux tiers"),(r"\b1/3\b","un tiers"),
 (r"mg/m²·h","milligrammes par mètre carré et par heure"),(r"mg/m³","milligrammes par mètre cube"),(r"kg/m³","kilos par mètre cube"),
 (r"N/mm²","newtons par millimètre carré"),(r"m²","mètres carrés"),(r"\bn°\s?","numéro "),
 (r"\b1re\b","première"),(r"\b2e\b","deuxième"),(r"\b3e\b","troisième"),(r"\b4e\b","quatrième"),
 (r"Title VI","Title six"),(r"OSB/(\d)",r"OSB \1"),(r"MDF\.H","MDF point H"),(r"AW100","AW 100"),
 (r"\b([A-D]\d?)(fl)?-s(\d)\s?,\s?d(\d)",lambda m:f"{m[1]}{' FL' if m[2] else ''}, s {m[3]}, d {m[4]}"),
 (r"\b([A-D]\d?)(fl)?-s(\d)",lambda m:f"{m[1]}{' FL' if m[2] else ''}, s {m[3]}"),
 (r"(\d)\+",r"\1 pluss"),(r"CTB-Air\+","CTB Air pluss"),(r"CTB-([A-Z])",r"CTB \1"),
 (r"\s=\s"," égale "),(r"\s\+\s"," pluss "),(r"\s×\s"," par "),(r"\s/\s",", "),(r"(\d)-(\d)",r"\1 \2"),(r"(\d)/(\d)",r"\1 sur \2"),
 (r"[«»]",""),(r"…","...")]
def epeler(m):
    w=m.group(0)
    if w in MOTS: return MOTS[w]
    return " ".join(w)+" "
def norm(t):
    for a,b in REMP: t=re.sub(a,b,t)
    t=re.sub(r"\b[A-Z]{2,5}\b",epeler,t)
    return re.sub(r"\s+([,.;:!?])",lambda m:m[1] if m[1] in ",." else " "+m[1],re.sub(r"\s+"," ",t)).strip()
