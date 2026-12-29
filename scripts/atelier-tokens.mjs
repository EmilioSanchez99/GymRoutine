import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const tokens = JSON.parse(readFileSync('docs/redesign-2.0/design-tokens.json', 'utf8'));
const target = 'src/styles/atelier/_tokens.scss';
const kebab = name => name.replace(/[A-Z]/g, c => '-' + c.toLowerCase());

function properties(values, path = '') {
  return Object.entries(values).map(([key, value]) => {
    const name = path + kebab(key);
    if (typeof value === 'object') return properties(value, name + '-');
    const unit = typeof value !== 'number' || /weight|line-height/.test(name)
      ? '' : name.startsWith('motion-') ? 'ms' : 'px';
    if (key === 'safeArea') {
      return ['top','right','bottom','left'].map(side =>
        '  --at-' + name + '-' + side + ': ' + value.replace('*', side) + ';').join('\n');
    }
    return '  --at-' + name + ': ' + value + unit + ';';
  }).join('\n');
}

const {color, brand, font, space, radius, stroke, size, elevation, motion, layout} = tokens;
const scope = '[data-atelier]';
const palette = theme => '  color-scheme: ' + theme + ';\n' + properties(color[theme]);
const css = [
  '// Generado por node scripts/atelier-tokens.mjs --write',
  '$compact: ' + layout.compactMax + 'px;',
  '$tablet: ' + layout.tabletMin + 'px;',
  '$desktop: ' + layout.desktopMin + 'px;',
  scope + ' {', properties({brand,font,space,radius,stroke,size,elevation,motion,layout}),
  palette('light'), '}',
  scope + '[data-theme=dark] {', palette('dark'), '}',
  '@media (prefers-color-scheme: dark) {',
  '  ' + scope + ':not([data-theme=light]) {', palette('dark'), '  }', '}', ''
].join('\n');
if (process.argv.includes('--write')) writeFileSync(target, css);
assert.equal(readFileSync(target,'utf8').replaceAll('\r\n','\n'), css);
console.log('Tokens Atelier verificados');
