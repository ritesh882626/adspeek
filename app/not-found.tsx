import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import { Button, Container, Label } from '@/components/v4/ui';

export default function NotFoundPage() {
  return (
    <SiteShellV4 headerVariant="onLight">
      <section className="bg-v4-off text-v4-ink pt-[132px] md:pt-[164px] pb-[72px] md:pb-[100px] overflow-hidden">
        <Container>
          <Label tone="onLight" className="mb-4">
            404 · Not found
          </Label>
          <h1 className="font-display uppercase text-[52px] sm:text-[78px] md:text-[116px] leading-[0.92] max-w-[820px] mb-6">
            This page took a <span className="bg-v4-lime px-3">wrong turn.</span>
          </h1>
          <p className="text-[17px] md:text-[19px] text-v4-muted max-w-[540px] mb-8">
            The link you followed may have moved or never existed. Head back home or message us
            directly.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <Button href="/" variant="lime">
              Back to home
            </Button>
            <Button href="/contact" variant="outlineDark">
              Contact us
            </Button>
          </div>

          <div
            aria-hidden="true"
            className="font-display uppercase leading-[0.82] tracking-[-0.02em] text-transparent select-none"
            style={{
              fontSize: 'clamp(96px, 22vw, 280px)',
              WebkitTextStroke: '2px rgba(14,15,19,0.2)',
            }}
          >
            404
          </div>
        </Container>
      </section>
    </SiteShellV4>
  );
}
