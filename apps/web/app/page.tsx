import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Clock,
  FileText,
  MessageCircle,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ background: '#0B1A2E', minHeight: '100vh', color: 'white' }}>
      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '120px 24px 80px',
          maxWidth: 1200,
          margin: '0 auto',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '20%',
            right: '-10%',
            width: 500,
            height: 500,
            background:
              'radial-gradient(circle,rgba(255,107,74,0.12) 0%,transparent 70%)',
            borderRadius: '50%',
            filter: 'blur(60px)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 16px',
              background: 'rgba(255,107,74,0.1)',
              borderRadius: 100,
              marginBottom: 24,
              border: '1px solid rgba(255,107,74,0.2)',
            }}
          >
            <Zap size={14} color="#FF6B4A" />
            <span style={{ fontSize: 13, color: '#FF8A6E', fontWeight: 500 }}>
              AI-Powered Decision Training
            </span>
          </div>
          <h1
            style={{
              fontSize: 'clamp(36px,5vw,64px)',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              marginBottom: 24,
              maxWidth: 700,
            }}
          >
            Train better decision makers.{' '}
            <span
              style={{
                background: 'linear-gradient(135deg,#FF6B4A,#F59E0B)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              At scale.
            </span>
          </h1>
          <p
            style={{
              fontSize: 'clamp(16px,2vw,20px)',
              color: 'rgba(255,255,255,0.6)',
              lineHeight: 1.6,
              maxWidth: 560,
              marginBottom: 40,
            }}
          >
            DecisionCoach.io uses AI personas and the proven Decision Quality
            framework to let people practice coaching others through high-stakes
            decisions — the most effective way to build decision-making skills.
          </p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <Link
              href="/practice"
              style={{
                padding: '16px 32px',
                borderRadius: 12,
                textDecoration: 'none',
                background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                color: 'white',
                fontSize: 16,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 4px 24px rgba(255,107,74,0.3)',
              }}
            >
              Start Practicing <ArrowRight size={18} />
            </Link>
            <Link
              href="/coach"
              style={{
                padding: '16px 32px',
                borderRadius: 12,
                textDecoration: 'none',
                background: 'rgba(255,255,255,0.05)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.15)',
                fontSize: 16,
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Sparkles size={18} /> Try Expert Coach
            </Link>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))',
            gap: 24,
            marginTop: 80,
            position: 'relative',
            zIndex: 1,
          }}
        >
          {[
            { n: '6', l: 'DQ Dimensions', i: <BarChart3 size={20} /> },
            { n: '4', l: 'AI Personas', i: <Users size={20} /> },
            { n: '< 15min', l: 'Per Session', i: <Clock size={20} /> },
            { n: '∞', l: 'Scenarios', i: <Brain size={20} /> },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                padding: 20,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <div style={{ color: '#FF6B4A', marginBottom: 8 }}>{s.i}</div>
              <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
                {s.n}
              </div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto' }}
      >
        <h2
          style={{
            fontSize: 'clamp(28px,3vw,40px)',
            fontWeight: 700,
            textAlign: 'center',
            marginBottom: 16,
          }}
        >
          Why coaching beats lectures
        </h2>
        <p
          style={{
            textAlign: 'center',
            color: 'rgba(255,255,255,0.5)',
            fontSize: 17,
            maxWidth: 600,
            margin: '0 auto 60px',
          }}
        >
          Research shows you learn decision-making best by coaching others.
          DecisionCoach.io makes that possible at institutional scale.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
            gap: 24,
          }}
        >
          {[
            {
              i: <MessageCircle size={24} />,
              t: 'Practice with AI Personas',
              d: 'Coach realistic AI characters through authentic decisions. Each responds dynamically to your coaching quality.',
              c: '#8B5CF6',
            },
            {
              i: <BarChart3 size={24} />,
              t: 'Real-Time DQ Scoring',
              d: 'Every message scored across six dimensions. Watch your skills improve with detailed feedback.',
              c: '#0EA5E9',
            },
            {
              i: <FileText size={24} />,
              t: 'Post-Session Debrief',
              d: 'Turn-by-turn analysis with specific feedback, alternative phrasings, and actionable improvement tips.',
              c: '#F97316',
            },
            {
              i: <Sparkles size={24} />,
              t: 'Expert AI Coach',
              d: 'Let our AI coach guide YOU through a real decision, modeling the DQ framework in action.',
              c: '#F59E0B',
            },
            {
              i: <Users size={24} />,
              t: 'Cohort Analytics',
              d: 'Track class-wide progress. Identify strengths, weaknesses, and improvement trends across your program.',
              c: '#EC4899',
            },
            {
              i: <TrendingUp size={24} />,
              t: 'Measurable Outcomes',
              d: 'Quantified improvement tracking. Students see growth; administrators see impact.',
              c: '#10B981',
            },
          ].map((v, i) => (
            <div
              key={i}
              style={{
                padding: 32,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: v.c + '15',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: v.c,
                  marginBottom: 16,
                }}
              >
                {v.i}
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
                {v.t}
              </h3>
              <p
                style={{
                  fontSize: 14,
                  color: 'rgba(255,255,255,0.5)',
                  lineHeight: 1.6,
                }}
              >
                {v.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        style={{
          padding: '80px 24px',
          textAlign: 'center',
          background: 'linear-gradient(180deg,transparent,rgba(255,107,74,0.05))',
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(28px,3vw,40px)',
            fontWeight: 700,
            marginBottom: 16,
          }}
        >
          Ready to build better decision makers?
        </h2>
        <p
          style={{
            color: 'rgba(255,255,255,0.5)',
            fontSize: 17,
            maxWidth: 500,
            margin: '0 auto 32px',
          }}
        >
          Start a free coaching session in under 30 seconds.
        </p>
        <Link
          href="/practice"
          style={{
            padding: '16px 40px',
            borderRadius: 12,
            textDecoration: 'none',
            background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
            color: 'white',
            fontSize: 17,
            fontWeight: 600,
            display: 'inline-block',
            boxShadow: '0 4px 24px rgba(255,107,74,0.3)',
          }}
        >
          Launch Demo
        </Link>
        <p
          style={{
            color: 'rgba(255,255,255,0.3)',
            fontSize: 13,
            marginTop: 16,
          }}
        >
          Built on Decision Quality science at Illinois Institute of Technology
        </p>
      </section>
    </div>
  );
}
