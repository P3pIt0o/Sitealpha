import { ScrollProgress } from '@/components/scroll-progress'
import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { Agents } from '@/components/agents'
import { OffreNoel } from '@/components/offre-noel'
import { AgentBuild } from '@/components/agent-build'
import { TechMarquee } from '@/components/tech-marquee'
import { Services } from '@/components/services'
import { Projects } from '@/components/projects'
import { About } from '@/components/about'
import { Contact } from '@/components/contact'
import { SiteFooter } from '@/components/site-footer'
import { FilZone } from '@/components/fil-conducteur'

export default function Page() {
  return (
    <>
      <ScrollProgress />
      <SiteHeader />
      <main>
        <Hero />
        <AgentBuild />
        <FilZone>
          <OffreNoel />
          <Agents />
        </FilZone>
        <TechMarquee />
        <Services />
        <Projects />
        <About />
        <Contact />
      </main>
      <SiteFooter />
    </>
  )
}
