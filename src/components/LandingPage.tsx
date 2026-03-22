import React, { useState } from 'react';
import { Zap, Code, Rocket, Check, Shield, Globe, Cpu, Eye, Mail, Lock, User as UserIcon, X, Loader2 } from 'lucide-react';
import { registerWithEmail, loginWithEmail, updateProfile, loginWithGoogle } from '../firebase';

interface Props {
  onLogin: () => void;
}

const LandingPage: React.FC<Props> = ({ onLogin }) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (authMode === 'signup') {
        const userCredential = await registerWithEmail(email, password);
        if (displayName) {
          await updateProfile(userCredential.user, { displayName });
        }
      } else {
        await loginWithEmail(email, password);
      }
      setShowAuthModal(false);
    } catch (err: any) {
      let friendlyMessage = err.message || 'Authentication failed';
      
      if (err.code === 'auth/operation-not-allowed') {
        friendlyMessage = 'Email/Password authentication is not enabled. Please enable it in the Firebase Console under Authentication > Sign-in method.';
      } else if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = 'This email is already registered. Please login instead.';
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'Please enter a valid email address.';
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        friendlyMessage = 'Invalid email or password.';
      }
      
      setError(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      setShowAuthModal(false);
    } catch (err: any) {
      setError(err.message || 'Google login failed');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-zinc-100 selection:text-zinc-950">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-zinc-100 rounded-lg flex items-center justify-center">
                <Code size={20} className="text-zinc-950" />
              </div>
              <span className="text-xl font-bold italic serif tracking-tight">Atoms AI Studio</span>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                Login
              </button>
              <button 
                onClick={() => { setAuthMode('signup'); setShowAuthModal(true); }}
                className="px-4 py-2 bg-zinc-100 text-zinc-950 rounded-lg text-sm font-semibold hover:bg-zinc-200 transition-all"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 italic serif tracking-tight leading-tight">
            Build Full Apps <br /> with Natural Language.
          </h1>
          <p className="text-zinc-500 max-w-2xl mx-auto mb-10 text-lg font-mono uppercase tracking-widest">
            The next generation of AI-powered development. <br /> No code, just vision.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button 
              onClick={() => { setAuthMode('signup'); setShowAuthModal(true); }}
              className="px-8 py-4 bg-zinc-100 text-zinc-950 rounded-2xl font-bold text-lg hover:bg-zinc-200 transition-all shadow-2xl hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              <Rocket size={20} />
              Get Started for Free
            </button>
            <button className="px-8 py-4 bg-zinc-900 text-zinc-100 border border-zinc-800 rounded-2xl font-bold text-lg hover:bg-zinc-800 transition-all">
              View Showcase
            </button>
          </div>
        </div>
      </section>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-2 text-zinc-500 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold italic serif mb-2">
                {authMode === 'signup' ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-zinc-500 text-sm">
                {authMode === 'signup' ? 'Start building your vision today.' : 'Sign in to continue your projects.'}
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="space-y-4">
              {authMode === 'signup' && (
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-700 transition-all"
                    required={authMode === 'signup'}
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-700 transition-all"
                  required
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-700 transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-zinc-100 text-zinc-950 rounded-xl font-bold hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : (authMode === 'signup' ? 'Sign Up' : 'Login')}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-zinc-800" />
              <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-mono">Or continue with</span>
              <div className="flex-1 h-px bg-zinc-800" />
            </div>

            <button
              onClick={handleGoogleLogin}
              className="w-full py-3 bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-xl font-bold hover:bg-zinc-900 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </button>

            <p className="mt-8 text-center text-xs text-zinc-500">
              {authMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button 
                onClick={() => setAuthMode(authMode === 'signup' ? 'login' : 'signup')}
                className="text-zinc-100 hover:underline font-bold"
              >
                {authMode === 'signup' ? 'Login' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>
      )}

      {/* Features Section */}
      <section className="py-20 bg-zinc-900/50 border-y border-zinc-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700">
                <Zap size={24} className="text-zinc-100" />
              </div>
              <h3 className="text-xl font-bold italic serif">Instant Generation</h3>
              <p className="text-zinc-500 leading-relaxed">
                Describe your idea and watch it come to life in seconds. Our AI understands complex requirements and generates production-ready code.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700">
                <Eye size={24} className="text-zinc-100" />
              </div>
              <h3 className="text-xl font-bold italic serif">Live Preview</h3>
              <p className="text-zinc-500 leading-relaxed">
                See your changes in real-time. The integrated preview panel renders your application as it's being built, ensuring total accuracy.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700">
                <Code size={24} className="text-zinc-100" />
              </div>
              <h3 className="text-xl font-bold italic serif">Full Control</h3>
              <p className="text-zinc-500 leading-relaxed">
                Want to tweak the details? Switch to the code editor and manually modify any part of the generated application.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center italic serif">How It Works</h2>
          <div className="space-y-12">
            {[
              { step: "01", title: "Describe", desc: "Tell the AI what you want to build using natural language." },
              { step: "02", title: "Generate", desc: "Watch as the AI writes the code and sets up the architecture." },
              { step: "03", title: "Refine", desc: "Use the chat to request changes or edit the code directly." },
              { step: "04", title: "Deploy", desc: "Export your code or host it directly with one click." }
            ].map((item, i) => (
              <div key={i} className="flex gap-8 items-start">
                <span className="text-4xl font-bold text-zinc-800 font-mono">{item.step}</span>
                <div>
                  <h4 className="text-xl font-bold mb-2 italic serif">{item.title}</h4>
                  <p className="text-zinc-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-zinc-900/30 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center italic serif">Simple Pricing</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Free", price: "$0", features: ["5 Apps", "Standard AI", "Community Support"] },
              { name: "Pro", price: "$29", features: ["Unlimited Apps", "Advanced AI (Gemini 3.1 Pro)", "Priority Support", "Custom Domains"], popular: true },
              { name: "Enterprise", price: "Custom", features: ["SSO", "Dedicated Infrastructure", "SLA", "Team Collaboration"] }
            ].map((plan, i) => (
              <div key={i} className={`p-8 rounded-3xl border ${plan.popular ? 'border-zinc-100 bg-zinc-100 text-zinc-950' : 'border-zinc-800 bg-zinc-900/50 text-zinc-100'} flex flex-col`}>
                <h4 className="text-xl font-bold mb-2 italic serif">{plan.name}</h4>
                <div className="text-4xl font-bold mb-6">{plan.price}<span className="text-sm font-normal opacity-60">/mo</span></div>
                <ul className="space-y-4 mb-8 flex-1">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <Check size={16} />
                      {f}
                    </li>
                  ))}
                </ul>
                <button 
                  onClick={onLogin}
                  className={`w-full py-3 rounded-xl font-bold transition-all ${plan.popular ? 'bg-zinc-950 text-white hover:bg-zinc-800' : 'bg-zinc-800 text-white hover:bg-zinc-700'}`}
                >
                  Choose Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Code size={20} className="text-zinc-500" />
            <span className="text-zinc-500 font-bold italic serif">Atoms AI Studio</span>
          </div>
          <div className="flex gap-8 text-sm text-zinc-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
          </div>
          <p className="text-sm text-zinc-600">© 2026 Atoms AI Studio. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
