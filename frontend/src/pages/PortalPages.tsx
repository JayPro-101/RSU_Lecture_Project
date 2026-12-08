import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import {
  CalendarDays, MapPin, FileText, Bell, Settings, Search,
  Plus, Clock3, ShieldCheck, ClipboardCheck, Users, Filter, MessageSquare,
  AlertCircle, CheckCircle2, WifiOff,
  ChevronRight, UploadCloud, BookOpen, Building2, LockKeyhole, CircleHelp
} from 'lucide-react';
import { useAuth } from '../services/auth-context';
import { usersService } from '../services/users.service';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';

function PageNotice({ children }: { children: ReactNode }) {
  return <div className="portal-notice"><AlertCircle size={17} /><span>{children}</span></div>;
}

function EmptyPanel({ icon: Icon, title, description, action }: {
  icon: typeof CalendarDays; title: string; description: string; action?: ReactNode;
}) {
  return <div className="portal-empty"><div className="portal-empty__icon"><Icon size={25} /></div><h3>{title}</h3><p>{description}</p>{action}</div>;
}

function Metric({ label, value, icon: Icon, detail }: {
  label: string; value: string; icon: typeof CalendarDays; detail: string;
}) {
  return <Card className="portal-metric"><div className="portal-metric__top"><span>{label}</span><Icon size={19} /></div><strong>{value}</strong><small>{detail}</small></Card>;
}

function SearchBar({ value, onChange, placeholder }: {
  value: string; onChange: (value: string) => void; placeholder: string;
}) {
  return <label className="portal-search"><Search size={18} /><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></label>;
}


export function WelcomePage() {
  return <div className="portal-page scope-welcome-page">
    <section className="scope-welcome-hero">
      <div className="scope-welcome-brand"><span><BookOpen size={22} /></span><div><strong>RSU Lecture Hub</strong><small>Rivers State University</small></div></div>
      <p className="scope-welcome-eyebrow">LECTURE INFORMATION PORTAL</p>
      <h1>Stay informed.<br /><span>Stay on schedule.</span></h1>
      <p className="scope-welcome-intro">A central place to view lecture information, find campus venues and follow academic updates verified by authorised university representatives.</p>
      <div className="scope-welcome-actions"><Link className="portal-button" to="/register">Create student account <ChevronRight size={16} /></Link><Link className="portal-button portal-button--secondary" to="/login">Sign in</Link></div>
      <div className="scope-welcome-footnote"><ShieldCheck size={16} /><span>Official changes should only be treated as confirmed after authorised verification and publication.</span></div>
    </section>
    <div className="scope-welcome-feature-grid">
      <Card><CalendarDays size={21} /><h2>Lecture schedule</h2><p>Find timetable information and track approved lecture changes when the university data service is connected.</p></Card>
      <Card><Search size={21} /><h2>Find a class</h2><p>Search academic courses, lecturers and teaching venues through the planned university directory.</p></Card>
      <Card><ShieldCheck size={21} /><h2>Verified updates</h2><p>Distinguish official, reviewed changes from unverified reports and informal announcements.</p></Card>
    </div>
    <div className="scope-welcome-role-link"><span>Faculty or academic representative?</span><Link to="/access-guide">Understand portal roles and access <ChevronRight size={15} /></Link></div>
    <PageNotice>Some portal services are still being connected. The current frontend does not claim to provide live timetable, venue, report or notification data until the relevant university services are available.</PageNotice>
  </div>;
}

export function AccessGuidePage() {
  const roles = [
    { title: 'Student', detail: 'View lecture information, search academic records, follow verified updates and prepare reports about possible timetable changes.' },
    { title: 'Student moderator', detail: 'May receive limited review responsibilities when explicitly assigned. Access is restricted to the scope granted by the university.' },
    { title: 'Academic representative', detail: 'May review reports within an authorised academic scope. Review permission does not automatically grant publication or administrator access.' },
    { title: 'Platform administrator', detail: 'Manages platform-level access and reviewer assignments. Administrative actions must be authenticated, authorised and audited by the backend.' },
  ];
  return <div className="portal-page scope-access-guide">
    <PageHeader title="Roles and portal access" description="Understand what each account role is intended to do." actions={<Link className="portal-button portal-button--secondary" to="/welcome">Portal overview</Link>} />
    <PageNotice>Your role is assigned by the university platform. Selecting a portal on the sign-in page does not grant additional permissions.</PageNotice>
    <div className="scope-access-role-list">{roles.map((role,index) => <Card key={role.title}><div className="scope-access-role-list__number">{String(index+1).padStart(2,'0')}</div><div><h2>{role.title}</h2><p>{role.detail}</p></div></Card>)}</div>
    <Card className="scope-access-security"><ShieldCheck size={22} /><div><h2>Access is enforced by the server</h2><p>Protected screens are not a substitute for backend permission checks. Every sensitive read and write must verify the signed-in user's role, assignment and ownership on the server.</p></div></Card>
    <div className="scope-access-actions"><Link className="portal-button" to="/login">Continue to sign in <ChevronRight size={16} /></Link><Link className="portal-text-link" to="/help">Read the help centre <ChevronRight size={15} /></Link></div>
  </div>;
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [category, setCategory] = useState('all');
  const suggestions = ['CSC 201', 'MTH 101', 'Computer Engineering', 'Lecture Theatre 4'];
  useEffect(() => {
    setQuery(searchParams.get('query') || '');
  }, [searchParams]);
  function applySuggestion(value: string) {
    setQuery(value);
    setSearchParams(value ? { query: value } : {});
  }
  return <div className="portal-page scope-search-page">
    <PageHeader title="Find your next class" description="Search courses, lecturers and campus teaching venues." />
    <Card className="scope-search-hero">
      <label className="portal-search"><Search size={19} /><input value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') setSearchParams(query.trim() ? { query: query.trim() } : {}); }} placeholder="Course code, title, lecturer or hall..." /></label>
      <div className="scope-search-hints"><span>Suggested searches</span>{suggestions.map(item => <button type="button" key={item} onClick={() => applySuggestion(item)}>{item}</button>)}</div>
      <div className="scope-search-actions"><button type="button" className="portal-button" onClick={() => setSearchParams(query.trim() ? { query: query.trim() } : {})}><Search size={16} /> Search directory</button>{query && <button type="button" className="portal-button portal-button--secondary" onClick={() => { setQuery(''); setSearchParams({}); }}>Clear search</button>}</div>
    </Card>
    <div className="scope-search-tabs">
      {[
        ['all', 'All results'],
        ['courses', 'Courses'],
        ['lecturers', 'Lecturers'],
        ['venues', 'Venues'],
      ].map(([key, label]) => <button type="button" key={key} className={category === key ? 'is-active' : ''} onClick={() => setCategory(key)}>{label}</button>)}
    </div>
    <div className="scope-search-result-heading"><strong>{query.trim() ? 'Matching university records' : 'Search RSU records'}</strong><span>{category === 'all' ? 'All categories' : category} · Directory unavailable</span></div>
    <Card>
      <EmptyPanel icon={Search} title={query.trim() ? 'No live results available' : 'Start with a course, lecturer or venue'} description={query.trim() ? 'Your search is ready, but the academic directory API is not connected. No result count or university record can be confirmed yet.' : 'Search by course code, course title, lecturer surname or venue name. Try one of the suggested searches above.'} action={query.trim() ? <button type="button" className="portal-button portal-button--secondary" onClick={() => { setQuery(''); setSearchParams({}); }}>Clear search</button> : undefined} />
    </Card>
    <div className="scope-search-trust"><ShieldCheck size={17} /><p>Official results will be sourced from the university academic directory and verified timetable service. Suggestions are search examples, not confirmed course or venue records.</p></div>
  </div>;
}

