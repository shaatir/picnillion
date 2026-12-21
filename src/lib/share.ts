import { pixelBasketSvg } from './pixelArt'
import { dishEmoji, dailyGameNumber, estimatedTopPercent, rankForScore } from './scoring'

import type { PackedAnswer } from '../types'

export const LIVE_URL = 'https://shaatir.github.io/picnillion/'

export function buildShareCard(answers: PackedAnswer[], score: number, url = LIVE_URL): string {
  const rank = rankForScore(score)
  const strip = answers.map((answer) => dishEmoji(answer.tier)).join('')
  return [
    `picnillion #${dailyGameNumber()}`,
    `my score: ${score} pts · top ${estimatedTopPercent(score)}% in sf`,
    strip,
    `awarded title: ${rank.title.toLowerCase()}`,
    'beat that:',
    url,
  ].join('\n')
}

export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.left = '-9999px'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  }
}

export async function renderInviteImage(): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1180
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  await document.fonts.ready
  await Promise.all([
    document.fonts.load('32px "Press Start 2P"'),
    document.fonts.load('36px "Pixelify Sans"'),
    document.fonts.load('36px "VT323"'),
  ])

  ctx.imageSmoothingEnabled = false
  ctx.fillStyle = '#143024'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#79c4ff'
  ctx.fillRect(0, 0, canvas.width, 280)
  ctx.fillStyle = '#6fbf55'
  ctx.fillRect(0, 280, canvas.width, 220)
  ctx.fillStyle = '#3f8a3c'
  ctx.fillRect(0, 500, canvas.width, 850)

  ctx.fillStyle = '#f3d7a1'
  ctx.fillRect(120, 860, 840, 280)
  ctx.fillStyle = '#e7b56a'
  for (let x = 120; x < 960; x += 48) ctx.fillRect(x, 860, 24, 280)
  for (let y = 860; y < 1140; y += 48) ctx.fillRect(120, y, 840, 24)

  ctx.fillStyle = '#101820'
  ctx.fillRect(72, 72, 936, 1036)
  ctx.strokeStyle = '#5ce1e6'
  ctx.lineWidth = 8
  ctx.strokeRect(72, 72, 936, 1036)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#ff6ad5'
  ctx.font = '42px "Press Start 2P", monospace'
  ctx.fillText('PICNILLION', 548, 168)
  ctx.fillStyle = '#5ce1e6'
  ctx.fillText('PICNILLION', 532, 168)
  ctx.fillStyle = '#fff6d8'
  ctx.fillText('PICNILLION', 540, 168)

  ctx.fillStyle = '#ffd36a'
  ctx.font = '22px "Press Start 2P", monospace'
  ctx.fillText('SPECIAL INVITE', 540, 240)

  ctx.fillStyle = '#e7f6d8'
  ctx.font = '36px "Pixelify Sans", sans-serif'
  ctx.fillText('for sf office / workplace managers', 540, 310)

  const basketImage = await svgToImage(pixelBasketSvg(['rare', 'deep', 'golden'], true))
  ctx.drawImage(basketImage, 250, 360, 580, 376)

  ctx.fillStyle = '#fff6d8'
  ctx.font = '40px "Pixelify Sans", sans-serif'
  ctx.fillText('you are invited to pack a picnic.', 540, 820)
  ctx.fillStyle = '#c5ddb8'
  ctx.font = '32px "Pixelify Sans", sans-serif'
  ctx.fillText('invite only. zero login.', 540, 880)
  ctx.fillStyle = '#ffd36a'
  ctx.font = '30px "VT323", sans-serif'
  ctx.fillText(LIVE_URL.replace('https://', ''), 540, 980)

  ctx.fillStyle = 'rgba(8, 16, 12, 0.16)'
  for (let y = 72; y < 1108; y += 6) ctx.fillRect(72, y, 936, 2)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('invite image failed'))
    }, 'image/png')
  })
}

function svgToImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('share basket failed'))
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
