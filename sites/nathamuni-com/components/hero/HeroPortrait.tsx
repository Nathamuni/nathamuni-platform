import { ThemedImage } from '@/components/ui/ThemedImage'
import { PORTRAIT } from '@/lib/art'

export function HeroPortrait() {
  return (
    <div className="hero-portrait-frame" data-testid="hero-portrait-frame">
      <span className="hero-portrait-ring" aria-hidden />
      <ThemedImage
        base="/images/generated/about-portrait"
        alt="Nathamuni S R, Tamil creator and AI researcher from Trichy"
        {...PORTRAIT}
        className="hero-portrait-img"
        fetchPriority="high"
        testId="hero-portrait-img"
      />
    </div>
  )
}