export function LecturesPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [view, setView] = useState<'day' | 'week'>('day');
  const [selectedOffset, setSelectedOffset] = useState(0);
  const [status, setStatus] = useState('all');

  const dates = Array.from({ length: 5 }, (_, index) => {
    const date = new Date();
    const offset = index - 1;
    date.setDate(date.getDate() + offset);
    return {
      offset,
      weekday: offset === 0 ? 'Today' : date.toLocaleDateString('en', { weekday: 'short' }),
      day: date.getDate(),
      month: date.toLocaleDateString('en', { month: 'short' }),
      fullDate: date.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    };
  });
  const selectedDate = new Date();
  selectedDate.setDate(selectedDate.getDate() + selectedOffset);
  const weekStart = new Date(selectedDate);
  weekStart.setDate(selectedDate.getDate() - ((selectedDate.getDay() + 6) % 7));
  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return {
      key: date.toISOString().slice(0, 10),
      weekday: date.toLocaleDateString('en', { weekday: 'short' }),
      day: date.getDate(),
      isSelected: date.toDateString() === selectedDate.toDateString(),
      isToday: date.toDateString() === new Date().toDateString(),
    };
  });

  return <div className="portal-page">
    <PageHeader title="Lecture schedule" description="Your timetable and verified lecture changes." actions={<Link className="portal-button" to="/reports"><Plus size={16} /> Report a change</Link>} />
    <div className="scope-date-strip" aria-label="Choose lecture date">
      {dates.map(date => <button key={date.offset} type="button" className={selectedOffset === date.offset ? 'is-active' : ''} onClick={() => setSelectedOffset(date.offset)}>
        <span>{date.weekday}</span><strong>{date.day}</strong><small>{date.month}</small>
      </button>)}
    </div>
    <Card className="portal-toolbar">
      <SearchBar value={query} onChange={setQuery} placeholder="Search course code, lecturer or venue" />
      <div className="portal-view-switch">
        <button type="button" className={view === 'day' ? 'is-active' : ''} onClick={() => setView('day')}>Day</button>
        <button type="button" className={view === 'week' ? 'is-active' : ''} onClick={() => setView('week')}>Week</button>
      </div>
    </Card>
    <div className="portal-tabs scope-lecture-filters">
      {[
        ['all', 'All'],
        ['updated', 'Updated'],
        ['scheduled', 'On schedule'],
        ['cancelled', 'Cancelled'],
      ].map(([key, label]) => <button key={key} type="button" className={status === key ? 'is-active' : ''} onClick={() => setStatus(key)}>{label}</button>)}
    </div>
    <div className="scope-lecture-summary">
      <div><h2>{view === 'day' ? dates.find(date => date.offset === selectedOffset)?.fullDate : 'Week of ' + weekStart.toLocaleDateString('en', { day: 'numeric', month: 'short' })}</h2><p>{status === 'all' ? 'All lecture statuses' : labelForLectureStatus(status)}{query.trim() ? ' · Search: ' + query.trim() : ''}</p></div>
      <span className="portal-coming-soon">Timetable feed pending</span>
    </div>
    {view === 'week' && <Card className="scope-week-grid">
      <div className="scope-week-grid__days">{weekDates.map(date => <div key={date.key} className={date.isSelected ? 'is-selected' : ''}><span>{date.weekday}</span><strong>{date.day}</strong>{date.isToday && <small>Today</small>}</div>)}</div>
      <div className="scope-week-grid__empty"><CalendarDays size={21} /><strong>Weekly schedule awaiting data</strong><span>Lecture cards will appear in their scheduled day and time slots when the timetable API is connected.</span></div>
    </Card>}
    {view === 'day' && <Card><EmptyPanel icon={CalendarDays} title="Your timetable is not connected yet" description={query.trim() ? 'Search will return matching lectures when the university timetable service is connected.' : 'Approved lectures, time slots, venues, lecturer details and verified changes will appear here when the timetable API is available.'} action={<Link className="portal-text-link" to="/venues">Browse campus venues <ChevronRight size={16} /></Link>} /></Card>}
    <PageNotice>Dates, day/week switching and status filters are interactive. Live lecture records and search results require the timetable API; this preview does not invent class times or venues.</PageNotice>
  </div>;
}

function labelForLectureStatus(status: string) {
  switch (status) {
    case 'updated': return 'Updated lectures';
    case 'scheduled': return 'On-schedule lectures';
    case 'cancelled': return 'Cancelled lectures';
    default: return 'All lecture statuses';
  }
}

export function VenuesPage() {
  const [query, setQuery] = useState('');
  const [building, setBuilding] = useState('all');
  return <div className="portal-page">
    <PageHeader title="Campus venues" description="Find lecture halls, laboratories and campus teaching spaces." />
    <PageNotice>The venue directory is awaiting its backend data source. Venue names and availability will not be fabricated.</PageNotice>
    <Card className="portal-toolbar"><SearchBar value={query} onChange={setQuery} placeholder="Search venue name or building" /><select className="portal-select" value={building} onChange={e => setBuilding(e.target.value)}><option value="all">All venue types</option><option value="lecture">Lecture halls</option><option value="lab">Laboratories</option><option value="other">Other spaces</option></select></Card>
    <div className="portal-metrics"><Metric label="Registered venues" value="—" icon={Building2} detail="Directory not connected" /><Metric label="Available now" value="—" icon={CheckCircle2} detail="Live occupancy unavailable" /><Metric label="Reported issues" value="—" icon={AlertCircle} detail="No venue reports loaded" /></div>
    <Card><EmptyPanel icon={MapPin} title="No venue records loaded" description="When the venue service is available, you will be able to search buildings, view hall details and check published availability." /></Card>
  </div>;
}

export function ReportsPage() {
  return <div className="portal-page scope-report-hub">
    <PageHeader title="Report a change" description="Help keep the RSU timetable accurate by reporting a change for verification." />
    <div className="scope-report-hero">
      <div className="scope-report-hero__avatars"><span>RS</span><span>CR</span><span>SU</span></div>
      <div><strong>Backed by faculty course representatives</strong><p>Reports are reviewed before any change is published to students.</p></div>
      <ShieldCheck size={23} />
    </div>
    <Card className="scope-report-search">
      <h2>Which lecture changed?</h2>
      <label className="portal-search"><Search size={18} /><input disabled placeholder="Course search available when timetable data is connected" /></label>
      <p>Start by identifying the course. You can add the details and supporting proof in the next step.</p>
    </Card>
    <Card className="scope-report-steps">
      <h2>How it works</h2>
      <ol>
        <li><span>1</span><div><strong>Pick what changed</strong><p>Choose the lecture and type of change you noticed.</p></div></li>
        <li><span>2</span><div><strong>Add details and proof</strong><p>Describe the change and attach supporting evidence when uploads are enabled.</p></div></li>
        <li><span>3</span><div><strong>Faculty review</strong><p>Course representatives and authorised faculty reviewers verify the report.</p></div></li>
      </ol>
    </Card>
    <div className="scope-report-warning"><ShieldCheck size={18} /><p><strong>Before you report</strong><br />Reports must be verified before appearing in public lecture feeds.</p></div>
    <Card className="scope-report-impact">
      <div><h2>Campus impact</h2><span>Live RSU feed unavailable</span></div>
      <div className="scope-report-impact__metrics"><div><strong>—</strong><span>Verified this week</span></div><div><strong>—</strong><span>Average review time</span></div><div><strong>—</strong><span>Reports submitted</span></div></div>
    </Card>
    <Link className="portal-button scope-report-start" to="/reports/new">Start a report <ChevronRight size={17} /></Link>
    <Link className="scope-report-history-link" to="/my-reports"><ClipboardCheck size={15} /> My reports</Link>
    <PageNotice>Report creation is currently a frontend preview. Submission, evidence storage and review require backend services.</PageNotice>
  </div>;
}

