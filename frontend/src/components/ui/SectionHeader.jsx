import { motion } from 'framer-motion';

const SectionHeader = ({ eyebrow, title, description, align = 'center', className = '' }) => (
  <motion.div
    className={`mb-5 ${align === 'center' ? 'text-center mx-auto' : ''} ${className}`}
    style={{ maxWidth: align === 'center' ? 640 : undefined }}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.5 }}
  >
    {eyebrow && (
      <p className="text-uppercase fw-semibold mb-2" style={{ color: 'var(--color-primary)', letterSpacing: '0.08em', fontSize: '0.8rem' }}>
        {eyebrow}
      </p>
    )}
    <h2 className="display-6 mb-3">{title}</h2>
    {description && <p className="lead mb-0" style={{ color: 'var(--color-text-muted)' }}>{description}</p>}
  </motion.div>
);

export default SectionHeader;
