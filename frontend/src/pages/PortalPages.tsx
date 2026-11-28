import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  CalendarDays, MapPin, FileText, Bell, Settings, Search,
  Plus, Clock3, ShieldCheck, ClipboardCheck, Users, Filter,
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

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [category, setCategory] = useState('all');

  return <div className="portal-page scope-search-page">
    <PageHeader title="Find your next class" description="Search courses, lecturers and campus teaching venues." />
    <Card className="scope-search-hero">
      <label className="portal-search"><Search size={19} /><input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Course code, title, lecturer or hall..." /></label>
      <div className="scope-search-hints"><span>Try a course code</span><span>CSC 201</span><span>LT 4</span><span>Lecturer surname</span></div>
    </Card>
    <div className="scope-search-tabs">
      {[
        ['all', 'All results'],
        ['courses', 'Courses'],
        ['lecturers', 'Lecturers'],
        ['venues', 'Venues'],
      ].map(([key, label]) => <button type="button" key={key} className={category === key ? 'is-active' : ''} onClick={() => setCategory(key)}>{label}</button>)}
    </div>
    <div className="scope-search-result-heading"><strong>{query.trim() ? 'Matching university records' : 'Search RSU records'}</strong><span>Verified directory unavailable</span></div>
    <Card><EmptyPanel icon={Search} title={query.trim() ? 'Search results are not connected' : 'Start with a course, lecturer or venue'} description={query.trim() ? 'Your search term is ready. Matching courses, staff and venue records will appear after the academic directory API is connected.' : 'Search by course code (for example CSC 201), course title, lecturer surname or venue name.'} /></Card>
    <div className="scope-search-trust"><ShieldCheck size={17} /><p>Official results will be sourced from the university academic directory and verified timetable service. No sample records are presented as real RSU data.</p></div>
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
    {view === 'week' && <Card className="scope-week-grid" aria-label="Weekly timetable preview">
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
            <div className="scope-review-card">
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
  return <div className="portal-page">
    <PageHeader title="Notifications" description="Important timetable updates and report activity." />
    <PageNotice>Notifications will populate after the notification service is implemented. Urgent changes will be clearly distinguished from routine updates.</PageNotice>
    <div className="portal-tabs">{[['all','All notifications'],['urgent','Urgent'],['reports','Report updates']].map(([key,label]) => <button key={key} className={filter === key ? 'is-active' : ''} onClick={() => setFilter(key)}>{label}</button>)}</div>
    <Card><EmptyPanel icon={Bell} title="You're all caught up" description="There are no notifications to display because your account has not received any notification records yet." /></Card>
  </div>;
}

export function MyReportsPage() {
  return <div className="portal-page">
    <PageHeader title="My reports" description="Track the reports you have submitted and see their verification progress." />
    <PageNotice>Your report history will appear here when the report-management API is available. No report records are being fabricated.</PageNotice>
    <Card><EmptyPanel icon={ClipboardCheck} title="Your reports will appear here" description="After report services are connected, you will be able to review submission dates, verification status, reviewer feedback and publication outcomes." action={<Link className="portal-text-link" to="/reports">Create a report <ChevronRight size={16} /></Link>} /></Card>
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
      <span className="scope-updates-live"><span /> Official feed</span>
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
  return <div className="portal-page"><PageHeader title="Reviewer workspace" description="Review submitted timetable discrepancies within your assigned academic scope." /><PageNotice>Reviewer queues and published statistics are not yet backed by report and timetable services.</PageNotice><div className="portal-metrics"><Metric label="Pending review" value="—" icon={ClipboardCheck} detail="Queue not connected" /><Metric label="In review" value="—" icon={Clock3} detail="No review records loaded" /><Metric label="Published updates" value="—" icon={CheckCircle2} detail="Publication feed unavailable" /></div><Card><EmptyPanel icon={ShieldCheck} title="No review tasks loaded" description="Reports assigned to your reviewer scope will appear here once the review workflow is implemented." action={<Link className="portal-text-link" to="/reviewer/queue">Open review queue <ChevronRight size={16} /></Link>} /></Card></div>;
}

export function ReviewQueuePage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  return <div className="portal-page"><PageHeader title="Review queue" description="Inspect reports awaiting authorised academic verification." /><PageNotice>Queue records, reviewer assignments and report evidence are not available from the current backend.</PageNotice><Card className="portal-toolbar"><SearchBar value={query} onChange={setQuery} placeholder="Search report reference or course" /><select className="portal-select" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="pending">Pending</option><option value="review">Under review</option><option value="clarification">Needs clarification</option></select><span className="portal-filter-label"><Filter size={16} /> Assigned scope</span></Card><Card><EmptyPanel icon={ClipboardCheck} title="Review queue is empty" description="No report data has been loaded. This is not confirmation that there are no reports awaiting review at the university." /></Card></div>;
}

export function ReviewDetailPage() {
  const [decision, setDecision] = useState('approve');
  const [notes, setNotes] = useState('');
  return <div className="portal-page"><PageHeader title="Review report" description="Verify the submitted information and record a review decision." /><PageNotice>This is a review-form interface only. It cannot approve, reject or publish an academic timetable change until the backend review workflow exists.</PageNotice><Card><EmptyPanel icon={FileText} title="No report selected" description="Open a report from the review queue after report records are available." action={<Link className="portal-text-link" to="/reviewer/queue">Return to review queue <ChevronRight size={16} /></Link>} /></Card><Card className="portal-form-card"><h2 className="portal-card-title">Decision form preview</h2><form className="portal-form" onSubmit={e => e.preventDefault()}><label>Proposed decision<select value={decision} onChange={e => setDecision(e.target.value)}><option value="approve">Recommend approval</option><option value="clarification">Request clarification</option><option value="reject">Recommend rejection</option></select></label><label>Verification notes<textarea rows={4} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Record the evidence checked and the reason for your recommendation." /></label><button className="portal-button" type="button" disabled><ShieldCheck size={17} /> Decision action unavailable</button></form></Card></div>;
}

export function AdminReviewersPage() {
  const [query, setQuery] = useState('');
  return <div className="portal-page"><PageHeader title="Reviewer administration" description="Manage authorised reviewer access and assigned scopes." /><PageNotice>Reviewer management requires secure administration endpoints. No staff directory or access grants are being simulated.</PageNotice><div className="portal-metrics"><Metric label="Active reviewers" value="—" icon={Users} detail="Directory unavailable" /><Metric label="Pending access requests" value="—" icon={Clock3} detail="Request service unavailable" /><Metric label="Inactive assignments" value="—" icon={LockKeyhole} detail="Assignment data unavailable" /></div><Card className="portal-toolbar"><SearchBar value={query} onChange={setQuery} placeholder="Search reviewer name, staff ID or faculty" /><button className="portal-button" type="button" disabled><Plus size={17} /> Add reviewer</button></Card><Card><EmptyPanel icon={Users} title="Reviewer directory not connected" description="Platform administrators will be able to inspect reviewer accounts, assign department or course scopes and manage publication permissions after the administration API is implemented." /></Card></div>;
}

export function UnauthorizedPage() {
  return <div className="portal-page"><PageHeader title="Access restricted" description="Your account does not have permission to open this workspace." /><Card><EmptyPanel icon={LockKeyhole} title="Authorised access required" description="Reviewer and administration tools are available only to accounts with the corresponding server-assigned role." action={<Link className="portal-text-link" to="/dashboard">Return to student dashboard <ChevronRight size={16} /></Link>} /></Card></div>;
}
