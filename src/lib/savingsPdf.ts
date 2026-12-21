import { cloudMarkup, grassTuftMarkup, pixelBasketSvg, sunMarkup, treeMarkup } from './pixelArt'
import { formatMoney, mealScopeLabel, savingsBrief, vendorLabel } from './scorecard'
import { jpegToPdf } from './pdf'
import type { ScorecardInput, ScorecardResult } from '../types'

export const PICNIC_LOGO_SRC = `${import.meta.env.BASE_URL}picnic-by-atoms-logo.png`

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('picnic logo failed to load'))
    image.src = src
  })
}

function svgToImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('picnic art failed to load'))
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

function spriteSvg(markup: string, viewBox: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" shape-rendering="crispEdges">${markup}</svg>`
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = next
    }
  }
  if (current) lines.push(current)
  return lines
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, start: number, family: string): number {
  let size = start
  while (size > 36) {
    ctx.font = `${size}px ${family}`
    if (ctx.measureText(text).width <= maxWidth) return size
    size -= 2
  }
  return size
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill = '#101820') {
  ctx.fillStyle = fill
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = '#5ce1e6'
  ctx.lineWidth = 6
  ctx.strokeRect(x, y, w, h)
}

function comparisonCopy(input: ScorecardInput): { current: string; picnic: string } {
  if (input.mealScope === 'none') {
    return {
      current: 'employee delivery fees, with no office subsidy',
      picnic: 'no company order on this sheet',
    }
  }
  if (input.mealScope === 'complicated') {
    return {
      current: `company lunch plus employee fees, ${vendorLabel(input.vendor)}`,
      picnic: 'Picnic covers the company lunch portion',
    }
  }
  return {
    current: vendorLabel(input.vendor),
    picnic: `${mealScopeLabel(input.mealScope)} through Picnic by Atoms`,
  }
}

