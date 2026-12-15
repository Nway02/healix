"""Turns an OpenStreetMap (Overpass) export into public/data/clinics.json.
Usage: python3 -I make-clinics.py export.json out.json
Query: nwr["amenity"~"^(hospital|clinic|doctors|dentist)$"] in South Korea, "out center tags". Data: ODbL.
Row: [Korean name, English name, lat, lon, kind, departments, phone]
"""
import json, re, sys, math
JUNK = re.compile(r"장례|꽃집|새마을금고|상사|공사$|주차|동물|편의점|수녀원|약국|식당|카페|매점|기숙사|연구소|안경|미용실|체형|은행|정보기술|산후조리|노인복지|요양원|교회|정류|후문|정문|별관$|행정")
MED = re.compile(r"병원|의원|의료원|치과|한의|한방|내과|외과|피부과|안과|이비인후|소아|산부인과|비뇨|정신|보건|클리닉|메디|센터|clinic|hospital|dental|medical", re.I)
DEPTS = [("dental", r"치과|dental"), ("oriental", r"한의원|한방|한의"), ("internal", r"내과(?!학)|가정의학"), ("derm", r"피부"), ("ortho", r"정형|통증|재활|척추|관절"), ("neuro", r"(?<!정)신경과|신경외과|신경내과"),
  ("ent", r"이비인후"), ("eye", r"안과"), ("obgyn", r"산부인|여성|산과"), ("psych", r"정신|마음"), ("peds", r"소아|아동|어린이"), ("uro", r"비뇨"), ("plastic", r"성형"), ("surgery", r"(?<![형경부])외과|항외과|대장항문|유외과|유방")]
SPEC = {"internal":"internal","dermatology":"derm","orthopaedics":"ortho","paediatrics":"peds","gynaecology":"obgyn","ophthalmology":"eye","otolaryngology":"ent","otorhinolaryngology":"ent","plastic_surgery":"plastic","surgery":"surgery","urology":"uro","psychiatry":"psych","neuropsychiatry":"psych","neurology":"neuro","neurosurgery":"neuro","oriental_medicine":"oriental","traditional_chinese_medicine":"oriental","traditional_korean_medicine":"oriental","family_medicine":"internal","rehabilitation":"ortho","physiatry":"ortho","dentist":"dental","dentistry":"dental","orthodontics":"dental"}
def phone(p):
    if not p: return ""
    d = re.sub(r"[^\d+]", "", re.split(r"[;,/]", p)[0])
    d = re.sub(r"^(\+82|0082)0?", "0", d)
    if re.match(r"^0?1[5-9]\d{6}$", d): d = d[-8:]; return d[:4] + "-" + d[4:]
    m = re.match(r"^(0(?:2|\d\d))1[5-9]\d\d\d{4}$", d)
    if m: d = d[len(m.group(1)):]; return d[:4] + "-" + d[4:]
    m = re.match(r"^(02|0\d\d)(\d{3,4})(\d{4})$", d)
    return "-".join(m.groups()) if m else ""
rows, seen, dropped = [], {}, 0
for e in json.load(open(sys.argv[1]))["elements"]:
    t = e["tags"]; ko = (t.get("name:ko") or t.get("name") or "").strip(); en = (t.get("name:en") or "").strip()
    if not ko or JUNK.search(ko) or not (MED.search(ko) or MED.search(en)): dropped += 1; continue
    c = e if "lat" in e else e["center"]
    d = [k for k, r in DEPTS if re.search(r, ko, re.I)]
    for s in re.split(r"[;,]", t.get("healthcare:speciality", "")):
        s = SPEC.get(s.strip())
        if s and s not in d: d.append(s)
    if t["amenity"] == "dentist" and "dental" not in d: d.append("dental")
    big = re.search(r"대학교?.*병원|의료원|종합병원|성모병원|적십자병원|백병원|아산병원", ko) and not d
    if big: d = ["all"]
    kind = "dental" if "dental" in d else "oriental" if "oriental" in d else "hospital" if re.search(r"병원|의료원", ko) else "public" if "보건" in ko else "clinic"
    key = re.sub(r"\s", "", ko); la, lo = round(c["lat"], 5), round(c["lon"], 5); ph = phone(t.get("phone") or t.get("contact:phone"))
    dup = next((r for r in seen.get(key, []) if abs(r[2]-la) < .0012 and abs(r[3]-lo) < .0012), None)
    if dup:
        dup[6] = dup[6] or ph; dup[1] = dup[1] or en; continue
    r = [ko, en if en != ko else "", la, lo, kind, d, ph]; rows.append(r); seen.setdefault(key, []).append(r)
rows.sort(key=lambda r: (r[2], r[3]))
json.dump(rows, open(sys.argv[2], "w"), ensure_ascii=False, separators=(",", ":"))
import collections
print(len(rows), "kept,", dropped, "dropped;", collections.Counter(r[4] for r in rows), collections.Counter(x for r in rows for x in r[5] or ["none"]), "phones", sum(bool(r[6]) for r in rows))
