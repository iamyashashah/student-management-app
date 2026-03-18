import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-inner">
        <a class="brand" routerLink="/dashboard">
          <span class="brand-icon">⬡</span>
          <span class="brand-text">Academia</span>
        </a>
        <div class="nav-links">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
            <span class="nav-icon">◈</span> Dashboard
          </a>
          <a routerLink="/students" routerLinkActive="active" class="nav-link">
            <span class="nav-icon">◉</span> Students
          </a>
          <a routerLink="/courses" routerLinkActive="active" class="nav-link">
            <span class="nav-icon">◎</span> Courses
          </a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      height: 64px;
      background: rgba(15, 17, 23, 0.92);
      border-bottom: 1px solid var(--border-subtle);
      backdrop-filter: blur(12px);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text-primary);
      transition: opacity var(--transition-fast);

      &:hover { opacity: 0.8; }
    }

    .brand-icon {
      font-size: 1.5rem;
      color: var(--accent-amber);
      line-height: 1;
    }

    .brand-text {
      font-family: var(--font-display);
      font-size: 1.25rem;
      font-weight: 500;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }

    .nav-links {
      display: flex;
      gap: 4px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 7px 14px;
      border-radius: var(--radius-sm);
      text-decoration: none;
      color: var(--text-secondary);
      font-size: 0.9rem;
      font-weight: 500;
      transition: all var(--transition-fast);

      .nav-icon {
        font-size: 0.7rem;
        color: var(--text-muted);
        transition: color var(--transition-fast);
      }

      &:hover {
        color: var(--text-primary);
        background: var(--bg-elevated);
        .nav-icon { color: var(--accent-amber); }
      }

      &.active {
        color: var(--accent-amber);
        background: var(--accent-amber-glow);
        .nav-icon { color: var(--accent-amber); }
      }
    }

    @media (max-width: 480px) {
      .brand-text { display: none; }
      .nav-link span.nav-icon { display: none; }
    }
  `]
})
export class NavbarComponent {}