export function ReportCreatePage() {
  const [tab, setTab] = useState<'new' | 'mine'>('new');
  const [step, setStep] = useState(1);
  const [kind, setKind] = useState('VENUE_CHANGE');
  const [course, setCourse] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [originalVenue, setOriginalVenue] = useState('');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [source, setSource] = useState('CLASS_REP_ANNOUNCEMENT');
  const [evidence, setEvidence] = useState<{ name: string; size: number } | null>(null);
  const [honorCode, setHonorCode] = useState(false);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');

  const reportTypes = [
    { value: 'VENUE_CHANGE', label: 'Venue change', detail: 'A different lecture hall or room.' },
    { value: 'TIME_CHANGE', label: 'Time change', detail: 'The class starts or ends at a different time.' },
    { value: 'CANCELLATION', label: 'Class cancelled', detail: 'The scheduled class will not hold.' },
    { value: 'POSTPONEMENT', label: 'Class postponed', detail: 'The class moves to a later date.' },
    { value: 'LECTURER_CHANGE', label: 'Lecturer change', detail: 'A different lecturer or substitute.' },
    { value: 'CLASS_UPDATE', label: 'Class update', detail: 'A notice, test or practical requirement.' },
  ];

  function handleEvidenceChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    setError('');
    if (!selected) {
      setEvidence(null);
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(selected.type)) {
      setEvidence(null);
      setError('Choose a JPG, PNG or PDF file.');
      event.target.value = '';
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setEvidence(null);
      setError('Evidence files must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    setEvidence({ name: selected.name, size: selected.size });
  }

  function continueToReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!course.trim() || !description.trim()) {
      setError('Add the course code and describe what happened before continuing.');
      return;
    }
    setStep(3);
  }

  function prepareLocalPreview() {
    if (!honorCode) {
      setError('Confirm the report declaration before preparing the preview.');
      return;
    }
    setError('');
    setPreview(true);
  }

  return <div className="portal-page">
    <PageHeader title="Report a change" description="Provide the information needed for an authorised academic review." actions={<button className="portal-button portal-button--secondary" type="button" onClick={() => setTab(tab === 'new' ? 'mine' : 'new')}><FileText size={17} /> {tab === 'new' ? 'My reports' : 'New report'}</button>} />
    <PageNotice>This three-step report flow is a frontend implementation of the SCOPE design. It currently prepares a local preview only; report submission, evidence storage and review require backend APIs.</PageNotice>
    <div className="portal-tabs"><button type="button" className={tab === 'new' ? 'is-active' : ''} onClick={() => setTab('new')}>Create report</button><button type="button" className={tab === 'mine' ? 'is-active' : ''} onClick={() => setTab('mine')}>My reports</button></div>
    {tab === 'mine' ? <Card><EmptyPanel icon={ClipboardCheck} title="No report history available" description="Your submitted reports and their review progress will appear here after report services are connected." action={<button className="portal-button" type="button" onClick={() => setTab('new')}>Create a report</button>} /></Card> :
      <Card className="portal-form-card scope-wizard">
        {preview ? <div className="portal-preview">
          <div className="portal-success-icon"><CheckCircle2 size={25} /></div>
          <h3>Report preview prepared</h3>
          <p>This is a local preview only. No report or evidence has been sent to RSU.</p>
          <dl>
            <dt>Course</dt><dd>{course}</dd>
            <dt>Change type</dt><dd>{reportTypes.find(item => item.value === kind)?.label || kind}</dd>
            <dt>Date and time</dt><dd>{date || 'Not provided'} {time}</dd>
            <dt>Previous venue</dt><dd>{originalVenue || 'Not provided'}</dd>
            <dt>Reported venue</dt><dd>{venue || 'Not provided'}</dd>
            <dt>Announcement source</dt><dd>{source.replaceAll('_', ' ').toLowerCase()}</dd>
            <dt>Evidence</dt><dd>{evidence?.name || 'No file attached'}</dd>
            <dt>Description</dt><dd>{description}</dd>
          </dl>
          <div className="scope-wizard-actions">
            <button className="portal-button portal-button--secondary" type="button" onClick={() => { setPreview(false); setStep(2); }}>Edit details</button>
            <button className="portal-button" type="button" onClick={() => { setPreview(false); setStep(1); setHonorCode(false); }}>Start another report</button>
          </div>
        </div> : <>
          <div className="scope-wizard-progress">
            <div><span>STEP {step} OF 3</span><strong>{step === 1 ? 'Choose the change' : step === 2 ? 'Details & proof' : 'Final check'}</strong></div>
            <span>{Math.round((step / 3) * 100)}% done</span>
            <div className="scope-wizard-progress__track"><span style={{ width: `${(step / 3) * 100}%` }} /></div>
          </div>
          {error && <div className="portal-inline-feedback portal-inline-feedback--error scope-inline-error" role="alert">{error}</div>}
          {step === 1 && <>
            <div className="portal-form-heading"><div className="portal-icon-tile"><FileText size={20} /></div><div><h2>What changed?</h2><p>Pick the update announced by your lecturer or department.</p></div></div>
            <div className="scope-report-types">
              {reportTypes.map(item => <button type="button" key={item.value} className={kind === item.value ? 'scope-report-type is-active' : 'scope-report-type'} onClick={() => setKind(item.value)}>
                <span className="scope-report-type__radio">{kind === item.value ? <CheckCircle2 size={17} /> : null}</span>
                <strong>{item.label}</strong><small>{item.detail}</small>
              </button>)}
            </div>
            <div className="scope-wizard-actions"><span>Choose the main change. You can add related details in the next step.</span><button className="portal-button" type="button" onClick={() => setStep(2)}>Next: Step 2 <ChevronRight size={16} /></button></div>
          </>}
          {step === 2 && <>
            <div className="portal-form-heading"><div className="portal-icon-tile"><UploadCloud size={20} /></div><div><h2>Add details and proof</h2><p>Your report is not official until an authorised reviewer checks it.</p></div></div>
            <form className="portal-form" onSubmit={continueToReview}>
              <label>Course code<input required value={course} onChange={event => setCourse(event.target.value)} placeholder="e.g. CSC 201" /></label>
              <div className="portal-form-grid">
                <label>Date of lecture<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
                <label>Scheduled time<input type="time" value={time} onChange={event => setTime(event.target.value)} /></label>
              </div>
              <div className="portal-form-grid">
                <label>Original venue<input value={originalVenue} onChange={event => setOriginalVenue(event.target.value)} placeholder="Current / previous hall" /></label>
                <label>Reported new venue<input value={venue} onChange={event => setVenue(event.target.value)} placeholder="New hall, if applicable" /></label>
              </div>
              <label>What happened?<textarea required rows={4} maxLength={1000} value={description} onChange={event => setDescription(event.target.value)} placeholder="Describe the announcement, what changed, and where the information came from." /></label>
              <label>Announcement source<select value={source} onChange={event => setSource(event.target.value)}><option value="CLASS_REP_ANNOUNCEMENT">Class representative announcement</option><option value="LECTURER_ANNOUNCEMENT">Lecturer announcement</option><option value="DEPARTMENT_NOTICE">Department notice</option><option value="FACULTY_NOTICE">Faculty notice</option><option value="OTHER">Other source</option></select></label>
              <div className="scope-evidence">
                <div><strong>Proof for review</strong><small>JPG, PNG or PDF · Maximum 5 MB</small></div>
                <label className="portal-button portal-button--secondary"><UploadCloud size={16} /> Choose a file<input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={handleEvidenceChange} /></label>
                {evidence && <div className="scope-evidence__file"><FileText size={17} /><span>{evidence.name}</span><small>{(evidence.size / (1024 * 1024)).toFixed(2)} MB · Selected locally</small></div>}
              </div>
              <div className="scope-wizard-actions">
                <button className="portal-button portal-button--secondary" type="button" onClick={() => setStep(1)}>Back</button>
                <button className="portal-button" type="submit">Review report <ChevronRight size={16} /></button>
              </div>
            </form>
          </>}
          {step === 3 && <>
            <div className="portal-form-heading"><div className="portal-icon-tile"><ClipboardCheck size={20} /></div><div><h2>Final check</h2><p>Check the information before preparing the report preview.</p></div></div>
            <div className="scope-duplicate-report-note"><AlertCircle size={17} /><p><strong>Check before creating another report</strong><br />Search My reports and the verified updates feed for the same course, date and change before continuing. Automatic duplicate detection and linking to an existing report are not available until the report API is implemented.</p><Link to="/my-reports">Check my reports <ChevronRight size={14} /></Link></div><div className="scope-review-card">
              <div><span>COURSE</span><strong>{course}</strong></div>
              <div><span>CHANGE TYPE</span><strong>{reportTypes.find(item => item.value === kind)?.label || kind}</strong></div>
              <div><span>DATE & TIME</span><strong>{date || 'Not provided'} {time}</strong></div>
              <div><span>PREVIOUS VENUE</span><strong>{originalVenue || 'Not provided'}</strong></div>
              <div><span>REPORTED VENUE</span><strong>{venue || 'Not provided'}</strong></div>
              <div><span>DESCRIPTION</span><p>{description}</p></div>
              <div><span>ATTACHED EVIDENCE</span><strong>{evidence?.name || 'No evidence attached'}</strong></div>
            </div>
            <div className="scope-report-warning"><ShieldCheck size={18} /><p><strong>What happens when submitted?</strong><br />An authorised faculty reviewer checks the report. It does not change the official timetable immediately.</p></div>
            <label className="scope-honor-code"><input type="checkbox" checked={honorCode} onChange={event => setHonorCode(event.target.checked)} /><span>I confirm this report reflects a real announcement or observation and is accurate to the best of my knowledge.</span></label>
            <div className="scope-wizard-actions">
              <button className="portal-button portal-button--secondary" type="button" onClick={() => setStep(2)}>Back to details</button>
              <button className="portal-button" type="button" onClick={prepareLocalPreview}><FileText size={16} /> Prepare preview</button>
            </div>
          </>}
        </>}
      </Card>}
  </div>;
}

