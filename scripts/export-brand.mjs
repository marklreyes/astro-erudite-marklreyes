// Regenerates the site icons and the brand asset kit from brand/source/*.svg.
// Run with: npm run brand
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const INK = '#0a0a0a'
const PAPER = '#fafafa'
// About 4.5:1 against both white and black, for email clients that force dark mode.
const EMAIL_GRAY = '#767676'

const load = async (name) => {
  const svg = await readFile(`brand/source/${name}.svg`, 'utf8')
  return {
    svg,
    box: svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number),
    d: svg.match(/ d="([^"]+)"/)[1],
  }
}

const art = {
  signature: await load('signature'),
  'signature-heavy': await load('signature-heavy'),
  monogram: await load('monogram'),
}

const tint = ({ svg }, color) => svg.replaceAll('currentColor', color)

const png = ({ svg, box }, color, width) =>
  sharp(Buffer.from(tint({ svg }, color)), {
    density: Math.min(2400, Math.max(72, (72 * width) / box[2])),
  })
    .resize({ width })
    .png()

// Art centered on a colored canvas. `scale` is the share of the width it fills.
const card = (
  { box: [x, y, w, h], d },
  { width, height = width, scale, radius = 0, bg = INK, fg = PAPER, css = '' },
) => {
  const k = (width * scale) / w
  const tx = (width - w * k) / 2 - x * k
  const ty = (height - h * k) / 2 - y * k
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${css}<rect class="bg" width="${width}" height="${height}" rx="${radius}" fill="${bg}"/><path class="fg" fill="${fg}" fill-rule="evenodd" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(5)})" d="${d}"/></svg>\n`
}

const icon = (size, radius = 0.18) =>
  sharp(
    Buffer.from(
      card(art.monogram, { width: 512, scale: 0.76, radius: 512 * radius }),
    ),
  )
    .resize(size)
    .png()

// ICO container holding PNG images.
const ico = (images) => {
  const head = Buffer.alloc(6 + 16 * images.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(images.length, 4)
  let offset = head.length
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i
    head.writeUInt8(size, at)
    head.writeUInt8(size, at + 1)
    head.writeUInt16LE(1, at + 4)
    head.writeUInt16LE(32, at + 6)
    head.writeUInt32LE(data.length, at + 8)
    head.writeUInt32LE(offset, at + 12)
    offset += data.length
  })
  return Buffer.concat([head, ...images.map((i) => i.data)])
}

// One-page vector PDF, `width` points wide, filled with a CMYK color.
const pdf = ({ box: [x, y, w, h], d }, cmyk, width = 252) => {
  const k = width / w
  const n = (v) => v.toFixed(3)
  const pt = (px, py) => [(px - x) * k, (y + h - py) * k]
  const out = [`${cmyk} k`]
  let cur = [0, 0]
  let start = cur
  for (const [, cmd, args] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const v = (args.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
    if (cmd === 'Z') {
      out.push('h')
      cur = start
      continue
    }
    const size = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6 }[cmd]
    if (!size) throw new Error(`Unsupported path command: ${cmd}`)
    for (let i = 0; i < v.length; i += size) {
      const a = v.slice(i, i + size)
      if (cmd === 'H') a.push(cur[1])
      if (cmd === 'V') a.unshift(cur[0])
      const end = a.slice(-2)
      if (size === 6 || size === 4) {
        const c =
          size === 6
            ? a
            : [
                cur[0] + (2 / 3) * (a[0] - cur[0]),
                cur[1] + (2 / 3) * (a[1] - cur[1]),
                end[0] + (2 / 3) * (a[0] - end[0]),
                end[1] + (2 / 3) * (a[1] - end[1]),
                ...end,
              ]
        const p = [0, 2, 4].flatMap((j) => pt(c[j], c[j + 1]))
        out.push(`${p.map(n).join(' ')} c`)
      } else {
        out.push(`${pt(...end).map(n).join(' ')} ${cmd === 'M' ? 'm' : 'l'}`)
        if (cmd === 'M') start = end
      }
      cur = end
    }
  }
  out.push('f*')
  const stream = out.join('\n')
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(width)} ${n(h * k)}]/Resources<<>>/Contents 4 0 R>>`,
    `<</Length ${stream.length}>>\nstream\n${stream}\nendstream`,
  ]
  let body = '%PDF-1.4\n'
  const xref = objects.map((o, i) => {
    const at = body.length
    body += `${i + 1} 0 obj\n${o}\nendobj\n`
    return `${String(at).padStart(10, '0')} 00000 n \n`
  })
  return `${body}xref\n0 5\n0000000000 65535 f \n${xref.join('')}trailer\n<</Size 5/Root 1 0 R>>\nstartxref\n${body.length}\n%%EOF\n`
}

for (const dir of ['svg', 'png', 'email', 'print', 'social'])
  await mkdir(`brand/${dir}`, { recursive: true })

// Asset kit
for (const [name, a] of Object.entries(art)) {
  for (const [label, color] of [
    ['black', INK],
    ['white', '#ffffff'],
  ]) {
    await writeFile(`brand/svg/${name}-${label}.svg`, tint(a, color))
    for (const width of name === 'monogram' ? [512, 2048] : [1000, 4000])
      await png(a, color, width).toFile(
        `brand/png/${name}-${label}-${width}.png`,
      )
  }
  await writeFile(`brand/print/${name}-black-cmyk.pdf`, pdf(a, '0 0 0 1'))
  await writeFile(`brand/print/${name}-white-cmyk.pdf`, pdf(a, '0 0 0 0'))
}
await png(art.signature, INK, 480).toFile('brand/email/signature-black@2x.png')
await png(art.signature, EMAIL_GRAY, 480).toFile(
  'brand/email/signature-gray@2x.png',
)

// Social images
const share = Buffer.from(
  card(art.signature, { width: 1200, height: 630, scale: 0.74 }),
)
const avatar = Buffer.from(card(art.monogram, { width: 1024, scale: 0.6 }))
await sharp(share).png().toFile('brand/social/share-1200x630.png')
await sharp(avatar).png().toFile('brand/social/avatar-1024.png')

// Site files
await sharp(share).png().toFile('public/static/twitter-card.png')
await icon(512).toFile('public/static/logo.png')
await sharp(avatar)
  .resize(200)
  .jpeg({ quality: 92 })
  .toFile('public/static/logo_200x200.jpg')
await writeFile(
  'public/favicon.svg',
  card(art.monogram, {
    width: 64,
    scale: 0.76,
    radius: 11.5,
    css: `<style>@media(prefers-color-scheme:dark){.bg{fill:${PAPER}}.fg{fill:${INK}}}</style>`,
  }),
)
for (const size of [16, 32])
  await icon(size).toFile(`public/favicon-${size}x${size}.png`)
for (const size of [192, 512])
  await icon(size).toFile(`public/android-chrome-${size}x${size}.png`)
// iOS rounds the corners itself.
await icon(180, 0).toFile('public/apple-touch-icon.png')
await writeFile(
  'public/favicon.ico',
  ico(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({
        size,
        data: await icon(size).toBuffer(),
      })),
    ),
  ),
)
