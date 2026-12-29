import { createContext, useEffect, useState, type ReactNode } from 'react';
import {
  fetchMe,
  loginRequest,
  registerRequest,
  updateSubscribedTopics,
} from '../api/newsApi';
import type { User } from '../types/news';

const TOKEN_KEY = 'news_token';

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  topicIds: number[];
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  saveTopics: (categoryIds: number[]) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY)
  );
  const [user, setUser] = useState<User | null>(null);
  const [topicIds, setTopicIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(token));

  useEffect(() => {
    if (!token) {
      setUser(null);
      setTopicIds([]);
      setIsLoading(false);
      return;
    }

    async function loadUser() {
      setIsLoading(true);
      try {
        const data = await fetchMe(token as string);
        setUser(data.user);
        setTopicIds(data.topicIds);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        setTopicIds([]);
      } finally {
        setIsLoading(false);
      }
    }

    loadUser();
  }, [token]);

  async function login(email: string, password: string) {
    const res = await loginRequest({ email, password });
    localStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
  }

  async function register(name: string, email: string, password: string) {
    const res = await registerRequest({ name, email, password });
    localStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setTopicIds([]);
  }

  async function saveTopics(categoryIds: number[]) {
    if (!token) return;
    const res = await updateSubscribedTopics(token, categoryIds);
    setTopicIds(res.topicIds);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        topicIds,
        isLoading,
        login,
        register,
        logout,
        saveTopics,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