export function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const filterLabels: Record<string, string> = { all: 'All notifications', urgent: 'Urgent alerts', reports: 'Report updates' };
  return <div className="portal-page scope-notifications">
    <PageHeader title="Notifications" description="Important timetable updates and report activity." />
    <PageNotice>The notification service is not connected. No unread count, alert history or delivery result has been loaded from your account.</PageNotice>
    <div className="portal-tabs">{[['all','All notifications'],['urgent','Urgent'],['reports','Report updates']].map(([key,label]) => <button type="button" key={key} className={filter === key ? 'is-active' : ''} onClick={() => setFilter(key)}>{label}</button>)}</div>
    <div className="scope-notification-summary"><div><strong>{filterLabels[filter]}</strong><span>Personal notification records unavailable</span></div><span className="portal-coming-soon">Awaiting service</span></div>
    <Card><EmptyPanel icon={Bell} title="Notification records are not available" description="This does not mean your account has no alerts. Connect the notification API to load urgent timetable changes, report activity and read state." /></Card>
    <Card className="scope-alert-delivery">
      <div className="portal-form-heading"><div className="portal-icon-tile"><ShieldCheck size={20} /></div><div><h2>Alert delivery states</h2><p>Delivery indicators the connected service should provide.</p></div></div>
      <div className="scope-alert-delivery__grid">
        <div><span className="scope-alert-state scope-alert-state--pending">Pending</span><p>Accepted for processing; no delivery confirmation yet.</p></div>
        <div><span className="scope-alert-state scope-alert-state--sent">Sent</span><p>Passed to the selected delivery provider.</p></div>
        <div><span className="scope-alert-state scope-alert-state--delivered">Delivered</span><p>Provider confirmed delivery to the destination.</p></div>
        <div><span className="scope-alert-state scope-alert-state--failed">Failed</span><p>Provider reported an error; retry or fallback may be offered.</p></div>
      </div>
      <p className="scope-alert-delivery__note">These are status definitions only. No real alert is currently being sent, retried or tracked.</p>
    </Card>
  </div>;
}

export function NotificationDetailPage() {
  const { notificationId } = useParams();
  return <div className="portal-page scope-notification-detail">
    <PageHeader title="Notification detail" description="Review the full alert, its source and delivery information." actions={<Link className="portal-button portal-button--secondary" to="/notifications"><Bell size={16} /> All notifications</Link>} />
    <PageNotice>The notification detail API is not connected. A URL identifier does not confirm that a notification exists or belongs to the signed-in user.</PageNotice>
    <Card>
      <div className="scope-notification-id"><span>Requested notification ID</span><strong>{notificationId}</strong></div>
      <EmptyPanel icon={Bell} title="Notification details not loaded" description="The authenticated notification service must confirm ownership before showing the alert title, full message, source, urgency, read state or timestamps." />
    </Card>
    <Card className="scope-notification-detail__sections">
      <h2>Information provided by the future service</h2>
      <ul><li>Alert title, complete message and urgency classification</li><li>Related lecture, report or published update reference</li><li>Created time, read time and current read state</li><li>Delivery channel, provider result and retry history where supported</li></ul>
      <p>Mark-as-read and retry controls remain unavailable until authenticated endpoints and server-side ownership checks exist.</p>
    </Card>
  </div>;
}

export function HelpCentrePage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [openQuestion, setOpenQuestion] = useState<number | null>(0);
  const faqs = [
    { category: 'account', question: 'How do I create an RSU Portal account?', answer: 'Use the registration page with an email address you can access. Follow the verification instructions sent by the authentication service before signing in.' },
    { category: 'account', question: 'I cannot sign in. What should I check?', answer: 'Check that your email and password are correct, confirm your email address if required, and use Forgot password if you cannot remember your password. Never share your password or verification token with another person.' },
    { category: 'timetable', question: 'Why is my lecture timetable empty?', answer: 'The timetable interface is ready, but the university timetable data service has not yet been connected. An empty preview does not mean that no lectures are scheduled.' },
    { category: 'timetable', question: 'How can I report a lecture change?', answer: 'Open Reports, choose the type of change, add the course and details, then review the information. The current frontend prepares a local preview only; it does not submit a report to the university.' },
    { category: 'reports', question: 'When does a reported change become official?', answer: 'A report must be checked by an authorised reviewer and published through the university process. Submitting a report must never be treated as an official timetable change.' },
    { category: 'reports', question: 'Where can I follow a report?', answer: 'The My reports screen is designed for report history and status. It will show account records after the report API is connected.' },
    { category: 'notifications', question: 'Why can I not see my notifications?', answer: 'The notification service is not connected yet. The current screen deliberately avoids showing invented alerts or unread counts.' },
    { category: 'privacy', question: 'Who can review or publish reports?', answer: 'Review access must be assigned by the platform and enforced by the backend. A reviewer role does not automatically grant permission to publish updates or manage other reviewers.' },
  ];
  const categories = [{ value: 'all', label: 'All topics' }, { value: 'account', label: 'Account' }, { value: 'timetable', label: 'Timetable' }, { value: 'reports', label: 'Reports' }, { value: 'notifications', label: 'Notifications' }, { value: 'privacy', label: 'Privacy & access' }];
  const filtered = faqs.filter(item => (category === 'all' || item.category === category) && (!query.trim() || (item.question + ' ' + item.answer).toLowerCase().includes(query.trim().toLowerCase())));
  return <div className="portal-page scope-help-centre">
    <PageHeader title="Help centre" description="Guidance for using the RSU Lecture Information Portal." actions={<Link className="portal-button portal-button--secondary" to="/feedback"><MessageSquare size={16} /> Send feedback</Link>} />
    <PageNotice>These help articles explain the current portal experience. Some features are still awaiting university backend services and are labelled accordingly.</PageNotice>
    <Card className="scope-help-search">
      <label className="portal-search"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search help articles and common questions" /></label>
      <div className="scope-help-categories" aria-label="Filter help topics">
        {categories.map(item => <button type="button" key={item.value} className={category === item.value ? 'is-active' : ''} onClick={() => setCategory(item.value)}>{item.label}</button>)}
      </div>
    </Card>
    <div className="scope-help-heading"><div><h2>Frequently asked questions</h2><p>{filtered.length} {filtered.length === 1 ? 'answer' : 'answers'} in this view</p></div><span className="portal-coming-soon">Help guide</span></div>
    {filtered.length ? <div className="scope-help-faq-list">{filtered.map((item, index) => <Card key={item.question} className="scope-help-faq">
      <button type="button" aria-expanded={openQuestion === index} onClick={() => setOpenQuestion(openQuestion === index ? null : index)}>
        <span>{item.question}</span><ChevronRight size={18} className={openQuestion === index ? 'is-open' : ''} />
      </button>
      {openQuestion === index && <p>{item.answer}</p>}
    </Card>)}</div> : <Card><EmptyPanel icon={Search} title="No matching help articles" description="Try another search phrase or choose a different topic." action={<button type="button" className="portal-button portal-button--secondary" onClick={() => { setQuery(''); setCategory('all'); }}>Clear search</button>} /></Card>}
    <div className="scope-help-contact-grid">
      <Card><div className="portal-icon-tile"><BookOpen size={19} /></div><h3>Explore the portal</h3><p>Open the timetable, report centre and notification pages to see which features are currently available.</p><Link className="portal-text-link" to="/dashboard">Go to dashboard <ChevronRight size={15} /></Link></Card>
      <Card><div className="portal-icon-tile"><MessageSquare size={19} /></div><h3>Share feedback</h3><p>Tell the project team what is confusing, missing or difficult to use.</p><Link className="portal-text-link" to="/feedback">Open feedback form <ChevronRight size={15} /></Link></Card>
      <Card><div className="portal-icon-tile"><ShieldCheck size={19} /></div><h3>Account safety</h3><p>Use only official university channels for account assistance. Do not share passwords or verification codes.</p><Link className="portal-text-link" to="/settings">Review settings <ChevronRight size={15} /></Link></Card>
    </div>
  </div>;
}

