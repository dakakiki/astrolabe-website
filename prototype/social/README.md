# Slika za deljenje (Open Graph / X)

`og-default.html` → `og-default.png`, 1200 × 630: podrazumevana slika kada se link na sajt podeli (Facebook, LinkedIn, X, poruke). Na sajtu je u biblioteci medija i izabrana u **Yoast SEO → Settings → Site basics → Site image** (4. 12. 2026).

Boje, fontovi i logo su isti kao na sajtu (tokeni iz `theme/astrolabe/assets/css/site.css`, znak i lockup iz `theme/astrolabe/assets/logo/`). Fontovi se učitavaju sa Bunny Fonts, kao na sajtu.

Ponovno pravljenje (Git Bash, iz ovog foldera):

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=8000 --allow-file-access-from-files \
  --screenshot="$(cygpath -w "$PWD")\\og-default.png" "file:///$(cygpath -m "$PWD")/og-default.html"
```

Posle izmene slike: nova slika u biblioteku medija i ponovo izabrana u Yoast-u (stara adresa ostaje u kešu društvenih mreža).
