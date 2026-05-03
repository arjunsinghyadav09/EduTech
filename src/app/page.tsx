import Link from 'next/link';
import {
  BookOpen,
  Brain,
  TrendingUp,
  Users,
  Star,
  ArrowRight,
  Zap,
  Shield,
  BarChart3,
  CheckCircle2,
  GraduationCap,
  Code2,
  Palette,
  LineChart,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-slate-900">EduFlow</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <Link href="/courses" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                Explore Courses
              </Link>
              <Link href="#features" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                Features
              </Link>
              <Link href="#testimonials" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                Testimonials
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/auth/login"
                className="text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm"
              >
                Get Started <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden hero-bg">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-100/60 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-medium mb-6">
              <Zap className="w-3 h-3" />
              AI-Powered Learning Platform
            </div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight mb-6">
              Learn Skills That{' '}
              <span className="gradient-text">Actually Matter</span>
            </h1>
            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              EduFlow connects ambitious learners with expert educators. AI-generated course structures,
              real-time progress tracking, and a community built for growth.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/register?role=student"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 transition-all shadow-lg shadow-brand-200 hover:shadow-brand-300"
              >
                Start Learning Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/auth/register?role=educator"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-slate-800 font-semibold hover:bg-slate-50 transition-all border border-slate-200 shadow-sm"
              >
                Become an Educator
              </Link>
            </div>
            <div className="flex items-center justify-center gap-8 mt-12 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                No credit card required
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Free to start
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Cancel anytime
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto">
            {[
              { value: '10,000+', label: 'Students' },
              { value: '500+', label: 'Courses' },
              { value: '200+', label: 'Educators' },
              { value: '4.9★', label: 'Avg Rating' },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-4 rounded-2xl bg-white/80 border border-brand-100 shadow-sm">
                <div className="font-display text-2xl font-bold text-slate-900">{stat.value}</div>
                <div className="text-sm text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-slate-900 mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              A complete platform for learning and teaching — built with modern technology
              and powered by AI.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Brain,
                title: 'AI Course Generation',
                description:
                  'Educators can generate complete course outlines with AI — just describe your topic and get a full curriculum in seconds.',
                color: 'bg-purple-50 text-purple-600',
              },
              {
                icon: BarChart3,
                title: 'Progress Analytics',
                description:
                  'Track learning progress with detailed analytics. Students know exactly where they stand, educators see engagement metrics.',
                color: 'bg-brand-50 text-brand-600',
              },
              {
                icon: Shield,
                title: 'Secure & Role-Based',
                description:
                  'JWT authentication with granular role-based access. Educators manage courses; students track learning; admins oversee all.',
                color: 'bg-emerald-50 text-emerald-600',
              },
              {
                icon: BookOpen,
                title: 'Structured Modules',
                description:
                  'Courses are broken into digestible modules with content, video links, and time estimates — never get overwhelmed.',
                color: 'bg-amber-50 text-amber-600',
              },
              {
                icon: TrendingUp,
                title: 'Assignment & Grading',
                description:
                  'Educators create assignments with deadlines. Students submit work and receive scored feedback directly in-platform.',
                color: 'bg-rose-50 text-rose-600',
              },
              {
                icon: Users,
                title: 'Community Learning',
                description:
                  'Enrollment system, real-time progress updates, and completion certificates — learn together, grow together.',
                color: 'bg-indigo-50 text-indigo-600',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-slate-100 hover:border-brand-200 hover:shadow-md transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-semibold text-lg text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Course Categories Preview */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-display text-4xl font-bold text-slate-900 mb-3">
                Browse By Category
              </h2>
              <p className="text-slate-600">Find the perfect course for your learning journey</p>
            </div>
            <Link
              href="/courses"
              className="hidden sm:flex items-center gap-2 text-brand-600 font-medium hover:text-brand-700 text-sm"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { icon: Code2, name: 'Web Development', count: '120+ courses', color: 'bg-brand-500' },
              { icon: Brain, name: 'Machine Learning', count: '85+ courses', color: 'bg-purple-500' },
              { icon: Palette, name: 'Design', count: '60+ courses', color: 'bg-pink-500' },
              { icon: LineChart, name: 'Data Science', count: '95+ courses', color: 'bg-emerald-500' },
              { icon: Users, name: 'Business', count: '45+ courses', color: 'bg-amber-500' },
              { icon: Zap, name: 'DevOps', count: '40+ courses', color: 'bg-orange-500' },
              { icon: BookOpen, name: 'Mobile Dev', count: '55+ courses', color: 'bg-indigo-500' },
              { icon: Star, name: 'Marketing', count: '30+ courses', color: 'bg-rose-500' },
            ].map((cat) => (
              <Link
                key={cat.name}
                href={`/courses?category=${encodeURIComponent(cat.name)}`}
                className="group p-5 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all duration-300 flex flex-col items-start gap-3"
              >
                <div className={`w-10 h-10 rounded-xl ${cat.color} flex items-center justify-center`}>
                  <cat.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-medium text-slate-800 text-sm group-hover:text-brand-700 transition-colors">
                    {cat.name}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{cat.count}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-slate-900 mb-4">
              Loved by Learners
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                text: 'EduFlow completely changed how I approach online learning. The progress tracking keeps me accountable and the course quality is exceptional.',
                name: 'Priya Sharma',
                role: 'Software Engineer',
                rating: 5,
              },
              {
                text: 'As an educator, the AI course outline feature saved me hours of planning. I focused on content quality while AI handled the structure.',
                name: 'Rahul Verma',
                role: 'ML Engineer & Educator',
                rating: 5,
              },
              {
                text: 'The assignment and grading system is seamless. My students submit work, I review and score it — all in one place.',
                name: 'Neha Gupta',
                role: 'Data Science Instructor',
                rating: 5,
              },
            ].map((t) => (
              <div key={t.name} className="p-6 rounded-2xl border border-slate-100 bg-slate-50">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed mb-5">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm">
                    {t.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-brand-600 to-brand-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-brand-100 text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of learners and educators building the future on EduFlow.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-brand-700 font-semibold hover:bg-brand-50 transition-all shadow-lg"
            >
              Create Free Account <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border-2 border-brand-300 text-white font-semibold hover:bg-brand-700 transition-all"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                  <GraduationCap className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-display font-bold text-lg text-slate-900">EduFlow</span>
              </div>
              <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
                An AI-powered online learning platform connecting educators and students for transformative learning experiences.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 text-sm mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><Link href="/courses" className="hover:text-slate-800 transition-colors">Browse Courses</Link></li>
                <li><Link href="/auth/register?role=educator" className="hover:text-slate-800 transition-colors">Teach on EduFlow</Link></li>
                <li><Link href="/dashboard" className="hover:text-slate-800 transition-colors">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 text-sm mb-4">Developer</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li>
                  <span className="text-slate-700 font-medium">Arjun Singh Yadav</span>
                </li>
                <li>
                  <a
                    href="https://github.com/arjunsinghyadav09"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-slate-800 transition-colors"
                  >
                    GitHub ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com/in/arjunsinghyadav09"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-slate-800 transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© 2025 EduFlow. Built for House of Edtech Assignment.</p>
            <p>
              Made by{' '}
              <a href="https://github.com/arjunsinghyadav09" className="text-brand-600 font-medium hover:underline">
                Arjun Singh Yadav
              </a>
              {' '}·{' '}
              <a href="https://linkedin.com/in/arjunsinghyadav09" className="text-brand-600 font-medium hover:underline">
                LinkedIn
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
