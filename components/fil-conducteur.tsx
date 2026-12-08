'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Fil conducteur : prolonge le fil bleu de l'animation « Comment naît votre agent » sur la suite de la page.
 * Le fil principal descend le long du bord gauche ; il se dédouble pour dessiner le contour des éléments marqués
 * data-fil="carte" (cartes de l'offre) et data-fil="bouton" (boutons d'action), au rythme du défilement.
 * Même rendu que le fil d'origine : trait bleu lumineux, tête brillante, chiffres 0 et 1 qui descendent au-dessus.
 */

type Branche = { el: SVGPathElement; len: number; y0: number; y1: number }
type Point = { x: number; y: number; d: string; k: number; bord: boolean }
type Objet = { el: HTMLElement; x: number; y: number; h: number; rang: number; pts: Point[] }
type Texte = { el: HTMLElement; t: string; cles: number[]; y: number; dernier: string }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (x: number) => 1 - Math.pow(1 - x, 3)
const ioEase = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)
const bit = () => (Math.random() < 0.5 ? '0' : '1')
const echap = (c: string) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c)

// Position d'un élément dans la zone, sans tenir compte des transformations d'apparition (translateY des révélations)
function posDans(el: HTMLElement, zone: HTMLElement) {
  let x = 0
  let y = 0
  let n: HTMLElement | null = el
  while (n && n !== zone) {
    x += n.offsetLeft
    y += n.offsetTop
    n = n.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

// Contour arrondi, en partant du milieu du bord gauche, dans le sens des aiguilles d'une montre
function contour(x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2)
  return [
    `M ${x} ${y + h / 2}`,
    `L ${x} ${y + r}`,
    `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
    `L ${x + w - r} ${y}`,
    `A ${r} ${r} 0 0 1 ${x + w} ${y + r}`,
    `L ${x + w} ${y + h - r}`,
    `A ${r} ${r} 0 0 1 ${x + w - r} ${y + h}`,
    `L ${x + r} ${y + h}`,
    `A ${r} ${r} 0 0 1 ${x} ${y + h - r}`,
    `L ${x} ${y + h / 2}`,
  ].join(' ')
}

export function FilZone({ children }: { children: ReactNode }) {
  const zoneRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const zone = zoneRef.current
    const svg = svgRef.current
    if (!zone || !svg) return
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ns = 'http://www.w3.org/2000/svg'
    const groupe = svg.querySelector('g[data-traits]') as SVGGElement
    const principal = svg.querySelector('path[data-principal]') as SVGPathElement
    const tete = svg.querySelector('g[data-tete]') as SVGGElement
    const chiffres = Array.from(svg.querySelectorAll<SVGTextElement>('text[data-bit]'))
    const cv = canvasRef.current
    const c = cv?.getContext('2d') ?? null
    let objets: Objet[] = []
    let textes: Texte[] = []
    if (!reduit) {
      zone.querySelectorAll<HTMLElement>('[data-bits]').forEach((el) => (el.style.opacity = '0'))
    }
    textes = Array.from(zone.querySelectorAll<HTMLElement>('[data-decode]')).map((el) => {
      const t = el.textContent ?? ''
      return { el, t, cles: [...t].map(() => Math.random()), y: 0, dernier: '' }
    })
    const taille = () => {
      if (!cv || !c) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = window.innerWidth * dpr
      cv.height = window.innerHeight * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    taille()
    window.addEventListener('resize', taille)

    let branches: Branche[] = []
    let echantillons: [number, number, number, number][] = []
    let total = 0
    let raf = 0
    let lissage = 0

    const construire = () => {
      const W = zone.offsetWidth
      const H = zone.offsetHeight
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      svg.style.height = `${H}px`
      const xFil = W < 1024 ? 12 : Math.max(12, W / 2 - 536)
      const xDepart = W < 1024 ? 12 : W * 0.43
      const mobile = W < 1024
      const G = 12
      const D = W - 12
      let x = xDepart
      let y = 0
      let d = `M ${xDepart} 0`
      const vers = (nx: number, ny: number) => {
        const my = (y + ny) / 2
        d += ` C ${x} ${my}, ${nx} ${my}, ${nx} ${ny}`
        x = nx
        y = ny
      }
      vers(xFil, 160)
      let cote = 0
      zone.querySelectorAll<HTMLElement>('[data-fil="zig"], [data-fil="anneau"]').forEach((el) => {
        if (!mobile) return
        const r = posDans(el, zone)
        if (el.dataset.fil === 'zig') {
          if (r.y - 26 < y + 10) return
          vers(x, r.y - 26)
          cote = 1 - cote
          vers(cote ? D : G, r.y - 2)
        } else {
          const cx = r.x + r.w / 2
          const cy = r.y + r.h / 2
          const rad = r.w / 2 + 7
          if (cy < y + 20) return
          vers(x, cy - 60)
          vers(cx - rad, cy)
          d += ` A ${rad} ${rad} 0 1 0 ${cx + rad} ${cy} A ${rad} ${rad} 0 1 0 ${cx - rad} ${cy + 0.1}`
          x = cx - rad
          y = cy
        }
      })
      vers(x, H - 40)
      principal.setAttribute('d', d)
      total = principal.getTotalLength()
      principal.style.strokeDasharray = `${total}`
      echantillons = []
      let maxY = -1
      for (let l = 0; l <= total; l += 4) {
        const p = principal.getPointAtLength(l)
        maxY = Math.max(maxY, p.y)
        echantillons.push([l, maxY, p.x, p.y])
      }

      branches.forEach((b) => b.el.remove())
      branches = Array.from(zone.querySelectorAll<HTMLElement>('[data-fil="carte"], [data-fil="bouton"]')).map((el) => {
        const { x, y, w, h } = posDans(el, zone)
        const bouton = el.dataset.fil === 'bouton'
        const o = bouton ? 6 : 9
        const r = (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) + o
        const p = document.createElementNS(ns, 'path')
        p.setAttribute('d', contour(x - o, y - o, w + 2 * o, h + 2 * o, r))
        p.setAttribute('fill', 'none')
        p.setAttribute('stroke', 'rgb(120 190 255)')
        p.setAttribute('stroke-width', bouton ? '1.6' : '2')
        p.setAttribute('stroke-linecap', 'round')
        groupe.appendChild(p)
        const len = p.getTotalLength()
        p.style.strokeDasharray = `${len}`
        p.style.strokeDashoffset = `${len}`
        return { el: p, len, y0: y - o, y1: y + h + o + (bouton ? 40 : 80) }
      })

      objets = Array.from(zone.querySelectorAll<HTMLElement>('[data-bits]')).map((el) => {
        const r = posDans(el, zone)
        const freres = Array.from(el.parentElement?.querySelectorAll('[data-bits]') ?? [])
        const pts: Point[] = []
        const pas = 7
        for (let yy = 0; yy < r.h; yy += pas)
          for (let xx = 0; xx < r.w; xx += pas) {
            const bord = xx < pas || yy < pas || xx > r.w - pas * 1.5 || yy > r.h - pas * 1.5
            if (bord || Math.random() < 0.55)
              pts.push({ x: xx, y: yy, d: bit(), k: Math.random() * 0.55 + (1 - yy / r.h) * 0.25, bord })
          }
        return { el, x: r.x, y: r.y, h: r.h, rang: freres.indexOf(el), pts }
      })
      textes.forEach((tx) => (tx.y = posDans(tx.el, zone).y))
    }

    const image = (t: number) => {
      const rz = zone.getBoundingClientRect()
      const cible = reduit ? Number.POSITIVE_INFINITY : window.innerHeight * 0.62 - rz.top
      lissage += (cible - lissage) * 0.18
      const y = reduit ? cible : lissage

      let k = 0
      while (k < echantillons.length - 1 && echantillons[k + 1][1] <= y) k++
      const e = echantillons[k] ?? [0, 0, 12, 0]
      principal.style.strokeDashoffset = `${total - e[0]}`
      const visible = e[0] > 2 && e[0] < total - 4
      tete.setAttribute('transform', `translate(${e[2]} ${e[3]})`)
      tete.style.opacity = visible ? '1' : '0'

      chiffres.forEach((c, i) => {
        const s = echantillons[k - (i + 1) * 6]
        if (!s || reduit) {
          c.style.opacity = '0'
          return
        }
        if (Math.random() < 0.3) c.textContent = Math.random() < 0.5 ? '0' : '1'
        c.setAttribute('x', String(s[2] + Math.sin(i * 1.9 + t / 320) * 6))
        c.setAttribute('y', String(s[3]))
        c.style.opacity = String((1 - i / chiffres.length) * 0.55)
      })

      branches.forEach((b) => {
        const p = clamp((y - b.y0) / (b.y1 - b.y0))
        b.el.style.strokeDashoffset = `${b.len * (1 - p)}`
      })

      if (c) c.clearRect(0, 0, window.innerWidth, window.innerHeight)
      const tx = e[2] + rz.left
      const ty = e[3] + rz.top
      objets.forEach((o) => {
        const p = reduit ? 1 : clamp((y - (o.y - 40) - o.rang * 50) / 300)
        const forme = clamp(p / 0.62)
        const plein = ease(clamp((p - 0.58) / 0.25))
        o.el.style.opacity = String(plein)
        const vy = o.y + rz.top
        if (!c || forme <= 0 || plein >= 1 || vy > window.innerHeight + 40 || vy + o.h < -40) return
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = '700 8px ui-monospace, SFMono-Regular, Menlo, monospace'
        for (const q of o.pts) {
          const lp = ioEase(clamp((forme - q.k * 0.6) / 0.4))
          if (lp <= 0) continue
          if (lp < 1 && Math.random() < 0.25) q.d = bit()
          const gx = rz.left + o.x + q.x
          const gy = vy + q.y
          const bx = tx + (gx - tx) * lp
          const by = ty + (gy - ty) * lp - Math.sin(lp * Math.PI) * 30
          const a = (lp < 1 ? 0.35 + lp * 0.55 : 0.9) * (1 - plein)
          c.fillStyle = q.bord ? `rgba(170,215,255,${a})` : `rgba(90,150,235,${a * 0.8})`
          c.fillText(q.d, bx, by)
        }
      })

      textes.forEach((txt) => {
        const p = reduit ? 1 : clamp((y - txt.y + 20) / 240)
        let h = ''
        for (let i = 0; i < txt.t.length; i++) {
          const ch = txt.t[i]
          if (ch === ' ' || p >= 1 || txt.cles[i] * 0.7 + (i / txt.t.length) * 0.3 < p * 1.15 - 0.15) h += echap(ch)
          else h += `<span class="fil-b"${p <= 0 ? ' style="opacity:.25"' : ''}>${bit()}</span>`
        }
        if (h !== txt.dernier) {
          txt.el.innerHTML = h
          txt.dernier = h
        }
      })
      if (!reduit) raf = requestAnimationFrame(image)
    }

    construire()
    const ro = new ResizeObserver(() => construire())
    ro.observe(zone)
    window.addEventListener('load', construire)
    const io = new IntersectionObserver(([en]) => {
      cancelAnimationFrame(raf)
      if (en.isIntersecting || reduit) raf = requestAnimationFrame(image)
    })
    io.observe(zone)
    if (reduit) image(0)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('load', construire)
      window.removeEventListener('resize', taille)
      branches.forEach((b) => b.el.remove())
      textes.forEach((txt) => (txt.el.textContent = txt.t))
      zone.querySelectorAll<HTMLElement>('[data-bits]').forEach((el) => (el.style.opacity = ''))
    }
  }, [])

  return (
    <div ref={zoneRef} className="relative">
      {children}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-20 h-screen w-screen" />
      <svg
        ref={svgRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-10 w-full overflow-visible"
        style={{ filter: 'drop-shadow(0 0 6px rgb(75 151 243 / 0.85))' }}
      >
        <g data-traits="">
          <path data-principal="" fill="none" stroke="rgb(120 190 255)" strokeWidth={2} strokeLinecap="round" />
        </g>
        {Array.from({ length: 22 }, (_, i) => (
          <text
            key={i}
            data-bit=""
            textAnchor="middle"
            dominantBaseline="middle"
            fill="rgb(127 184 255)"
            style={{ font: '700 9px ui-monospace, SFMono-Regular, Menlo, monospace', opacity: 0 }}
          >
            {i % 2 ? '1' : '0'}
          </text>
        ))}
        <g data-tete="" style={{ opacity: 0 }}>
          <circle r={18} fill="rgb(120 180 255 / 0.18)" />
          <circle r={3.5} fill="#d6ecff" />
        </g>
      </svg>
    </div>
  )
}
