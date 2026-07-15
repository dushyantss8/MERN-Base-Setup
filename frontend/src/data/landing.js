import {
  Shield,
  Zap,
  Layers,
  Lock,
  BarChart3,
  Puzzle,
  Building2,
  ShoppingCart,
  LayoutDashboard,
  GraduationCap,
  KeyRound,
  Server,
  Palette,
  Activity,
  SunMoon,
} from 'lucide-react';

export const features = [
  {
    icon: Shield,
    title: 'Security first',
    description: 'Helmet, rate limits, sanitization, JWT rotation, and Zod validation baked in from day one.',
  },
  {
    icon: Layers,
    title: 'Clean architecture',
    description: 'Controllers, services, repositories, and validators keep domain logic modular and testable.',
  },
  {
    icon: Zap,
    title: 'Ready for scale',
    description: 'API versioning, structured logging, health checks, and extension points for jobs and sockets.',
  },
  {
    icon: Lock,
    title: 'Auth that ships',
    description: 'Register, login, refresh, logout, OTP, email verification, and password reset — production patterns.',
  },
  {
    icon: BarChart3,
    title: 'Observable by default',
    description: 'Winston logs, request IDs, response timing, and Swagger docs for every endpoint.',
  },
  {
    icon: Puzzle,
    title: 'Composable frontend',
    description: 'Redux Toolkit, reusable UI, theming, and routing guards so you start building features — not scaffolding.',
  },
];

export const stats = [
  { value: 99.9, suffix: '%', label: 'Uptime target' },
  { value: 50, suffix: '+', label: 'Reusable modules' },
  { value: 15, suffix: 'ms', label: 'Auth middleware' },
  { value: 100, suffix: '%', label: 'ESM codebase' },
];

export const categories = [
  {
    title: 'SaaS Platforms',
    description: 'Multi-tenant foundations with roles and billing-ready structure.',
    tone: '#0f766e',
    icon: Building2,
  },
  {
    title: 'E-commerce',
    description: 'Catalog-ready UI patterns, carousels, and checkout-ready forms.',
    tone: '#0369a1',
    icon: ShoppingCart,
  },
  {
    title: 'Admin & CRM',
    description: 'Protected app shell with sidebar nav and settings plumbing.',
    tone: '#0e7490',
    icon: LayoutDashboard,
  },
  {
    title: 'Learning & Booking',
    description: 'Extend auth and content models for schedules and cohorts.',
    tone: '#155e75',
    icon: GraduationCap,
  },
];

export const products = [
  {
    id: 1,
    name: 'Auth Kit',
    price: 'Included',
    tag: 'Core',
    description: 'JWT access & refresh with secure cookies.',
    icon: KeyRound,
    tone: '#0f766e',
  },
  {
    id: 2,
    name: 'API Scaffold',
    price: 'Included',
    tag: 'Backend',
    description: 'Versioned Express routes with Swagger.',
    icon: Server,
    tone: '#0369a1',
  },
  {
    id: 3,
    name: 'Design System',
    price: 'Included',
    tag: 'Frontend',
    description: 'Bootstrap 5 + SCSS tokens + components.',
    icon: Palette,
    tone: '#7c3aed',
  },
  {
    id: 4,
    name: 'Ops Layer',
    price: 'Included',
    tag: 'Platform',
    description: 'Logging, health, uploads, and email templates.',
    icon: Activity,
    tone: '#0e7490',
  },
  {
    id: 5,
    name: 'Theme Engine',
    price: 'Included',
    tag: 'UX',
    description: 'Light/dark persistence with CSS variables.',
    icon: SunMoon,
    tone: '#d97706',
  },
];

export const testimonials = [
  {
    quote: 'This is the rare starter that feels like an actual product foundation, not a tutorial dump.',
    name: 'Maya Chen',
    role: 'Founding Engineer',
    rating: 5,
    initials: 'MC',
    tone: '#0f766e',
  },
  {
    quote: 'We shipped our MVP auth and landing in a weekend. The structure scaled with the team.',
    name: 'Jordan Hale',
    role: 'CTO, Northline',
    rating: 5,
    initials: 'JH',
    tone: '#0369a1',
  },
  {
    quote: 'Clean separation of concerns on both sides. Exactly what we needed for an enterprise rewrite.',
    name: 'Priya Nair',
    role: 'Platform Lead',
    rating: 5,
    initials: 'PN',
    tone: '#7c3aed',
  },
];

export const faqs = [
  {
    q: 'Is this a CRUD demo?',
    a: 'No. It is a modular foundation — auth infrastructure, security middleware, API versioning, design system, and a polished marketing surface you can rebrand.',
  },
  {
    q: 'Can I use it for SaaS or e-commerce?',
    a: 'Yes. The architecture is domain-agnostic. Add models, services, and feature slices for your product without fighting the scaffolding.',
  },
  {
    q: 'How is authentication handled?',
    a: 'Access + refresh JWTs, optional httpOnly cookies, bcrypt hashing, role/permission middleware, token refresh, and logout with refresh token rotation.',
  },
  {
    q: 'What about email and files?',
    a: 'Nodemailer with HTML templates (welcome, verify, reset, OTP) and Multer with type/size validation are configured and ready to extend.',
  },
];