export function FeedbackPage() {
  const [category, setCategory] = useState('usability');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  function prepareFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (message.trim().length < 15) {
      setError('Please provide at least 15 characters so the feedback is useful.');
      return;
    }
    setError('');
    setSubmitted(true);
  }
  return <div className="portal-page scope-feedback-page">
    <PageHeader title="Student feedback" description="Help improve the clarity, accessibility and usefulness of the portal." actions={<Link className="portal-button portal-button--secondary" to="/help"><CircleHelp size={16} /> Help centre</Link>} />
    <PageNotice>This form prepares a local preview only. Feedback is not transmitted, stored or reviewed until a feedback API and privacy notice are provided.</PageNotice>
    <Card className="scope-feedback-card">
      {submitted ? <div className="scope-feedback-preview">
        <div className="portal-success-icon"><CheckCircle2 size={24} /></div>
        <h2>Feedback preview prepared</h2>
        <p>Your text remains in this page only. Nothing has been sent to RSU or stored on a server.</p>
        <div><span>Topic</span><strong>{category.replaceAll('_', ' ')}</strong></div>
        <div><span>Your feedback</span><p>{message}</p></div>
        <div className="scope-feedback-actions"><button type="button" className="portal-button portal-button--secondary" onClick={() => setSubmitted(false)}>Edit feedback</button><button type="button" className="portal-button" onClick={() => { setMessage(''); setCategory('usability'); setSubmitted(false); }}>Clear preview</button></div>
      </div> : <form className="portal-form" onSubmit={prepareFeedback}>
        <div className="portal-form-heading"><div className="portal-icon-tile"><MessageSquare size={20} /></div><div><h2>What would you like us to improve?</h2><p>Do not include passwords, verification codes or sensitive personal information.</p></div></div>
        <label>Feedback topic<select value={category} onChange={event => setCategory(event.target.value)}><option value="usability">Ease of use</option><option value="accessibility">Accessibility</option><option value="timetable">Timetable and venue information</option><option value="reports">Report process</option><option value="notifications">Notifications</option><option value="bug_report">Something is not working</option><option value="other">Other suggestion</option></select></label>
        <label>Your feedback<textarea rows={7} maxLength={2000} value={message} onChange={event => { setMessage(event.target.value); setError(''); }} placeholder="Describe what happened, what you expected, or what would make the portal easier to use." required /></label>
        <div className="scope-feedback-meta"><span>{message.length}/2000 characters</span><span>Minimum 15 characters</span></div>
        {error && <div className="portal-inline-feedback portal-inline-feedback--error" role="alert">{error}</div>}
        <button className="portal-button" type="submit" disabled={message.trim().length < 15}><MessageSquare size={16} /> Prepare feedback preview</button>
      </form>}
    </Card>
    <PageNotice>For urgent account-access issues, use the university's official ICT support channel. This prototype is not an emergency or security-incident reporting service.</PageNotice>
  </div>;
}

export function MyReportsPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  return <div className="portal-page scope-my-reports">
    <PageHeader title="My reports" description="Track reports you have submitted and follow their verification progress." actions={<Link className="portal-button" to="/reports/new"><Plus size={16} /> New report</Link>} />
    <PageNotice>Report history is not connected yet. These search and status controls are ready for the report API, but no records have been loaded from the server.</PageNotice>
    <Card className="portal-toolbar">
      <SearchBar value={query} onChange={setQuery} placeholder="Search by report ID, course or description" />
      <label className="portal-filter-label">Status
        <select className="portal-select" value={status} onChange={event => setStatus(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="in_review">In review</option>
          <option value="needs_information">Needs information</option>
          <option value="approved">Approved</option>
          <option value="rejected">Not approved</option>
        </select>
      </label>
    </Card>
    <div className="scope-report-list-summary">
      <div><strong>Report history</strong><span>{status === 'all' ? 'All statuses' : status.replaceAll('_', ' ')}{query.trim() ? ` · Search: ${query.trim()}` : ''}</span></div>
      <span className="portal-coming-soon">Awaiting report service</span>
    </div>
    <Card>
      <EmptyPanel icon={ClipboardCheck} title="No report records loaded" description="This is not a confirmation that you have no reports. Your submitted reports, dates, current status and reviewer feedback will appear when the authenticated report-history endpoint is connected." action={<Link className="portal-button" to="/reports/new">Create a report <ChevronRight size={16} /></Link>} />
    </Card>
    <div className="scope-report-status-guide">
      <h2>How report status works</h2>
      <div><span className="scope-report-status-dot scope-report-status-dot--submitted" /><p><strong>Submitted</strong><small>Received by the report service and waiting for assignment</small></p></div>
      <div><span className="scope-report-status-dot scope-report-status-dot--review" /><p><strong>In review</strong><small>An authorised reviewer is checking the details and evidence</small></p></div>
      <div><span className="scope-report-status-dot scope-report-status-dot--info" /><p><strong>Needs information</strong><small>The reviewer has requested clarification from the reporter</small></p></div>
      <div><span className="scope-report-status-dot scope-report-status-dot--approved" /><p><strong>Approved</strong><small>The report has passed review; publication is a separate authorised step</small></p></div>
      <div><span className="scope-report-status-dot scope-report-status-dot--rejected" /><p><strong>Not approved</strong><small>The reviewer did not approve the reported change</small></p></div>
    </div>
  </div>;
}

export function ReportDetailPage() {
  const { reportId } = useParams();

  return <div className="portal-page scope-report-detail">
    <PageHeader title="Report details" description="Review the information and verification history for a submitted report." actions={<><Link className="portal-button portal-button--secondary" to={`/my-reports/${reportId}/correction`}>Suggest correction</Link><Link className="portal-button portal-button--secondary" to="/my-reports"><ChevronRight size={16} /> Back to my reports</Link></>} />
    <PageNotice>The report-detail API is not available. The identifier in this URL is not proof that a matching report exists, and no report data or reviewer decision is being displayed.</PageNotice>
    <Card className="scope-report-detail__identity">
      <div className="scope-report-detail__icon"><FileText size={21} /></div>
      <div><span>REQUESTED REPORT IDENTIFIER</span><strong>{reportId || 'Not provided'}</strong><small>Server record not found because report services are not connected</small></div>
      <span className="portal-coming-soon">Not loaded</span>
    </Card>
    <Card>
      <EmptyPanel icon={ClipboardCheck} title="Report details are unavailable" description="When the report API is connected, this page will show the submitted course and change details, evidence references, current status, reviewer feedback and a timestamped audit history." action={<Link className="portal-text-link" to="/my-reports">Return to report history <ChevronRight size={16} /></Link>} />
    </Card>
    <div className="scope-report-detail-grid">
      <Card><h2>Report information</h2><p>Course, change type, affected date, previous and proposed details, description and evidence.</p></Card>
      <Card><h2>Review activity</h2><p>Assignment, clarification requests, reviewer notes and decision timestamps, once returned by the server.</p><Link className="portal-text-link" to={`/my-reports/${reportId}/clarification`}>Open clarification centre <ChevronRight size={15} /></Link></Card>
      <Card><h2>Publication record</h2><p>Any approved timetable update and its publication reference, kept separate from report approval.</p></Card>
    </div>
    <section className="scope-report-outcomes">
      <h2>Possible review outcomes</h2>
      <p>These are explanations of the workflow, not the status of this report.</p>
      <div className="scope-report-outcomes__grid">
        <div className="scope-report-outcome scope-report-outcome--approved"><CheckCircle2 size={18} /><strong>Approved</strong><span>Review passed. An authorised publisher must still publish the timetable change.</span></div>
        <div className="scope-report-outcome scope-report-outcome--clarification"><MessageSquare size={18} /><strong>Needs clarification</strong><span>The reviewer needs more information before making a decision.</span></div>
        <div className="scope-report-outcome scope-report-outcome--rejected"><AlertCircle size={18} /><strong>Not approved</strong><span>The reviewer did not accept the report. The recorded reason should be available to the reporter.</span></div>
      </div>
    </section>
  </div>;
}


export function ReportCorrectionPage() {
  const { reportId } = useParams();
  const [correction, setCorrection] = useState('');
  const [reason, setReason] = useState('');
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  function prepareCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reason.trim().length < 10 || correction.trim().length < 10) {
      setError('Provide a clear reason and corrected information (at least 10 characters each).');
      return;
    }
    setError('');
    setPreview(true);
  }
  return <div className="portal-page scope-report-correction">
    <PageHeader title="Correct report information" description="Prepare a correction for an existing report." actions={<Link className="portal-button portal-button--secondary" to={`/my-reports/${reportId}`}>Back to report</Link>} />
    <PageNotice>The report correction API is not connected. This page cannot verify report ownership or status, submit a correction, or change an existing record.</PageNotice>
    <Card>
      <div className="scope-notification-id"><span>Requested report reference</span><strong>{reportId}</strong></div>
      {preview ? <div className="scope-feedback-preview">
        <h2>Correction preview prepared</h2>
        <p>This text remains in the current page. The original report has not been changed.</p>
        <div><span>Reason for correction</span><p>{reason}</p></div>
        <div><span>Corrected information</span><p>{correction}</p></div>
        <div className="scope-feedback-actions"><button className="portal-button portal-button--secondary" type="button" onClick={() => setPreview(false)}>Edit correction</button><Link className="portal-button" to={`/my-reports/${reportId}`}>Return to report</Link></div>
      </div> : <form className="portal-form" onSubmit={prepareCorrection}>
        <label>Why does this report need correction?<textarea rows={3} maxLength={500} value={reason} onChange={event => setReason(event.target.value)} placeholder="Explain what was inaccurate or incomplete." required /></label>
        <label>Correct information<textarea rows={5} maxLength={1500} value={correction} onChange={event => setCorrection(event.target.value)} placeholder="Enter the corrected details and any relevant context." required /></label>
        <div className="scope-feedback-meta"><span>{reason.length}/500 reason characters</span><span>{correction.length}/1500 correction characters</span></div>
        {error && <div className="portal-inline-feedback portal-inline-feedback--error" role="alert">{error}</div>}
        <button className="portal-button" type="submit">Prepare correction preview</button>
      </form>}
    </Card>
  </div>;
}

