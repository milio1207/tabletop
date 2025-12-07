import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="navbar-title">
            <div className="navbar-logo">OP</div>
            <div>
              <div className="navbar-title-text-main">Segredos na Mesa</div>
              <div className="navbar-title-text-sub">
                Tabletop para terror investigativo
              </div>
            </div>
          </div>

          <div className="navbar-links">
            <NavLink
              to="/"
              className={({ isActive }) =>
                "navbar-link " + (isActive ? "navbar-link-active" : "")
              }
            >
              Início
            </NavLink>
            <NavLink
              to="/criar-mesa"
              className={({ isActive }) =>
                "navbar-link " + (isActive ? "navbar-link-active" : "")
              }
            >
              Criar mesa
            </NavLink>
            <NavLink
              to="/entrar-mesa"
              className={({ isActive }) =>
                "navbar-link " + (isActive ? "navbar-link-active" : "")
              }
            >
              Entrar
            </NavLink>

            <div className="navbar-pill">alpha • solo dev</div>
          </div>
        </div>
      </header>

      <main className="app-content">
        <div className="page-container">{children}</div>
      </main>
    </div>
  );
}
