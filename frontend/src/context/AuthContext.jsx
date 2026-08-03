import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const loginAgent = async ({ username, password }) => {
    // ------------------------------------------------------------------
    // REPLACE THIS BLOCK WITH YOUR REAL BACKEND API CALL LATER:
    // const res = await axios.post('/api/agent/login', { username, password });
    // const userData = res.data;
    // ------------------------------------------------------------------

    // Mock validation: Checks if credentials belong to an agent
    if (!username || !password) {
      throw new Error('Username and password are required');
    }

    const userData = {
      username: username,
      role: 'agent', // Explicitly assign agent role
      name: 'Agent Account',
    };

    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginAgent, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);