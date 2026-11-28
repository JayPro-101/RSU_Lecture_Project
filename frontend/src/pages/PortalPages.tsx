import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  CalendarDays, MapPin, FileText, Bell, Settings, Search,
  Plus, Clock3, ShieldCheck, ClipboardCheck, Users, Filter,
  AlertCircle, CheckCircle2, WifiOff, SlidersHorizontal,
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

export function LecturesPage() {
  const [query, setQuery] = useState('');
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
      <div><h2>{view === 'day' ? 'Selected day' : 'Week overview'}</h2><p>{selectedOffset === 0 ? 'Today' : selectedOffset < 0 ? 'Previous day' : 'Upcoming day'} · {status === 'all' ? 'All lecture statuses' : labelForLectureStatus(status)}</p></div>
      <span className="portal-coming-soon">Timetable feed pending</span>
    </div>
    <Card><EmptyPanel icon={CalendarDays} title="Your timetable is not connected yet" description={query ? 'Search will return matching lectures when the university timetable service is connected.' : 'Approved lectures, time slots, venues, lecturer details and verified changes will appear here when the timetable API is available.'} action={<Link className="portal-text-link" to="/venues">Browse campus venues <ChevronRight size={16} /></Link>} /></Card>
    <PageNotice>Schedule filters and date selection are ready in the interface. Live lecture data and search results require the timetable API.</PageNotice>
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
  const [kind, setKind] = useState('VENUE_CHANGE');
  const [course, setCourse] = useState('');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('');
  const [time, setTime] = useState('');
  const [preview, setPreview] = useState(false);
  function prepare(e: FormEvent) { e.preventDefault(); setPreview(true); }
  return <div className="portal-page">
    <PageHeader title="Report a change" description="Provide the information needed for an authorised academic review." actions={<button className="portal-button portal-button--secondary" type="button" onClick={() => setTab(tab === 'new' ? 'mine' : 'new')}><FileText size={17} /> {tab === 'new' ? 'My reports' : 'New report'}</button>} />
    <PageNotice>Reports are not submitted to the university yet. The report API, evidence storage and review workflow still need to be implemented.</PageNotice>
    <div className="portal-tabs"><button className={tab === 'new' ? 'is-active' : ''} onClick={() => setTab('new')}>Create report</button><button className={tab === 'mine' ? 'is-active' : ''} onClick={() => setTab('mine')}>My reports</button></div>
    {tab === 'mine' ? <Card><EmptyPanel icon={ClipboardCheck} title="No report history available" description="Your submitted reports and their review progress will appear here after report services are connected." action={<button className="portal-button" onClick={() => setTab('new')}>Create a report</button>} /></Card> :
      <Card className="portal-form-card"><div className="portal-form-heading"><div className="portal-icon-tile"><FileText size={20} /></div><div><h2>Report a lecture change</h2><p>Provide the details that an authorised reviewer can verify.</p></div></div>
      {preview ? <div className="portal-preview"><div className="portal-success-icon"><CheckCircle2 size={25} /></div><h3>Report preview prepared</h3><p>This is only a local preview. Nothing has been submitted or saved.</p><dl><dt>Course</dt><dd>{course || 'Not provided'}</dd><dt>Report type</dt><dd>{kind.replaceAll('_',' ').toLowerCase()}</dd><dt>Proposed venue</dt><dd>{venue || 'Not provided'}</dd><dt>Proposed time</dt><dd>{time || 'Not provided'}</dd><dt>Description</dt><dd>{description || 'Not provided'}</dd></dl><button className="portal-button portal-button--secondary" onClick={() => setPreview(false)}>Edit report</button></div> :
      <form className="portal-form" onSubmit={prepare}>
        <label>Course code<input required value={course} onChange={e => setCourse(e.target.value)} placeholder="e.g. CSC 201" /></label>
        <label>What needs to be reported?<select value={kind} onChange={e => setKind(e.target.value)}><option value="VENUE_CHANGE">Venue change</option><option value="TIME_CHANGE">Time change</option><option value="CANCELLATION">Cancellation</option><option value="LECTURE_ADDITION">Missing lecture</option><option value="OTHER">Other discrepancy</option></select></label>
        <div className="portal-form-grid"><label>Proposed venue (optional)<input value={venue} onChange={e => setVenue(e.target.value)} placeholder="New venue" /></label><label>Proposed start time (optional)<input type="datetime-local" value={time} onChange={e => setTime(e.target.value)} /></label></div>
        <label>What did you observe?<textarea required rows={5} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the discrepancy and where the information came from." /></label>
        <div className="portal-upload-placeholder"><UploadCloud size={20} /><div><strong>Supporting evidence</strong><span>Evidence upload will be enabled with the file-storage service.</span></div><span className="portal-coming-soon">Coming later</span></div>
        <div className="portal-form-actions"><span><ShieldCheck size={16} /> Reports are checked before publication.</span><button className="portal-button" type="submit"><FileText size={17} /> Preview report</button></div>
      </form>}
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
