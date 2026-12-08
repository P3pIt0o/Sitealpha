'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Fil conducteur : prolonge le fil bleu de l'animation « Comment naît votre agent » sur la suite de la page.
 * Le fil principal descend le long du bord gauche ; il se dédouble pour dessiner le contour des éléments marqués
 * data-fil="carte" (cartes de l'offre) et data-fil="bouton" (boutons d'action), au rythme du défilement.
 * Même rendu que le fil d'origine : trait bleu lumineux, tête brillante, chiffres 0 et 1 qui descendent au-dessus.
 */

type Branche = { el: SVGPathElement; len: number; y0: number; y1: number }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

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
      principal.setAttribute(
        'd',
        `M ${xDepart} 0 C ${xDepart} 90, ${xFil} 60, ${xFil} 160 L ${xFil} ${H - 40}`,
      )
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
      branches = Array.from(zone.querySelectorAll<HTMLElement>('[data-fil]')).map((el) => {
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
      branches.forEach((b) => b.el.remove())
    }
  }, [])

  return (
    <div ref={zoneRef} className="relative">
      {children}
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
