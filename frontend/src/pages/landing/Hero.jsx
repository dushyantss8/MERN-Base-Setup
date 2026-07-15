import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import { ROUTES } from '@/constants';
import config from '@/config';
import Button from '@/components/ui/Button';
import { useEffect, useRef, useState } from 'react';

const Hero = () => (
  <section className="gradient-hero section pt-5 pb-5">
    <div className="container">
      <div className="row align-items-center g-5 min-vh-75">
        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p
              className="fw-semibold text-uppercase mb-3"
              style={{ color: 'var(--color-primary)', letterSpacing: '0.1em', fontSize: '0.78rem' }}
            >
              {config.appName}
            </p>
            <h1 className="display-4 fw-bold mb-3" style={{ letterSpacing: '-0.04em' }}>
              Ship production apps without rebuilding the foundation
            </h1>
            <p className="lead mb-4" style={{ color: 'var(--color-text-muted)', maxWidth: 520 }}>
              An enterprise-ready MERN starter with secure auth, clean architecture, and a premium UI layer —
              so your next SaaS, commerce, or internal tool starts ahead.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Button as={Link} to={ROUTES.REGISTER} variant="brand" className="d-inline-flex align-items-center gap-2">
                Start building <ArrowRight size={18} />
              </Button>
              <Button as="a" href="#features" variant="ghost" className="d-inline-flex align-items-center gap-2">
                <Play size={16} /> Explore features
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="col-lg-6">
          <motion.div
            className="position-relative"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <div
              className="rounded-4 p-4 p-md-5 border"
              style={{
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-lg)',
                minHeight: 360,
              }}
            >
              <div className="d-flex gap-2 mb-4">
                <span className="rounded-circle" style={{ width: 10, height: 10, background: '#f87171' }} />
                <span className="rounded-circle" style={{ width: 10, height: 10, background: '#fbbf24' }} />
                <span className="rounded-circle" style={{ width: 10, height: 10, background: '#34d399' }} />
              </div>
              <div className="row g-3">
                {['JWT Auth', 'Swagger', 'Winston', 'Zod', 'Redux', 'Themes'].map((label, i) => (
                  <div key={label} className="col-6">
                    <motion.div
                      className="p-3 rounded-3 border h-100"
                      style={{
                        borderColor: 'var(--color-border)',
                        background: i % 2 === 0 ? 'var(--color-primary-soft)' : 'var(--color-bg)',
                      }}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.08 }}
                    >
                      <p className="mb-0 small fw-semibold">{label}</p>
                      <p className="mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
                        Production module
                      </p>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  </section>
);

export const AnimatedCounter = ({ value, suffix = '', duration = 1600 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(value * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, duration]);

  const formatted =
    value % 1 === 0 ? Math.round(display).toLocaleString() : display.toFixed(1);

  return (
    <span ref={ref} className="stat-value">
      {formatted}
      {suffix}
    </span>
  );
};

export default Hero;
