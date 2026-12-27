import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './AuthPage.module.css';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const isRegister = mode === 'register';

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isRegister && name.trim().length < 2) {
      setError('Введіть ім’я (щонайменше 2 символи)');
      return;
    }
    if (!email.includes('@')) {
      setError('Введіть коректний email');
      return;
    }
    if (password.length < 6) {
      setError('Пароль має містити щонайменше 6 символів');
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      navigate('/feed');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Помилка авторизації');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAccount() {
    setEmail('student@college.ua');
    setPassword('student1234');
    setError(null);
  }

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>
        {isRegister ? 'Створення акаунта' : 'Вхід у профіль'}
      </h1>
      <p className={styles.subtitle}>
        {isRegister
          ? 'Зареєструйтеся, щоб налаштувати власну стрічку новин і зберігати закладки.'
          : 'Увійдіть, щоб відкрити вашу персональну стрічку та збережені статті.'}
      </p>

      {error && (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        {isRegister && (
          <div className={styles.field}>
            <label htmlFor="auth-name" className={styles.label}>
              Ім’я
            </label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Наприклад, Олег"
              className={styles.input}
              required
            />
          </div>
        )}

        <div className={styles.field}>
          <label htmlFor="auth-email" className={styles.label}>
            Електронна пошта
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@college.ua"
            className={styles.input}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="auth-password" className={styles.label}>
            Пароль
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Мінімум 6 символів"
            className={styles.input}
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={styles.submitBtn}
        >
          {submitting
            ? 'Зачекайте...'
            : isRegister
              ? 'Зареєструватися'
              : 'Увійти'}
        </button>
      </form>

      {!isRegister && (
        <div className={styles.demoBox}>
          <span>Тестовий студентський акаунт: student@college.ua / student1234</span>
          <button
            type="button"
            onClick={fillDemoAccount}
            className={styles.demoBtn}
          >
            Підставити дані
          </button>
        </div>
      )}

      <p className={styles.switchText}>
        {isRegister ? (
          <>
            Вже маєте акаунт?{' '}
            <Link to="/login" className={styles.switchLink}>
              Увійти
            </Link>
          </>
        ) : (
          <>
            Ще не зареєстровані?{' '}
            <Link to="/register" className={styles.switchLink}>
              Створити акаунт
            </Link>
          </>
        )}
      </p>
    </section>
  );
}
