import { HomePage } from "./screens/home";
import { AppProviders } from "./contexts";
import { ProtectedRoute } from "./components/Auth/protected-route";

export function App() {
  return (
    <AppProviders>
      <ProtectedRoute>
        <HomePage />
      </ProtectedRoute>
    </AppProviders>
  );
}
