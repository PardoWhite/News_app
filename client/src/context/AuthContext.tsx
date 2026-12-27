import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchMe,
  loginRequest,
  registerRequest,
  updateSubscribedTopics,
} from '../api/newsApi';
import type { User } from '../types/news';

const TOKEN_STORAGE_KEY = 'news_pulse_token';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  topicIds: number[];
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  saveTopics: (categoryIds: number[]) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<User | null>(null);
  const [topicIds, setTopicIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(token));

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!token) {
        setUser(null);
        setTopicIds([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const data = await fetchMe(token);
        if (!active) return;
        setUser(data.user);
        setTopicIds(data.topicIds);
      } catch {
        if (!active) return;
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
        setTopicIds([]);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest({ email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await registerRequest({ name, email, password });
      localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setToken(result.token);
      setUser(result.user);
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setTopicIds([]);
  }, []);

  const saveTopics = useCallback(
    async (categoryIds: number[]) => {
      if (!token) return;
      const updated = await updateSubscribedTopics(token, categoryIds);
      setTopicIds(updated.topicIds);
    },
    [token]
  );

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

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth повинен використовуватися всередині AuthProvider');
  }
  return ctx;
}
