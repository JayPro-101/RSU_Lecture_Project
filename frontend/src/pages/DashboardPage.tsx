import { Link, useNavigate } from 'react-router';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../services/auth-context';
import {
  Search,
  ShieldCheck,
  CalendarDays,
  CheckCircle2,
  MapPin,
  ClipboardList,
  ChevronRight,
  Bell,
} from 'lucide-react';
import '../styles/DashboardPage.css';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/lectures?query=${encodeURIComponent(query)}` : '/lectures');
  }

  const stats = [
    { label: 'Scheduled', icon: CalendarDays },
    { label: 'Confirmed changes', icon: CheckCircle2 },
    { label: 'Moved', icon: MapPin },
  ];

  return (
    <div className="scope-home">
      <section className="scope-home__welcome">
        <div>
          <p className="scope-eyebrow">RSU LECTURE HUB</p>
          <h1>Welcome back{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}</h1>
          <p className="scope-home__subtitle">Your lecture information and verified campus updates.</p>
        </div>
        <span className="scope-term-pill"><span /> Academic term information pending</span>
      </section>

      <form className="scope-search" onSubmit={handleSearch}>
        <Search size={18} />
        <input aria-label="Search courses or halls" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search courses or halls" />
        <button type="submit" aria-label="Search lectures"><ChevronRight size={17} /></button>
      </form>

      <section className="scope-verified-alert" aria-label="Verified timetable changes">
        <div className="scope-verified-alert__icon"><ShieldCheck size={21} /></div>
        <div>
          <div className="scope-verified-alert__meta">
            <strong>VERIFIED CHANGE</strong>
            <span>Live feed unavailable</span>
          </div>
          <h2>Official timetable updates will appear here</h2>
          <p>Only changes verified by authorised faculty representatives will be shown.</p>
          <Link className="scope-verified-alert__link" to="/updates">View verified updates <ChevronRight size={14} /></Link>
        </div>
      </section>

      <section className="scope-home__stats" aria-label="Lecture summary">
        {stats.map(({ label, icon: Icon }) => (
          <div className="scope-stat" key={label}>
            <span className="scope-stat__icon"><Icon size={17} /></span>
            <strong>—</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className="scope-home__section">
        <div className="scope-section-heading">
          <div><h2>Today's lectures</h2><p>Upcoming classes and verified changes</p></div>
          <Link to="/lectures">Full schedule <ChevronRight size={15} /></Link>
        </div>
        <div className="scope-empty-card">
          <span className="scope-empty-card__icon"><CalendarDays size={22} /></span>
          <h3>Lecture schedule not connected</h3>
          <p>Your approved timetable, time slots, venues and lecturer details will appear here when the lecture API is available.</p>
          <Link to="/lectures">Open lecture schedule <ChevronRight size={15} /></Link>
        </div>
      </section>

      <section className="scope-home__section">
        <div className="scope-section-heading">
          <div><h2>My reports</h2><p>Track the reports you have submitted</p></div>
          <Link to="/my-reports">History <ChevronRight size={15} /></Link>
        </div>
        <div className="scope-report-prompt">
          <div className="scope-report-prompt__icon"><ClipboardList size={20} /></div>
          <div><strong>Spotted a lecture change?</strong><p>Send a report for authorised academic verification.</p></div>
          <Link to="/reports" aria-label="Create a report"><ChevronRight size={19} /></Link>
        </div>
        <div className="scope-report-status">
          <ClipboardList size={18} />
          <div><strong>Report history is not connected</strong><span>Submitted reports and review progress will appear here.</span></div>
          <Link to="/my-reports">View</Link>
        </div>
      </section>

      <section className="scope-home__notice">
        <Bell size={18} />
        <div><strong>RSU Lecture Hub</strong><p>Notifications and urgent campus announcements will appear here when the notification service is connected.</p></div>
      </section>
    </div>
  );
};

export default DashboardPage;
