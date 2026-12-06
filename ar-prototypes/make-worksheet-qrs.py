"""Make one QR code per worksheet question.

Reads worksheet-questions.json and writes qr/<label>.png for each question.
Each QR code opens the matching AR prototype with the question in the address.
Run from the ar-prototypes folder:  python3 make-worksheet-qrs.py
"""
import json
import os
from urllib.parse import urlencode

import qrcode

BASE_URL = "https://aharrison-cloud.github.io/curiosity-drive/ar-prototypes/"
here = os.path.dirname(os.path.abspath(__file__))
out_dir = os.path.join(here, "qr")
os.makedirs(out_dir, exist_ok=True)

with open(os.path.join(here, "worksheet-questions.json"), encoding="utf-8") as f:
    questions = json.load(f)

for item in questions:
    params = {"q": item["question"]}
    for key in ("answer", "tol", "unit"):
        if key in item:
            params[key] = item[key]
    url = BASE_URL + item["page"] + "?" + urlencode(params, safe="")
    img = qrcode.make(url)
    path = os.path.join(out_dir, item["label"] + ".png")
    img.save(path)
    print(path, url)
