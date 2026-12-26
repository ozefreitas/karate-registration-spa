import {
  createContext,
  useContext,
  useMemo,
  ReactNode,
} from "react";
import { authHooks } from "../hooks";
import { UserDetail } from "../openapi";

interface AuthContextType {
  user: UserDetail | undefined;
  userRole: string;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: undefined,
  userRole: "",
  isAuthenticated: false,
  isAuthLoading: true,
});

export const GlobalAuthProvider = ({ children }: { children: ReactNode }) => {
  const {
    data: meData,
    isLoading: isAuthLoading,
  } = authHooks.useFetchMeData();
  const user: UserDetail | undefined = meData?.username ? meData : undefined;
  const userRole = user?.role ?? "";
  const isAuthenticated = Boolean(user);

  const contextValue = useMemo(
    () => ({ isAuthenticated, user, userRole, isAuthLoading }),
    [isAuthenticated, user, userRole, isAuthLoading],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
