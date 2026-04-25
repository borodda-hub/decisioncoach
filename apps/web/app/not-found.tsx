import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      style={{
        background: '#F8FAFC',
        minHeight: '100vh',
        paddingTop: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <h1
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: '#FF6B4A',
            lineHeight: 1,
            marginBottom: 16,
          }}
        >
          404
        </h1>
        <p
          style={{
            fontSize: 18,
            color: '#0F172A',
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          We couldn't find that.
        </p>
        <p style={{ fontSize: 14, color: '#64748B', marginBottom: 24 }}>
          The session, cohort, or page you're looking for doesn't exist or
          may have been archived.
        </p>
        <Link
          href="/"
          style={{
            padding: '12px 24px',
            borderRadius: 10,
            background: '#FF6B4A',
            color: 'white',
            textDecoration: 'none',
            fontSize: 14,
            fontWeight: 600,
            display: 'inline-block',
          }}
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
