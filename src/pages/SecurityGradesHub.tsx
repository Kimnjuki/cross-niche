import { Navigate } from 'react-router-dom';

/** Legacy hub — canonical grades live at /games. */
export default function SecurityGradesHub() {
  return <Navigate to="/games" replace />;
}