export function ReportClarificationPage() {
  const { reportId } = useParams();
  const [reply, setReply] = useState('');
  const [preview, setPreview] = useState(false);

  return <div className="portal-page scope-report-detail">
    <PageHeader title="Clarification centre" description="Respond to a reviewer's request for more information about a report." actions={<Link className="portal-button portal-button--secondary" to={`/my-reports/${reportId}`}>Back to report <ChevronRight size={16} /></Link>} />
    <PageNotice>Clarification requests and replies are not connected to the backend yet. This page cannot confirm that a reviewer has requested information for this report, and it will not send or store a reply.</PageNotice>
    <Card className="scope-report-detail__identity">
      <div className="scope-report-detail__icon"><MessageSquare size={21} /></div>
      <div><span>REPORT IDENTIFIER</span><strong>{reportId || 'Not provided'}</strong><small>Clarification thread has not been loaded</small></div>
      <span className="portal-coming-soon">Awaiting API</span>
    </Card>
    <Card className="scope-clarification-panel">
      <div className="portal-form-heading"><div className="portal-icon-tile"><MessageSquare size={20} /></div><div><h2>Reviewer request</h2><p>The request, reviewer identity and deadline will appear here when returned by the report service.</p></div></div>
      <EmptyPanel icon={ClipboardCheck} title="No clarification request loaded" description="There is no server response to display. Do not treat this state as confirmation that a clarification is or is not required." />
      <label className="scope-clarification-label" htmlFor="scope-clarification-reply">Draft a response</label>
      <textarea id="scope-clarification-reply" value={reply} maxLength={2000} onChange={event => { setReply(event.target.value); setPreview(false); }} placeholder="Write the additional context or explanation requested by the reviewer..." rows={5} />
      <div className="scope-clarification-meta"><span>{reply.length}/2000 characters</span><span>Local draft preview only</span></div>
      <button className="portal-button" type="button" disabled={!reply.trim()} onClick={() => setPreview(true)}>Preview response</button>
      {preview && <div className="scope-clarification-preview" role="status"><strong>Response preview</strong><p>{reply}</p><small>This text remains in this page only. It has not been sent or saved.</small></div>}
    </Card>
    <Card className="scope-clarification-guidance">
      <h2>Before replying</h2>
      <ul><li>Answer the reviewer's specific question directly.</li><li>Keep the explanation factual and relevant to the reported timetable change.</li><li>Only provide supporting documents through an official upload flow when it is available.</li></ul>
    </Card>
  </div>;
}

export function PublishedUpdatesPage() {
  return <div className="portal-page">
    <PageHeader title="Published updates" description="Review verified timetable changes approved for students." />
    <PageNotice>The publication feed and audit endpoints have not yet been added to the backend.</PageNotice>
    <Card><EmptyPanel icon={CheckCircle2} title="No published updates loaded" description="Approved lecture changes will be listed here once the publication service is available." /></Card>
  </div>;
}

export function UpdatesPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  return <div className="portal-page scope-updates-page">
    <PageHeader title="Verified updates" description="Official timetable changes reviewed by authorised RSU representatives." />
    <div className="scope-updates-intro">
      <div className="scope-updates-intro__icon"><ShieldCheck size={22} /></div>
      <div><strong>Only verified information belongs here</strong><p>Student reports do not become official timetable changes until an authorised reviewer confirms and publishes them.</p></div>
    </div>
    <Card className="portal-toolbar">
      <SearchBar value={query} onChange={setQuery} placeholder="Search course code, title or hall" />
      <span className="scope-updates-live scope-updates-live--pending"><span /> Awaiting connection</span>
    </Card>
    <div className="scope-updates-filters">
      {[
        ['all', 'All updates'],
        ['venue', 'Venue changes'],
        ['time', 'Time changes'],
        ['cancelled', 'Cancellations'],
        ['postponed', 'Postponements'],
      ].map(([key, label]) => <button type="button" key={key} className={filter === key ? 'is-active' : ''} onClick={() => setFilter(key)}>{label}</button>)}
    </div>
    <div className="scope-updates-count"><strong>Verified update feed</strong><span>Live university data not connected</span></div>
    <Card><EmptyPanel icon={ShieldCheck} title="No verified updates loaded" description={query ? 'No search results can be returned until the official timetable publication API is connected.' : 'Published venue changes, time changes, cancellations and notices will appear here after the backend publication feed is available.'} action={<Link className="portal-text-link" to="/lectures">View lecture schedule <ChevronRight size={16} /></Link>} /></Card>
    <PageNotice>Filters and search are presentation controls only until the publication API supports these query parameters. No unverified student reports are displayed as official updates.</PageNotice>
  </div>;
}


