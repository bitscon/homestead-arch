import { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';

const TIMEOUT_DURATION = 15 * 60 * 1000; // 15 minutes
const WARNING_DURATION = 13 * 60 * 1000; // 2 minutes before timeout

export function useInactivityTimeout() {
  const [showWarning, setShowWarning] = useState(false);

  // Logout function
  const handleLogout = useCallback(() => {
    User.logout().then(() => {
      // Redirect to login with reason
      window.location.href = `${window.location.origin}?reason=inactivity`;
    });
  }, []);

  // Timer reset function
  const resetTimers = useCallback(() => {
    setShowWarning(false);
    
    // Clear existing timers
    if (window.warningTimer) clearTimeout(window.warningTimer);
    if (window.logoutTimer) clearTimeout(window.logoutTimer);

    // Set new timers
    window.warningTimer = setTimeout(() => {
      setShowWarning(true);
    }, WARNING_DURATION);

    window.logoutTimer = setTimeout(handleLogout, TIMEOUT_DURATION);
  }, [handleLogout]);

  // Event handler to reset timers
  const handleUserActivity = useCallback(() => {
    resetTimers();
  }, [resetTimers]);

  // Setup event listeners on mount
  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    
    // Initialize timers on mount
    resetTimers();

    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, handleUserActivity);
    });

    // Cleanup on unmount
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleUserActivity);
      });
      clearTimeout(window.warningTimer);
      clearTimeout(window.logoutTimer);
    };
  }, [handleUserActivity, resetTimers]);

  // Function for the "Continue Session" button
  const continueSession = useCallback(() => {
    setShowWarning(false);
    resetTimers();
  }, [resetTimers]);

  return { showWarning, continueSession };
}