export async function renderSavingsPdf(input: ScorecardInput, result: ScorecardResult): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = 1530
  canvas.height = 1980
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  await document.fonts.ready
  await Promise.all([
    document.fonts.load('28px "Press Start 2P"'),
    document.fonts.load('36px "Pixelify Sans"'),
    document.fonts.load('72px "Baskillion Digits"'),
    document.fonts.load('72px "VT323"'),
  ])

  const logo = await loadImage(PICNIC_LOGO_SRC)
  const [basket, sun, cloud, oak, pine, tuft] = await Promise.all([
    svgToImage(pixelBasketSvg(['rare', 'deep', 'golden'], true)),
    svgToImage(spriteSvg(sunMarkup(), '0 0 12 12')),
    svgToImage(spriteSvg(cloudMarkup(), '0 0 14 5')),
    svgToImage(spriteSvg(treeMarkup('oak'), '0 0 12 11')),
    svgToImage(spriteSvg(treeMarkup('pine'), '0 0 12 11')),
    svgToImage(spriteSvg(grassTuftMarkup(), '0 0 8 4')),
  ])
  const brief = savingsBrief(input)
  const comparison = comparisonCopy(input)
  const annualSavings = formatMoney(result.annualSavings)
  const currentMonthly = formatMoney(result.currentMonthly)
  const picnicMonthly = formatMoney(result.picnicMonthly)
  const monthlyGap = formatMoney(Math.max(0, result.currentMonthly - result.picnicMonthly))

  ctx.imageSmoothingEnabled = false
  ctx.fillStyle = '#143024'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#79c4ff'
  ctx.fillRect(0, 0, canvas.width, 250)
  ctx.drawImage(sun, 64, 28, 84, 84)
  ctx.drawImage(cloud, 190, 42, 150, 54)
  ctx.drawImage(cloud, 430, 68, 120, 42)
  ctx.fillStyle = '#4f9a45'
  ctx.fillRect(0, 168, canvas.width, 82)
  ctx.fillStyle = '#3f8a3c'
  ctx.fillRect(0, 220, canvas.width, 1760)
  ctx.drawImage(oak, 70, 118, 78, 72)
  ctx.drawImage(pine, 160, 108, 64, 82)
  ctx.drawImage(tuft, 250, 196, 42, 22)
  ctx.drawImage(tuft, 1280, 198, 42, 22)
  ctx.drawImage(basket, 1088, 36, 280, 182)

  ctx.fillStyle = 'rgba(8, 16, 12, 0.12)'
  for (let y = 0; y < 250; y += 8) ctx.fillRect(0, y, canvas.width, 2)

  panel(ctx, 48, 268, 1434, 1656)

  ctx.fillStyle = '#000000'
  ctx.fillRect(88, 308, 1354, 168)
  const logoHeight = 108
  const logoWidth = (logo.width / logo.height) * logoHeight
  ctx.drawImage(logo, 765 - logoWidth / 2, 338, logoWidth, logoHeight)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffd36a'
  ctx.font = '22px "Press Start 2P", monospace'
  ctx.fillText('PICNIC BY ATOMS', 765, 520)

  ctx.fillStyle = '#fff6d8'
  ctx.font = '34px "Press Start 2P", monospace'
  ctx.fillText('sf lunch savings', 765, 580)

  ctx.fillStyle = '#e7f6d8'
  ctx.font = '30px "Pixelify Sans", sans-serif'
  ctx.fillText('a one-page estimate for your boss', 765, 628)

  panel(ctx, 88, 662, 1354, 340, '#1b1408')
  ctx.strokeStyle = '#ffd36a'
  ctx.lineWidth = 6
  ctx.strokeRect(88, 662, 1354, 340)

  ctx.fillStyle = '#ffd36a'
  ctx.font = '20px "Press Start 2P", monospace'
  ctx.fillText('ANNUAL SAVINGS', 765, 722)

  const heroSize = fitFont(ctx, annualSavings, 1180, 108, '"Baskillion Digits", "VT323", sans-serif')
  ctx.fillStyle = '#fff6d8'
  ctx.font = `${heroSize}px "Baskillion Digits", "VT323", sans-serif`
  ctx.fillText(annualSavings, 765, 840)

  ctx.fillStyle = '#e7f6d8'
  ctx.font = '32px "Baskillion Digits", "Pixelify Sans", sans-serif'
  ctx.fillText(`${result.hoursSavedMo} hours back each month`, 765, 910)
  ctx.fillStyle = '#c5ddb8'
  ctx.font = '28px "Baskillion Digits", "Pixelify Sans", sans-serif'
  ctx.fillText(`${monthlyGap} less each month`, 765, 956)

  panel(ctx, 88, 1030, 658, 300)
  panel(ctx, 784, 1030, 658, 300)

  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffd36a'
  ctx.font = '16px "Press Start 2P", monospace'
  ctx.fillText('CURRENT', 120, 1080)
  ctx.fillText('PICNIC', 816, 1080)

  ctx.fillStyle = '#fff6d8'
  ctx.font = '52px "Baskillion Digits", "VT323", sans-serif'
  ctx.fillText(currentMonthly, 120, 1150)
  ctx.fillText(picnicMonthly, 816, 1150)

  ctx.fillStyle = '#c5ddb8'
  ctx.font = '26px "Pixelify Sans", sans-serif'
  ctx.fillText('per month', 120, 1192)
  ctx.fillText('per month', 816, 1192)

  ctx.fillStyle = '#e7f6d8'
  ctx.font = '24px "Pixelify Sans", sans-serif'
  wrapText(ctx, comparison.current, 590).slice(0, 3).forEach((line, index) => {
    ctx.fillText(line, 120, 1240 + index * 32)
  })
  wrapText(ctx, comparison.picnic, 590).slice(0, 3).forEach((line, index) => {
    ctx.fillText(line, 816, 1240 + index * 32)
  })

  ctx.font = '26px "Pixelify Sans", sans-serif'
  const briefLines = brief.flatMap((line) => wrapText(ctx, line, 1260))
  const briefHeight = 78 + briefLines.length * 34 + 28
  panel(ctx, 88, 1360, 1354, briefHeight)
  ctx.fillStyle = '#ffd36a'
  ctx.font = '16px "Press Start 2P", monospace'
  ctx.fillText('HOW THIS WAS COUNTED', 120, 1412)

  ctx.fillStyle = '#e7f6d8'
  ctx.font = '26px "Pixelify Sans", sans-serif'
  let lineY = 1464
  for (const part of briefLines) {
    ctx.fillText(part, 120, lineY)
    lineY += 34
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#c5ddb8'
  ctx.font = '24px "Pixelify Sans", sans-serif'
  ctx.fillText('numbers follow the scorecard as edited. this is an estimate, not an invoice.', 765, 1360 + briefHeight + 48)
  ctx.fillStyle = '#ffd36a'
  ctx.font = '24px "Pixelify Sans", sans-serif'
  ctx.fillText('Picnic by Atoms  ·  trypicnic.com', 765, 1360 + briefHeight + 88)

  const jpegBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('savings jpeg failed'))
      },
      'image/jpeg',
      0.94,
    )
  })
  const jpeg = new Uint8Array(await jpegBlob.arrayBuffer())
  return jpegToPdf(jpeg, canvas.width, canvas.height)
}
