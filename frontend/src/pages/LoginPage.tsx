import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../services/auth-context';
import Button from '../components/Button';
import Input from '../components/Input';
import { GraduationCap, Mail, Lock, ArrowRight, Building2 } from 'lucide-react';
import '../styles/LoginPage.css';

type PortalChoice = 'student' | 'reviewer';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const [portal, setPortal] = useState<PortalChoice>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const authenticatedUser = await login(email.trim(), password);
      const isReviewer = [
        'STUDENT_MODERATOR',
        'ACADEMIC_REPRESENTATIVE',
        'PLATFORM_ADMIN',
      ].includes(authenticatedUser.role);

      if (portal === 'reviewer' && !isReviewer) {
        // Do not leave a student session active after a reviewer-portal
        // sign-in attempt has been rejected.
        await logout();
        setError(
          'This account does not have faculty reviewer access. Sign in through the student portal or contact an administrator.'
        );
        return;
      }

      navigate(portal === 'reviewer' ? '/reviewer' : '/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon"><GraduationCap size={27} /></div>
          <h1>RSU Lecture Hub</h1>
          <p>Verified lecture information for the RSU community.</p>
        </div>

        <div className="login-campus-banner" aria-label="Rivers State University campus">
          <div className="login-campus-banner__mark"><Building2 size={24} /></div>
          <span>RIVERS STATE UNIVERSITY</span>
          <strong>Stay informed. Stay on schedule.</strong>
        </div>

        <div className="login-heading">
          <h2>Welcome back</h2>
          <p>Sign in to continue to your portal.</p>
        </div>

        <div className="login-role-switch" role="group" aria-label="Choose portal">
          <button type="button" className={portal === 'student' ? 'is-active' : ''} onClick={() => setPortal('student')}>
            <GraduationCap size={15} /> Student Portal
          </button>
          <button type="button" className={portal === 'reviewer' ? 'is-active' : ''} onClick={() => setPortal('reviewer')}>
            <Building2 size={15} /> Faculty Reviewer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error" role="alert">{error}</div>}

          <Input
            label="University email"
            type="email"
            placeholder="you@student.rsu.edu.ng"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            leftIcon={<Mail size={18} />}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            leftIcon={<Lock size={18} />}
            required
          />

          <div className="login-options">
            <span>Secure university account sign-in</span>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Sign in <ArrowRight size={16} />
          </Button>
        </form>

        <div className="login-footer">
          New here? <Link to="/register">Create account</Link>
        </div>
        <p className="login-footnote">Portal access is determined by your verified university account role. <Link to="/access-guide">Learn about roles</Link></p>
        <p className="login-footnote"><Link to="/welcome">Back to portal overview</Link></p>
      </div>
    </div>
  );
};

export default LoginPage;