export function UpdateDetailPage() {
  const { updateId } = useParams();
  return <div className="portal-page scope-update-detail">
    <PageHeader title="Verified update detail" description="Review the official change record and its verification information." actions={<Link className="portal-button portal-button--secondary" to="/updates"><ShieldCheck size={16} /> All updates</Link>} />
    <PageNotice>The publication detail service is not connected. This reference does not prove that an update exists, is current or is still in effect.</PageNotice>
    <Card>
      <div className="scope-notification-id"><span>Requested update reference</span><strong>{updateId}</strong></div>
      <EmptyPanel icon={ShieldCheck} title="Official update not loaded" description="The authenticated publication service must return the approved change, affected course, effective date, source, reviewer record and current publication state." />
    </Card>
    <Card className="scope-notification-detail__sections">
      <h2>Official record requirements</h2>
      <ul><li>Original timetable value and approved replacement</li><li>Affected course, venue and effective date/time</li><li>Publication timestamp and current status</li><li>Authorised verification and audit reference</li><li>Retraction or superseding notice, if applicable</li></ul>
      <p>Do not rely on screenshots or student reports as a replacement for the university's official timetable.</p>
    </Card>
  </div>;
}

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profile, setProfile] = useState(user);

  useEffect(() => {
    let active = true;

    usersService.getMyProfile()
      .then((currentProfile) => {
        if (!active) return;
        setProfile(currentProfile);
        setDisplayName(currentProfile.displayName);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load your profile.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const normalizedName = displayName.trim();
    if (normalizedName.length < 2 || normalizedName.length > 60) {
      setError('Display name must be between 2 and 60 characters.');
      return;
    }

    setSaving(true);
    try {
      const updated = await usersService.updateMyProfile({ displayName: normalizedName });
      setProfile(updated);
      setDisplayName(updated.displayName);
      setSuccess('Your profile has been updated.');
      void refreshUser().catch(() => undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update your profile.');
    } finally {
      setSaving(false);
    }
  }

  return <div className="portal-page">
    <PageHeader title="My profile" description="Manage the account details currently supported by the university portal." />
    <div className="portal-profile-hero">
      <div className="portal-avatar">{(profile?.displayName || 'S').slice(0, 1).toUpperCase()}</div>
      <div>
        <h2>{profile?.displayName || 'Student account'}</h2>
        <p>{profile?.email || user?.email || 'Email unavailable'}</p>
        <span className="portal-status"><CheckCircle2 size={14} /> {profile?.accountStatus?.replaceAll('_', ' ') || 'Account status unavailable'}</span>
      </div>
    </div>
    <div className="portal-two-col">
      <Card>
        <h2 className="portal-card-title">Account information</h2>
        {loading ? <div className="portal-loading-line" role="status">Loading your account details…</div> : <>
          {error && <div className="portal-inline-feedback portal-inline-feedback--error" role="alert">{error}</div>}
          {success && <div className="portal-inline-feedback portal-inline-feedback--success" role="status">{success}</div>}
          <form className="portal-form portal-profile-edit" onSubmit={saveProfile}>
            <label>Display name
              <input value={displayName} onChange={event => setDisplayName(event.target.value)} minLength={2} maxLength={60} required />
            </label>
            <label>Email address
              <input value={profile?.email || ''} readOnly aria-readonly="true" />
            </label>
            <div className="portal-detail-list">
              <div><span>Account role</span><strong>{profile?.role?.replaceAll('_', ' ') || '—'}</strong></div>
              <div><span>Account status</span><strong>{profile?.accountStatus?.replaceAll('_', ' ') || '—'}</strong></div>
              <div><span>Email verified</span><strong>{profile?.emailVerifiedAt ? new Date(profile.emailVerifiedAt).toLocaleDateString() : 'Not verified'}</strong></div>
              <div><span>Account created</span><strong>{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}</strong></div>
            </div>
            <button className="portal-button" type="submit" disabled={saving || displayName.trim() === (profile?.displayName || '')}>
              {saving ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </>}
      </Card>
      <Card>
        <h2 className="portal-card-title">Academic information</h2>
        <EmptyPanel icon={BookOpen} title="Academic profile not linked" description="Matric number, faculty, department, level and academic year are not part of the current user-profile API. They need an academic identity endpoint before this section can be connected." />
      </Card>
    </div>
    <PageNotice>The profile connector uses the existing GET /users/me and PATCH /users/me endpoints. Only the display name can currently be edited; email and academic identity remain read-only/unavailable.</PageNotice>
  </div>;
}

export function SettingsPage() {
  const [theme, setTheme] = useState('system');
  const [sync, setSync] = useState('live');
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(true);
  return <div className="portal-page">
    <PageHeader title="Settings" description="Manage your portal preferences and account security." />
    <PageNotice>These controls are interface previews. Preferences are not persisted until a settings API is added.</PageNotice>
    <div className="portal-settings-grid"><Card><div className="portal-setting-heading"><div className="portal-icon-tile"><Bell size={19} /></div><div><h2>Notification preferences</h2><p>Choose how you receive timetable alerts.</p></div></div><label className="portal-setting-row"><span><strong>Urgent venue changes</strong><small>Keep critical schedule alerts enabled.</small></span><input type="checkbox" defaultChecked disabled /></label><label className="portal-setting-row"><span><strong>Class cancellations</strong><small>Receive cancellation notices.</small></span><input type="checkbox" defaultChecked /></label><label className="portal-setting-row"><span><strong>Report feedback</strong><small>Updates when a report is reviewed.</small></span><input type="checkbox" defaultChecked /></label></Card>
    <Card><div className="portal-setting-heading"><div className="portal-icon-tile"><WifiOff size={19} /></div><div><h2>Network & sync</h2><p>Choose how the portal checks for updates.</p></div></div><label className="portal-setting-row"><span><strong>Live updates</strong><small>Instant updates when connected.</small></span><input type="radio" name="sync" checked={sync === 'live'} onChange={() => setSync('live')} /></label><label className="portal-setting-row"><span><strong>Periodic checks</strong><small>Check in the background.</small></span><input type="radio" name="sync" checked={sync === 'periodic'} onChange={() => setSync('periodic')} /></label><label className="portal-setting-row"><span><strong>Manual refresh</strong><small>Only fetch when requested.</small></span><input type="radio" name="sync" checked={sync === 'manual'} onChange={() => setSync('manual')} /></label></Card>
    <Card><div className="portal-setting-heading"><div className="portal-icon-tile"><Settings size={19} /></div><div><h2>Appearance & accessibility</h2><p>Adjust how information is displayed.</p></div></div><label className="portal-setting-row"><span><strong>Theme</strong><small>Choose your preferred appearance.</small></span><select className="portal-select" value={theme} onChange={e => setTheme(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><label className="portal-setting-row"><span><strong>Larger text</strong><small>Increase reading size.</small></span><input type="checkbox" checked={largeText} onChange={e => setLargeText(e.target.checked)} /></label><label className="portal-setting-row"><span><strong>High-contrast alerts</strong><small>Make important changes easier to identify.</small></span><input type="checkbox" checked={highContrast} onChange={e => setHighContrast(e.target.checked)} /></label></Card>
    <Card><div className="portal-setting-heading"><div className="portal-icon-tile"><LockKeyhole size={19} /></div><div><h2>Account security</h2><p>Protect access to your university account.</p></div></div><div className="portal-security-item"><ShieldCheck size={19} /><div><strong>Email verification</strong><small>{'Your email verification status is managed by the authentication service.'}</small></div></div><div className="portal-security-item"><CircleHelp size={19} /><div><strong>Need help?</strong><small>Contact your university ICT helpdesk for account assistance.</small></div></div></Card></div>
  </div>;
}

export function ReviewerDashboardPage() {
  const workflow = [
    { number: '01', title: 'Open assigned report', detail: 'Review only items assigned to your authorised academic scope.' },
    { number: '02', title: 'Check the source', detail: 'Compare the report details with the supplied announcement or evidence.' },
    { number: '03', title: 'Record a recommendation', detail: 'Document the rationale for approval, clarification or rejection.' },
    { number: '04', title: 'Authorised publication', detail: 'A permitted reviewer or administrator completes the server-controlled decision.' },
  ];
  return <div className="portal-page scope-review-workspace">
    <PageHeader title="Reviewer workspace" description="Review submitted timetable discrepancies within your assigned academic scope." />
    <PageNotice>Live assignments, report records and publication statistics are unavailable until the reviewer API is connected. No live queue status is being inferred.</PageNotice>
    <div className="portal-metrics">
      <Metric label="Pending review" value="—" icon={ClipboardCheck} detail="Awaiting queue API" />
      <Metric label="In review" value="—" icon={Clock3} detail="Awaiting assignment data" />
      <Metric label="Published updates" value="—" icon={CheckCircle2} detail="Awaiting publication feed" />
    </div>
    <div className="scope-review-section-heading"><div><h2>Review workflow</h2><p>Standard review sequence</p></div><span className="portal-coming-soon">Preview</span></div>
    <div className="scope-review-steps">{workflow.map(item => <Card key={item.number} className="scope-review-step"><span>{item.number}</span><div><strong>{item.title}</strong><p>{item.detail}</p></div></Card>)}</div>
    <Card><EmptyPanel icon={ShieldCheck} title="No review tasks loaded" description="Reports assigned to your reviewer scope will appear here once the backend review workflow is implemented." action={<Link className="portal-text-link" to="/reviewer/queue">Open review queue <ChevronRight size={16} /></Link>} /></Card>
  </div>;
}

export function ReviewQueuePage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const statusLabels: Record<string, string> = { all: 'All statuses', pending: 'Pending', review: 'Under review', clarification: 'Needs clarification' };
  const hasFilters = query.trim().length > 0 || status !== 'all';
  return <div className="portal-page scope-review-workspace">
    <PageHeader title="Review queue" description="Inspect reports awaiting authorised academic verification." />
    <PageNotice>Queue records, reviewer assignments and report evidence are not available from the current backend. Filters are ready but cannot query records yet.</PageNotice>
    <Card className="portal-toolbar">
      <SearchBar value={query} onChange={setQuery} placeholder="Search report reference or course" />
      <select className="portal-select" value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter reports by status">
        <option value="all">All statuses</option><option value="pending">Pending</option><option value="review">Under review</option><option value="clarification">Needs clarification</option>
      </select>
      <span className="portal-filter-label"><Filter size={16} /> Assigned scope</span>
    </Card>
    {hasFilters && <div className="scope-review-filter-summary"><span>Current view: <strong>{statusLabels[status]}</strong>{query.trim() ? <> · Search: <strong>{query.trim()}</strong></> : null}</span><button type="button" onClick={() => { setQuery(''); setStatus('all'); }}>Clear filters</button></div>}
    <Card className="scope-review-queue-empty"><EmptyPanel icon={ClipboardCheck} title="Review queue is not connected" description="No report records have been loaded. This is not confirmation that there are no reports awaiting review at the university." /></Card>
    <PageNotice>When the API is available, the queue will return only reports within the signed-in reviewer's server-assigned scope. Client-side filters will not replace server-side access checks.</PageNotice>
  </div>;
}

export function ReviewDetailPage() {
  const [decision, setDecision] = useState('approve');
  const [notes, setNotes] = useState('');
  const [sourceChecked, setSourceChecked] = useState(false);
  const [detailsChecked, setDetailsChecked] = useState(false);
  const [scopeChecked, setScopeChecked] = useState(false);
  const checksComplete = sourceChecked && detailsChecked && scopeChecked;
  return <div className="portal-page scope-review-workspace">
    <PageHeader title="Review report" description="Verify the submitted information and record a review recommendation." />
    <PageNotice>This screen is a local review-workspace preview. It does not load evidence or submit a decision. Approval, rejection and publication must be enforced by the backend.</PageNotice>
    <Card><EmptyPanel icon={FileText} title="No report selected" description="A report reference and its authorised record must be loaded from the review API before a decision can be made." action={<Link className="portal-text-link" to="/reviewer/queue">Return to review queue <ChevronRight size={16} /></Link>} /></Card>
    <Card><div className="scope-manual-review-note"><ShieldCheck size={18} /><div><strong>Human review remains the authority</strong><p>Automated or AI-assisted verification is not connected. If an automated check is unavailable, the report must remain pending for an authorised human reviewer; no automatic approval or rejection should occur.</p></div></div></Card>
    <Card className="portal-form-card scope-review-decision">
      <div className="scope-review-section-heading"><div><h2>Review checklist</h2><p>Use this checklist when a report is loaded</p></div><span className="portal-coming-soon">Local preview</span></div>
      <div className="scope-review-checklist">
        <label><input type="checkbox" checked={sourceChecked} onChange={e => setSourceChecked(e.target.checked)} /><span><strong>Source reviewed</strong><small>Check the original announcement or submitted source.</small></span></label>
        <label><input type="checkbox" checked={detailsChecked} onChange={e => setDetailsChecked(e.target.checked)} /><span><strong>Change details compared</strong><small>Compare the reported and proposed timetable information.</small></span></label>
        <label><input type="checkbox" checked={scopeChecked} onChange={e => setScopeChecked(e.target.checked)} /><span><strong>Academic scope confirmed</strong><small>Confirm the report belongs to the reviewer's assigned scope.</small></span></label>
      </div>
      <div className="scope-review-check-progress"><span>{[sourceChecked, detailsChecked, scopeChecked].filter(Boolean).length} of 3 checks completed</span><span>{checksComplete ? 'Checklist complete' : 'Checklist incomplete'}</span></div>
      <form className="portal-form" onSubmit={e => e.preventDefault()}>
        <label>Proposed recommendation<select value={decision} onChange={e => setDecision(e.target.value)}><option value="approve">Recommend approval</option><option value="clarification">Request clarification</option><option value="reject">Recommend rejection</option></select></label>
        <label>Verification notes<textarea rows={5} maxLength={1200} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Record the source checked, discrepancies found and reason for your recommendation." /><small className="scope-review-character-count">{notes.length}/1200 characters</small></label>
        <div className="scope-review-action-note"><LockKeyhole size={16} /><span>Decision submission is disabled until the backend provides a report, reviewer assignment, evidence access and audited decision endpoint.</span></div>
        <button className="portal-button" type="button" disabled><ShieldCheck size={17} /> Decision submission unavailable</button>
      </form>
    </Card>
  </div>;
}

export function AdminReviewersPage() {
  const [query, setQuery] = useState('');
  return <div className="portal-page scope-review-workspace">
    <PageHeader title="Reviewer administration" description="Manage authorised reviewer access and assigned academic scopes." />
    <PageNotice>Reviewer management requires secure administration endpoints. No staff directory, access grants or permission changes are being simulated.</PageNotice>
    <div className="portal-metrics">
      <Metric label="Active reviewers" value="—" icon={Users} detail="Directory unavailable" />
      <Metric label="Pending access requests" value="—" icon={Clock3} detail="Request service unavailable" />
      <Metric label="Inactive assignments" value="—" icon={LockKeyhole} detail="Assignment data unavailable" />
    </div>
    <Card className="portal-toolbar"><SearchBar value={query} onChange={setQuery} placeholder="Search reviewer name, staff ID or faculty" /><button className="portal-button" type="button" disabled><Plus size={17} /> Add reviewer</button></Card>
    {query.trim() && <div className="scope-review-filter-summary"><span>Directory search: <strong>{query.trim()}</strong></span><span>Waiting for reviewer directory API</span></div>}
    <div className="scope-review-section-heading"><div><h2>Access boundaries</h2><p>Permissions must be assigned and enforced by the server</p></div></div>
    <div className="scope-review-permission-grid">
      <Card><ShieldCheck size={20} /><strong>Review reports</strong><p>Scoped reviewers may inspect reports assigned to their approved department or course scope.</p></Card>
      <Card><CheckCircle2 size={20} /><strong>Publish verified updates</strong><p>Publication permission must be explicit and separate from the ability to review a report.</p></Card>
      <Card><LockKeyhole size={20} /><strong>Manage reviewer access</strong><p>Only platform administrators may grant or revoke reviewer roles and assignments.</p></Card>
    </div>
    <Card><EmptyPanel icon={Users} title="Reviewer directory not connected" description="The backend must provide a staff directory, scoped assignments, role changes and an audit trail before this page can manage reviewer access." /></Card>
  </div>;
}



export function OfflineAccessPage() {
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return <div className="portal-page scope-offline-page">
    <PageHeader title="Connection status" description="Check connectivity and access the timetable when online." />
    <Card className="scope-offline-card">
      <div className={`scope-offline-card__icon ${isOnline ? 'is-online' : 'is-offline'}`}>{isOnline ? <CheckCircle2 size={27} /> : <WifiOff size={27} />}</div>
      <span className={`scope-offline-card__status ${isOnline ? 'is-online' : 'is-offline'}`}>{isOnline ? 'Browser reports online' : 'No network connection detected'}</span>
      <h2>{isOnline ? 'Connection is available' : 'You appear to be offline'}</h2>
      <p>{isOnline ? 'Your browser currently reports an active network connection. The timetable still requires the university data service.' : 'Reconnect to the internet, then retry the portal. This version does not keep an encrypted offline timetable cache.'}</p>
      <div className="scope-offline-card__actions">
        <button type="button" className="portal-button" onClick={() => window.location.reload()}>Check again <ChevronRight size={16} /></button>
        <Link to="/lectures" className="portal-button portal-button--secondary">Open timetable</Link>
      </div>
      <div className="scope-offline-card__limitation"><LockKeyhole size={16} /><span>Saved timetable access is not available yet. Do not rely on this screen as an offline copy of your lecture schedule.</span></div>
    </Card>
  </div>;
}

export function SystemStatusPage() {
  return <div className="portal-page scope-system-status">
    <PageHeader title="Service status" description="The portal could not complete the requested operation." />
    <Card className="scope-system-status__card">
      <div className="scope-system-status__icon"><AlertCircle size={27} /></div>
      <span className="portal-coming-soon">Request not completed</span>
      <h2>Something went wrong</h2>
      <p>The page or service may be temporarily unavailable. Your action has not been confirmed as successful.</p>
      <div className="scope-system-status__reference"><span>Diagnostic reference</span><strong>Not provided by the server</strong></div>
      <div className="scope-system-status__actions">
        <button className="portal-button" type="button" onClick={() => window.location.reload()}>Retry page <ChevronRight size={16} /></button>
        <Link className="portal-button portal-button--secondary" to="/dashboard">Return to dashboard</Link>
      </div>
      <p className="scope-system-status__note">If the problem continues, contact the university's official ICT support channel and include any diagnostic reference shown by the server.</p>
    </Card>
  </div>;
}

export function UnauthorizedPage() {
  return <div className="portal-page"><PageHeader title="Access restricted" description="Your account does not have permission to open this workspace." /><Card><EmptyPanel icon={LockKeyhole} title="Authorised access required" description="Reviewer and administration tools are available only to accounts with the corresponding server-assigned role." action={<Link className="portal-text-link" to="/dashboard">Return to student dashboard <ChevronRight size={16} /></Link>} /></Card></div>;
}


export function SessionExpiredPage() {
  const { sessionExpired } = useAuth();
  return <div className="portal-page scope-session-expired">
    <Card className="scope-system-status__card">
      <div className="scope-system-status__icon"><LockKeyhole size={27} /></div>
      <span className="portal-coming-soon">Sign-in required</span>
      <h2>{sessionExpired ? 'Your session has expired' : 'Sign in to continue'}</h2>
      <p>{sessionExpired ? 'Your session could not be renewed. Sign in again to continue using the portal.' : 'You need an authenticated university account to open this area.'}</p>
      <div className="scope-system-status__actions"><Link className="portal-button" to="/login">Go to sign in <ChevronRight size={16} /></Link><Link className="portal-button portal-button--secondary" to="/welcome">Portal overview</Link></div>
      <p className="scope-system-status__note">When a protected API request returns an expired-session response, the client attempts one refresh using the secure refresh cookie. If renewal fails, this page is shown. Inactivity timeout is not inferred by the browser.</p>
    </Card>
  </div>;
}

