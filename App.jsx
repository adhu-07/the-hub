import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  MdShare,
  MdPerson,
  MdGroups,
  MdClose,
  MdCheck,
  MdLogout,
  MdLightbulbOutline,
  MdContentCopy
} from 'react-icons/md';

// --- Supabase Client Setup ---
// IMPORTANT: Replace with your Supabase project URL and public key.
// You can find these in your Supabase dashboard under Settings > API.
const supabaseUrl = 'https://your-supabase-url.supabase.co';
const supabaseKey = 'your-supabase-anon-key';

// This is where we create our Supabase client instance.
const supabase = createClient(supabaseUrl, supabaseKey);

// --- App Components ---

// Component for the authentication screen (login/signup)
const Auth = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState('');

  const handleAuth = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    if (isSignUp) {
      // Sign-up process
      if (!referralCode) {
        setMessage('Please enter a referral code to sign up.');
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { referral_code: referralCode }
          }
        });
        if (error) throw error;
        setMessage('Check your email for the verification link!');
        onLogin(data.user);
      } catch (error) {
        setMessage(error.message);
      }
    } else {
      // Login process
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onLogin(data.user);
      } catch (error) {
        setMessage(error.message);
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white text-black p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-gray-50 rounded-xl shadow-lg border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-500">
          Welcome to The Hub
        </h2>
        <p className="text-center text-gray-600">
          {isSignUp ? 'Create your account' : 'Sign in to continue'}
        </p>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-light-blue focus:border-light-blue transition"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-light-blue focus:border-light-blue transition"
            />
          </div>
          {isSignUp && (
            <div>
              <label className="text-sm font-medium text-gray-700">Referral Code</label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                required
                className="mt-1 block w-full px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-light-blue focus:border-light-blue transition"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 px-4 rounded-md text-white font-bold transition-colors ${
              loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'
            }`}
          >
            {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        {message && (
          <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-md text-center">
            {message}
          </div>
        )}

        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="w-full text-center text-sm font-medium text-blue-500 hover:underline transition"
        >
          {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
};

// Component for the profile swiping feature
const SwipingPage = ({ user }) => {
  const [profiles, setProfiles] = useState([]);
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user.id) // Don't show the current user's profile
        .limit(10);
      if (error) throw error;
      setProfiles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleSwipe = async (isMatch) => {
    setCurrentProfileIndex(prevIndex => prevIndex + 1);

    if (isMatch) {
      // In a real app, you'd insert a match record and trigger a notification.
      console.log(`Matched with profile ${profiles[currentProfileIndex].id}`);
    }

    if (currentProfileIndex >= profiles.length - 1) {
      setLoading(true);
      fetchProfiles();
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-white">Loading profiles...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen bg-white text-red-500">Error: {error}</div>;
  }

  if (profiles.length === 0) {
    return <div className="flex items-center justify-center min-h-screen bg-white">No new users to show! Check back later.</div>;
  }

  const currentProfile = profiles[currentProfileIndex];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-4">
      <div className="w-full max-w-sm bg-gray-50 rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Profile Card */}
        <div className="p-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
              <MdPerson size={40} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-black">{currentProfile.full_name || 'Anonymous User'}</h3>
              <p className="text-sm text-gray-500">{currentProfile.major || 'Major not specified'}</p>
            </div>
          </div>
          <p className="mt-4 text-gray-700">{currentProfile.bio || 'Bio not yet added.'}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-8 mt-8">
        <button
          onClick={() => handleSwipe(false)}
          className="p-4 bg-white text-gray-400 border border-gray-300 rounded-full shadow-md transition-transform transform hover:scale-110 active:scale-95"
          aria-label="Pass"
        >
          <MdClose size={32} />
        </button>
        <button
          onClick={() => handleSwipe(true)}
          className="p-4 bg-blue-500 text-white border border-blue-500 rounded-full shadow-md transition-transform transform hover:scale-110 active:scale-95"
          aria-label="Like"
        >
          <MdCheck size={32} />
        </button>
      </div>
    </div>
  );
};

// Component for the referrals page
const ReferralPage = ({ user, userData }) => {
  const [message, setMessage] = useState('');

  const handleCopyCode = () => {
    if (userData?.referral_code) {
      navigator.clipboard.writeText(userData.referral_code)
        .then(() => setMessage('Referral code copied!'))
        .catch(() => setMessage('Failed to copy. Please copy manually.'));
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'The Hub',
        text: `Join The Hub, the exclusive dating app for college students! Use my referral code to get verified: ${userData?.referral_code}`,
        url: window.location.origin,
      })
        .catch((error) => console.log('Error sharing:', error));
    } else {
      handleCopyCode();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white text-black p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-gray-50 rounded-xl shadow-lg border border-gray-200">
        <h2 className="text-2xl font-bold text-center text-black">My Referral Code</h2>
        <div className="p-4 bg-white border border-dashed border-light-blue rounded-md text-center text-2xl font-bold text-blue-500">
          {userData?.referral_code || 'Loading...'}
        </div>
        <div className="flex flex-col space-y-4">
          <button
            onClick={handleCopyCode}
            className="w-full py-2 px-4 rounded-md text-white font-bold bg-blue-500 hover:bg-blue-600 transition-colors"
          >
            <MdContentCopy className="inline-block mr-2" /> Copy Code
          </button>
          <button
            onClick={handleShare}
            className="w-full py-2 px-4 rounded-md text-white font-bold bg-light-blue hover:bg-blue-400 transition-colors"
          >
            <MdShare className="inline-block mr-2" /> Share App
          </button>
        </div>
        {message && <p className="text-center text-sm text-green-600">{message}</p>}
      </div>
    </div>
  );
};


// Component for unverified users
const UnverifiedPage = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-white p-4 text-center">
    <div className="w-full max-w-md p-8 space-y-6 bg-gray-50 rounded-xl shadow-lg border border-gray-200">
      <h2 className="text-3xl font-bold text-black">Account Not Verified</h2>
      <p className="text-gray-700">
        You need a valid referral code to access The Hub.
      </p>
      <p className="text-sm text-gray-500">
        Please contact a friend who is already a member for their code, or sign out and try again with a valid code.
      </p>
      <button
        onClick={() => supabase.auth.signOut()}
        className="mt-4 w-full py-2 px-4 rounded-md text-white font-bold bg-red-500 hover:bg-red-600 transition-colors"
      >
        Sign Out
      </button>
    </div>
  </div>
);

// Main App Component with routing logic
const App = () => {
  const [session, setSession] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('home');

  // Handle Supabase authentication state changes
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  // Fetch user data from Supabase
  useEffect(() => {
    const fetchUserData = async () => {
      if (session) {
        setLoading(true);
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (error && error.message.includes('null value in column')) {
          // New user, create a profile row
          await createProfile(session.user);
        } else if (error) {
          console.error('Error fetching user data:', error);
          setUserData(null);
        } else {
          setUserData(data);
        }
        setLoading(false);
      } else {
        setUserData(null);
      }
    };
    fetchUserData();
  }, [session]);

  const generateReferralCode = () => {
    // A simple, unique code generator
    return Math.random().toString(36).substring(2, 11).toUpperCase();
  };

  const createProfile = async (user) => {
    const userReferralCode = generateReferralCode();
    const { data: userDataFromSignUp } = await supabase.auth.getUser();
    const referredBy = userDataFromSignUp?.user.user_metadata.referral_code;

    // Check if the referred-by code is the first user's code
    const isFirstUser = referredBy === '123456789';

    // Verify if the referral code exists in the database
    let isVerified = false;
    if (isFirstUser) {
      isVerified = true;
    } else {
      const { data: referrerData, error: referrerError } = await supabase
        .from('profiles')
        .select('id')
        .eq('referral_code', referredBy)
        .single();
      isVerified = referrerData && !referrerError;
    }

    const { data: newProfile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        full_name: user.email.split('@')[0], // Placeholder name
        referral_code: userReferralCode,
        is_verified: isVerified,
        referred_by: referredBy,
      })
      .select()
      .single();

    if (profileError) {
      console.error('Error creating user profile:', profileError);
      return;
    }

    setUserData(newProfile);
    
    // If a valid referrer, increment their referral count
    if (isVerified && referredBy !== '123456789') {
      const { data: referrerData } = await supabase
        .from('profiles')
        .select('id')
        .eq('referral_code', referredBy)
        .single();
      if(referrerData) {
        await supabase.rpc('increment_referral_count', { user_id: referrerData.id });
      }
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-white">
          <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-light-blue"></div>
        </div>
      );
    }
    if (!session) {
      return <Auth onLogin={setSession} />;
    }
    if (session && userData && !userData.is_verified) {
      return <UnverifiedPage />;
    }

    // Main App Navigation
    switch (currentPage) {
      case 'home':
        return <SwipingPage user={session.user} />;
      case 'referral':
        return <ReferralPage user={session.user} userData={userData} />;
      case 'profile':
        // Placeholder for a user profile edit page
        return (
          <div className="flex items-center justify-center min-h-screen bg-white text-black">
            <p>User Profile Page (Coming Soon)</p>
            <button
              onClick={() => supabase.auth.signOut()}
              className="mt-4 py-2 px-4 rounded-md text-white font-bold bg-red-500 hover:bg-red-600 transition-colors"
            >
              Sign Out
            </button>
          </div>
        );
      default:
        return <SwipingPage user={session.user} />;
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Navigation Bar */}
      {session && userData && userData.is_verified && (
        <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-10 p-2 shadow-lg">
          <ul className="flex justify-around items-center">
            <li>
              <button
                onClick={() => setCurrentPage('home')}
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${currentPage === 'home' ? 'text-blue-500 bg-blue-50' : 'text-gray-500 hover:text-blue-500'}`}
              >
                <MdGroups size={24} />
                <span className="text-xs mt-1">Discover</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('referral')}
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${currentPage === 'referral' ? 'text-blue-500 bg-blue-50' : 'text-gray-500 hover:text-blue-500'}`}
              >
                <MdLightbulbOutline size={24} />
                <span className="text-xs mt-1">Referral</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('profile')}
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${currentPage === 'profile' ? 'text-blue-500 bg-blue-50' : 'text-gray-500 hover:text-blue-500'}`}
              >
                <MdPerson size={24} />
                <span className="text-xs mt-1">Profile</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => supabase.auth.signOut()}
                className="flex flex-col items-center p-2 rounded-lg transition-colors text-red-500 hover:bg-red-50"
              >
                <MdLogout size={24} />
                <span className="text-xs mt-1">Sign Out</span>
              </button>
            </li>
          </ul>
        </nav>
      )}

      {renderContent()}
    </div>
  );
};

export default App;
