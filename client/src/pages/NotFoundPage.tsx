import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '36px 24px',
        textAlign: 'center',
        maxWidth: '540px',
        margin: '32px auto',
      }}
    >
      <h1>Сторінку не знайдено (404)</h1>
      <p style={{ color: 'var(--color-muted)' }}>
        Перевірте правильність адреси або поверніться на головну стрічку новин.
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-block',
          marginTop: '10px',
          backgroundColor: 'var(--color-primary)',
          color: '#ffffff',
          padding: '10px 18px',
          borderRadius: '10px',
          fontWeight: 700,
        }}
      >
        На головну
      </Link>
    </section>
  );
}
