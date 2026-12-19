import { createContext, useContext, useState, useEffect } from "react";
import { subdomainAPI } from "@/lib/api";

const DashboardContext = createContext();

export function DashboardProvider({ children }) {
  const [subdomains, setSubdomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSubdomains = async () => {

    try {
      setLoading(true);
      setError(null);
      const data = await subdomainAPI.list();
      setSubdomains(data);
    } catch (err) {
      console.error("Failed to fetch subdomains:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubdomains();
  }, []);

  const refresh = () => {
    fetchSubdomains();
  };

  return (
    <DashboardContext.Provider
      value={{
        subdomains,
        setSubdomains,
        loading,
        error,
        refresh,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useDashboard = () => useContext(DashboardContext);
