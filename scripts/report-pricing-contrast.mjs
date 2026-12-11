const luminance = (hex) => {
  const rgb = hex.match(/[\da-f]{2}/gi).map((value) => parseInt(value, 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};
const contrast = (foreground, background) => {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
};
const pairs = [
  ['Paper body copy', '#242820', '#fffefa'],
  ['Muted body copy', '#50564d', '#fffefa'],
  ['Kicker on paper', '#a63f14', '#fffefa'],
  ['Muted copy on light section', '#50564d', '#eeeee7'],
  ['Savings badge', '#4a2511', '#fff4d6'],
  ['Offer badge', '#ffffff', '#4a2511'],
  ['Regular price', '#805d48', '#fffdf9'],
  ['Term and offer note', '#6e4730', '#fffdf9'],
  ['Offer CTA', '#ffffff', '#582f16'],
  ['Offer highlights', '#4a2511', '#fffdf9'],
  ['Launch price', '#762107', '#fffdf9'],
  ['Link on paper', '#85310e', '#fffefa'],
  ['Core list copy', '#343a31', '#fffefa'],
  ['Orange CTA text', '#242820', '#ff8a35'],
  ['Dark CTA text', '#fffefa', '#242820'],
];
let failed = false;
for (const [label, foreground, background] of pairs) {
  const ratio = contrast(foreground, background);
  const pass = ratio >= 4.5;
  failed ||= !pass;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${label}: ${ratio.toFixed(2)}:1`);
}
if (failed) process.exit(1);
