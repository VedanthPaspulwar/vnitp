import React, { useState, useEffect } from 'react';
import { Shield, Eye, EyeOff, ArrowLeft, Lock, User, Fingerprint, Radio } from 'lucide-react';
import { UserRole, ROLE_CONFIGS } from '../../types/authTypes';
import { useAuth } from '../../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Floating particles state
  const [particles] = useState(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 20 + 10,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.3 + 0.1,
    }))
  );

  const handleRoleSelect = (role: UserRole) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setSelectedRole(role);
      setUsername('');
      setPassword('');
      setError('');
      setIsTransitioning(false);
    }, 300);
  };

  const handleBack = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setSelectedRole(null);
      setUsername('');
      setPassword('');
      setError('');
      setIsTransitioning(false);
    }, 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || !username.trim() || !password.trim()) return;

    setIsLoading(true);
    setError('');

    // Simulate network delay for premium feel
    await new Promise((r) => setTimeout(r, 800));

    const result = login(username.trim(), password.trim(), selectedRole);

    if (!result.success) {
      setError(result.error || 'Login failed');
      setIsShaking(true);
      setIsLoading(false);
      setTimeout(() => setIsShaking(false), 600);
    }
    // If success, AuthContext updates and App re-renders
  };

  const roleConfig = selectedRole ? ROLE_CONFIGS[selectedRole] : null;

  return (
    <div className="login-page-root">
      {/* Animated gradient background */}
      <div className="login-bg-gradient" />
      
      {/* Grid overlay */}
      <div className="login-grid-overlay" />

      {/* Floating particles */}
      <div className="login-particles">
        {particles.map((p) => (
          <div
            key={p.id}
            className="login-particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className={`login-content ${isTransitioning ? 'login-fade-out' : 'login-fade-in'}`}>
        {/* Header branding */}
        <div className="login-header">
          <div className="login-shield-container">
            <Shield size={36} className="login-shield-icon" />
            <div className="login-shield-pulse" />
          </div>
          <h1 className="login-title">Nagpur Traffic AI</h1>
          <p className="login-subtitle">Command Center • Intelligent Deployment System</p>
          <div className="login-status-bar">
            <Radio size={10} className="login-status-dot" />
            <span>System Online • Secured Access</span>
          </div>
        </div>

        {/* Role Selection or Login Form */}
        {!selectedRole ? (
          <div className="login-roles-container">
            <h2 className="login-roles-title">Select Your Access Level</h2>
            <div className="login-roles-grid">
              {(Object.keys(ROLE_CONFIGS) as UserRole[]).map((role) => {
                const config = ROLE_CONFIGS[role];
                return (
                  <button
                    key={role}
                    className="login-role-card"
                    onClick={() => handleRoleSelect(role)}
                    style={{ '--accent': config.accentColor } as React.CSSProperties}
                  >
                    <div className="login-role-icon-wrap" style={{ background: config.accentGradient }}>
                      <span className="login-role-emoji">{config.icon}</span>
                    </div>
                    <h3 className="login-role-label">{config.label}</h3>
                    <p className="login-role-desc">{config.description}</p>
                    <div className="login-role-arrow">
                      <ArrowLeft size={14} style={{ transform: 'rotate(180deg)' }} />
                      <span>Login</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={`login-form-container ${isShaking ? 'login-shake' : ''}`}>
            <button className="login-back-btn" onClick={handleBack}>
              <ArrowLeft size={16} />
              <span>Back to roles</span>
            </button>

            <div className="login-form-header">
              <div className="login-form-role-badge" style={{ background: roleConfig?.accentGradient }}>
                <span>{roleConfig?.icon}</span>
              </div>
              <h2 className="login-form-title" style={{ color: roleConfig?.accentColor }}>
                {roleConfig?.label} Login
              </h2>
              <p className="login-form-subtitle">Enter your credentials to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="login-input-group">
                <label className="login-label">
                  <User size={14} />
                  <span>Username</span>
                </label>
                <div className="login-input-wrap" style={{ '--accent': roleConfig?.accentColor } as React.CSSProperties}>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError(''); }}
                    placeholder={`Enter ${selectedRole} username`}
                    className="login-input"
                    autoFocus
                    autoComplete="off"
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label className="login-label">
                  <Lock size={14} />
                  <span>Password</span>
                </label>
                <div className="login-input-wrap" style={{ '--accent': roleConfig?.accentColor } as React.CSSProperties}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    placeholder="Enter password"
                    className="login-input"
                  />
                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="login-error">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="login-submit-btn"
                style={{ background: roleConfig?.accentGradient }}
                disabled={isLoading || !username.trim() || !password.trim()}
              >
                {isLoading ? (
                  <div className="login-spinner" />
                ) : (
                  <>
                    <Fingerprint size={18} />
                    <span>Authenticate & Enter</span>
                  </>
                )}
              </button>

              <div className="login-hint">
                <span className="login-hint-label">Demo Credentials:</span>
                <code className="login-hint-code">{selectedRole} / {
                  selectedRole === 'commissioner' ? 'nagpur@2024' :
                  selectedRole === 'inspector' ? 'traffic@2024' : 'user@2024'
                }</code>
              </div>
            </form>
          </div>
        )}

        {/* Footer */}
        <div className="login-footer">
          <p>© 2024 Nagpur City Traffic Police • AI-Powered Command System</p>
          <p>Developed for Smart City Hackathon</p>
        </div>
      </div>
    </div>
  );
};
