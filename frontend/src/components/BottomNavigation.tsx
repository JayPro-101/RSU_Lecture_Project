import { NavLink } from 'react-router';
import {
  House,
  CalendarDays,
  PlusCircle,
  ClipboardList,
  UserRound,
  ShieldCheck,
  FileCheck2,
  Users,
} from 'lucide-react';
import { useAuth } from '../services/auth-context';

export default function BottomNavigation() {
  const { user } = useAuth();
  const isReviewer = ['STUDENT_MODERATOR', 'ACADEMIC_REPRESENTATIVE', 'PLATFORM_ADMIN'].includes(user?.role || '');

  const studentItems = [
    { label: 'Home', path: '/dashboard', icon: House },
    { label: 'Lectures', path: '/lectures', icon: CalendarDays },
    { label: 'Report', path: '/reports', icon: PlusCircle },
    { label: 'My reports', path: '/my-reports', icon: ClipboardList },
    { label: 'Profile', path: '/profile', icon: UserRound },
  ];

  const reviewerItems = [
    { label: 'Dashboard', path: '/reviewer', icon: House },
    { label: 'Queue', path: '/reviewer/queue', icon: ClipboardList },
    { label: 'Published', path: '/reviewer/published', icon: FileCheck2 },
    ...(user?.role === 'PLATFORM_ADMIN'
      ? [{ label: 'Access', path: '/admin/reviewers', icon: Users }]
      : [{ label: 'Profile', path: '/profile', icon: UserRound }]),
  ];

  const items = isReviewer ? reviewerItems : studentItems;

  return (
    <nav className="bottom-navigation" aria-label="Primary navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const isPrimary = item.path === '/reports';
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) => `bottom-navigation__item ${isActive ? 'is-active' : ''} ${isPrimary ? 'is-primary' : ''}`}
            aria-label={item.label}
          >
            <span className="bottom-navigation__icon"><Icon size={19} strokeWidth={2} /></span>
            <span className="bottom-navigation__label">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
