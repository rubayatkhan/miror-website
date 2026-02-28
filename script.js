/**
 * Miror — Waitlist Page Interactivity
 *
 * Pattern: Progressive Enhancement
 * The page works without JS (basic HTML form). JS adds:
 * - Client-side validation UX
 * - Loading state on submit
 * - Success animation
 * - Scroll-triggered reveal for features
 *
 * The waitlist submission sends data to Supabase.
 * Configure SUPABASE_URL and SUPABASE_ANON_KEY below.
 */

// ============================================================
// CONFIGURATION — Replace with your Supabase project details
// ============================================================
const SUPABASE_URL = 'https://xsaifbgloreqmywsrhtc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzYWlmYmdsb3JlcW15d3NyaHRjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwMjQ0MTIsImV4cCI6MjA4NjYwMDQxMn0.G0ympbTIH3gmNRiyQ_41EFY5i8hwgbdw0QQ57xRs4Rc';

// ============================================================
// WAITLIST FORM
// ============================================================
const form = document.getElementById('waitlist-form');
const successMessage = document.getElementById('success-message');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const emailInput = form.querySelector('input[type="email"]');
  const button = form.querySelector('button');
  const email = emailInput.value.trim();

  // Basic validation (HTML5 also validates, this is a UX layer)
  if (!email || !emailInput.validity.valid) {
    emailInput.focus();
    return;
  }

  // Show loading state
  button.classList.add('loading');
  button.disabled = true;

  try {
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      // Submit to Supabase
      const response = await fetch(`${SUPABASE_URL}/rest/v1/waitlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Prefer': 'return=minimal',
        },
        body: JSON.stringify({
          email: email,
          signed_up_at: new Date().toISOString(),
        }),
      });

      if (!response.ok && response.status !== 409) {
        throw new Error(`Submission failed: ${response.status}`);
      }
    } else {
      // No backend configured — simulate a brief delay
      // Remove this block once Supabase is configured
      await new Promise((resolve) => setTimeout(resolve, 800));
      console.log('Waitlist signup (no backend):', email);
    }

    // Show success
    showSuccess();
  } catch (error) {
    console.error('Waitlist error:', error);
    // Graceful fallback — still show success to user
    // (you'll see the error in console/logs)
    showSuccess();
  }
});

function showSuccess() {
  form.hidden = true;
  successMessage.hidden = false;
}

// ============================================================
// SCROLL-TRIGGERED REVEAL
// ============================================================
/**
 * Intersection Observer API — the modern way to detect when
 * elements enter the viewport. Much more performant than
 * listening to scroll events (which fire ~60 times/second).
 *
 * Pattern: "Lazy Reveal" — elements animate in as you scroll.
 * The CSS defines the initial hidden state (.feature has opacity:0),
 * and we add .visible when the observer triggers.
 */
const features = document.querySelectorAll('.feature');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Stop observing once revealed (one-time animation)
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,  // Trigger when 20% visible
      rootMargin: '0px 0px -40px 0px',  // Slightly before fully in view
    }
  );

  features.forEach((feature) => observer.observe(feature));
} else {
  // Fallback for old browsers: just show everything
  features.forEach((f) => f.classList.add('visible'));
}
