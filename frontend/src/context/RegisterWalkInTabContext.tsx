import { createContext, useCallback, useRef, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

type Handler = () => void;

interface RegisterWalkInTabContextValue {
  openRegisterWalkInAsTab: () => void;
  registerHandler: (path: string, handler: Handler) => void;
  unregisterHandler: (path: string) => void;
}

const RegisterWalkInTabContext = createContext<RegisterWalkInTabContextValue | null>(null);

export function RegisterWalkInTabProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const handlersRef = useRef<Record<string, Handler>>({});

  const registerHandler = useCallback((path: string, handler: Handler) => {
    handlersRef.current[path] = handler;
  }, []);

  const unregisterHandler = useCallback((path: string) => {
    delete handlersRef.current[path];
  }, []);

  const openRegisterWalkInAsTab = useCallback(() => {
    const path = location.pathname;
    const handler = handlersRef.current[path];
    if (handler) {
      handler();
    } else {
      navigate('/walk-in');
    }
  }, [location.pathname, navigate]);

  const value: RegisterWalkInTabContextValue = {
    openRegisterWalkInAsTab,
    registerHandler,
    unregisterHandler,
  };

  return (
    <RegisterWalkInTabContext.Provider value={value}>
      {children}
    </RegisterWalkInTabContext.Provider>
  );
}

export function useRegisterWalkInTab() {
  return useContext(RegisterWalkInTabContext);
}
