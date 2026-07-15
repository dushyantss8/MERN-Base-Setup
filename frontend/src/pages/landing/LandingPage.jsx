import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import Hero, { AnimatedCounter } from './Hero';
import SectionHeader from '@/components/ui/SectionHeader';
import Card from '@/components/ui/Card';
import Carousel, { CarouselSlide } from '@/components/ui/Carousel';
import Skeleton from '@/components/ui/Skeleton';
import { features, stats, categories, products, testimonials, faqs } from '@/data/landing';
import notify from '@/helpers/notify';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45 },
};

const LandingPage = () => {
  const [productsLoading] = useState(false);

  return (
    <>
      <Hero />

      <section id="features" className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Capabilities"
            title="Everything you need before the first feature"
            description="Security, structure, and UI primitives that stay out of your way — and scale when your product does."
          />
          <div className="row g-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div key={feature.title} className="col-md-6 col-lg-4" {...fadeUp} transition={{ delay: index * 0.05 }}>
                  <Card>
                    <div
                      className="d-inline-flex align-items-center justify-content-center mb-3"
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: 'var(--color-primary-soft)',
                        color: 'var(--color-primary)',
                      }}
                    >
                      <Icon size={22} />
                    </div>
                    <h3 className="h5 mb-2">{feature.title}</h3>
                    <p className="mb-0" style={{ color: 'var(--color-text-muted)' }}>
                      {feature.description}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="row g-4 text-center">
            {stats.map((stat) => (
              <div key={stat.label} className="col-6 col-md-3">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                <p className="mt-2 mb-0" style={{ color: 'var(--color-text-muted)' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Use cases"
            title="Built for the products you will actually ship"
            description="Start from a commercial-grade shell, then layer your domain on top."
          />
          <div className="row g-4">
            {categories.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <motion.div key={cat.title} className="col-md-6" {...fadeUp} transition={{ delay: i * 0.06 }}>
                  <div className="surface-card p-4 h-100 position-relative overflow-hidden" style={{ cursor: 'default' }}>
                    <div
                      className="position-absolute top-0 end-0"
                      style={{
                        width: 140,
                        height: 140,
                        background: `radial-gradient(circle, ${cat.tone}40, transparent 70%)`,
                        transform: 'translate(28%, -28%)',
                      }}
                      aria-hidden="true"
                    />
                    <div className="use-case-card__icon position-relative" style={{ background: cat.tone }}>
                      <Icon size={22} />
                    </div>
                    <h3 className="h4 mb-2 position-relative">{cat.title}</h3>
                    <p className="mb-0 position-relative" style={{ color: 'var(--color-text-muted)' }}>
                      {cat.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="products" className="section section-muted">
        <div className="container">
          <SectionHeader
            eyebrow="Modules"
            title="Popular building blocks"
            description="Placeholder catalog cards to demonstrate carousels, skeletons, and product UI patterns."
          />
          {productsLoading ? (
            <div className="row g-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="col-md-4">
                  <Skeleton height={220} />
                </div>
              ))}
            </div>
          ) : (
            <Carousel options={{ loop: true, align: 'start', slidesToScroll: 1 }}>
              {products.map((product) => {
                const Icon = product.icon;
                return (
                  <CarouselSlide key={product.id} className="pe-3" style={{ flex: '0 0 85%', maxWidth: 340 }}>
                    <div className="surface-card p-3 h-100">
                      <div className="product-card-media mb-3 d-flex align-items-end p-3">
                        <div className="product-card-media__visual" aria-hidden="true">
                          <span className="product-card-media__glow" style={{ background: `radial-gradient(circle, ${product.tone}55, transparent 70%)` }} />
                          <Icon size={48} strokeWidth={1.5} style={{ color: product.tone, position: 'relative', zIndex: 1 }} />
                        </div>
                        <span
                          className="badge rounded-pill position-relative"
                          style={{ background: 'var(--color-surface)', color: 'var(--color-text)', zIndex: 1 }}
                        >
                          {product.tag}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h3 className="h5 mb-0">{product.name}</h3>
                        <span className="fw-semibold text-nowrap" style={{ color: 'var(--color-primary)' }}>
                          {product.price}
                        </span>
                      </div>
                      <p className="mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
                        {product.description}
                      </p>
                    </div>
                  </CarouselSlide>
                );
              })}
            </Carousel>
          )}
        </div>
      </section>

      <section id="testimonials" className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Social proof"
            title="Trusted by teams who care about foundations"
            description="Illustrative quotes that show how testimonial carousels can sit in your marketing pages."
          />
          <Carousel autoplay showControls>
            {testimonials.map((t) => (
              <CarouselSlide key={t.name} className="pe-3" style={{ flex: '0 0 90%', maxWidth: 420 }}>
                <div className="surface-card p-4 h-100">
                  <div className="d-flex gap-1 mb-3" style={{ color: '#f59e0b' }}>
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} size={16} fill="currentColor" />
                    ))}
                  </div>
                  <p className="mb-4" style={{ color: 'var(--color-text)', overflowWrap: 'anywhere' }}>
                    “{t.quote}”
                  </p>
                  <div className="d-flex align-items-center gap-3">
                    <span
                      className="testimonial-avatar"
                      style={{ background: t.tone, color: '#fff' }}
                      aria-hidden="true"
                    >
                      {t.initials}
                    </span>
                    <div>
                      <p className="mb-0 fw-semibold">{t.name}</p>
                      <p className="mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
                        {t.role}
                      </p>
                    </div>
                  </div>
                </div>
              </CarouselSlide>
            ))}
          </Carousel>
        </div>
      </section>

      <section id="faq" className="section section-muted">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <SectionHeader
                eyebrow="FAQ"
                title="Answers before you clone the repo"
                description="Straight talk about what this starter is — and isn’t."
              />
              <div className="accordion accordion-brand" id="faqAccordion">
                {faqs.map((item, index) => (
                  <div className="accordion-item" key={item.q}>
                    <h2 className="accordion-header">
                      <button
                        className={`accordion-button ${index !== 0 ? 'collapsed' : ''}`}
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#faq-${index}`}
                        aria-expanded={index === 0}
                        aria-controls={`faq-${index}`}
                      >
                        {item.q}
                      </button>
                    </h2>
                    <div
                      id={`faq-${index}`}
                      className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                      data-bs-parent="#faqAccordion"
                    >
                      <div className="accordion-body">{item.a}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <motion.div
            className="rounded-4 p-4 p-md-5 text-center border"
            style={{
              background:
                'linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)), var(--color-surface))',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-md)',
            }}
            {...fadeUp}
          >
            <h2 className="display-6 mb-3">Ship your next product on a solid base</h2>
            <p className="mb-4 mx-auto" style={{ color: 'var(--color-text-muted)', maxWidth: 480 }}>
              Join the newsletter for architecture notes and starter updates — or open the app and start building.
            </p>
            <form
              className="d-flex flex-column flex-sm-row gap-2 justify-content-center mx-auto"
              style={{ maxWidth: 480 }}
              onSubmit={(e) => {
                e.preventDefault();
                notify.success('Thanks — you are on the list.');
                e.target.reset();
              }}
            >
              <input
                type="email"
                required
                className="form-control form-control-brand"
                placeholder="Work email"
                aria-label="Email for newsletter"
              />
              <button type="submit" className="btn btn-brand text-nowrap">
                Subscribe
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default LandingPage;
