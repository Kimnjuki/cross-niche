import { Navigate } from 'react-router-dom';

/**
 * Legacy /threat/:slug placeholder pages soft-404'd as the homepage shell.
 * Canonical threat coverage lives at /threats.
 */
export default function ThreatDetail() {
  return <Navigate to="/threats" replace />;
}
