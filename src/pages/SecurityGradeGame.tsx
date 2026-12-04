import { Navigate, useParams } from 'react-router-dom';

/** Legacy grade URL — canonical pages live at /games/:slug. */
export default function SecurityGradeGame() {
  const { game } = useParams<{ game: string }>();
  if (!game) return <Navigate to="/games" replace />;
  return <Navigate to={`/games/${game}`} replace />;
}
