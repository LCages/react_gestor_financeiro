export function hexToHsl(hex) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      default:
        h = ((rn - gn) / d + 4) / 6;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function isBgLight(l) {
  return l > 40;
}

export function applyCardTheme(cartao) {
  const root = document.documentElement;
  const body = document.body;

  const setDefault = () => {
    root.style.setProperty("--card-color-h", "220");
    root.style.setProperty("--card-color-s", "24%");
    root.style.setProperty("--card-color-l", "10%");
    body.classList.remove("theme-light");
  };

  if (!cartao?.cor) {
    setDefault();
    return;
  }

  try {
    const { h, s, l } = hexToHsl(cartao.cor);
    const lFundo = Math.min(l, 30);
    root.style.setProperty("--card-color-h", String(h));
    root.style.setProperty("--card-color-s", `${Math.max(s, 25)}%`);
    root.style.setProperty("--card-color-l", `${lFundo}%`);
    if (isBgLight(lFundo)) {
      body.classList.add("theme-light");
    } else {
      body.classList.remove("theme-light");
    }
  } catch {
    setDefault();
  }
}
