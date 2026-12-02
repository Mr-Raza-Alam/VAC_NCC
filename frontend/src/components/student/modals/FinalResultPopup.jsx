import React from 'react';

const CATEGORY_CONTENT = {
  'Topper': {
    badgeBg: '#fef3c7',
    badgeColor: '#92400e',
    borderColor: '#f59e0b',
    heading: 'Batch Topper (Rank 1)',
    quote: 'Consistent effort and discipline brought you here. Stay humble, stay curious, and keep setting a steady example for your fellow cadets.'
  },
  '1st Runner-Up': {
    badgeBg: '#e0f2fe',
    badgeColor: '#0369a1',
    borderColor: '#0284c7',
    heading: '1st Runner-Up (Rank 2)',
    quote: 'A strong and steady performance. Keep refining your skills with humility and focus — there is always more to learn and achieve.'
  },
  '2nd Runner-Up': {
    badgeBg: '#e0e7ff',
    badgeColor: '#3730a3',
    borderColor: '#4f46e5',
    heading: '2nd Runner-Up (Rank 3)',
    quote: 'Well-earned recognition for your dedication. Stay grounded, keep your momentum steady, and continue growing with discipline.'
  },
  'Qualified': {
    badgeBg: '#dcfce7',
    badgeColor: '#166534',
    borderColor: '#16a34a',
    heading: 'Qualified',
    quote: 'You have successfully cleared the internal evaluation. Keep building on your strengths and carry the same steady discipline forward.'
  },
  'Needs Improvement': {
    badgeBg: '#fff7ed',
    badgeColor: '#9a3412',
    borderColor: '#ea580c',
    heading: 'Needs Improvement',
    quote: 'One assessment never defines your potential. Review your score breakdown calmly, identify where to improve, and come back stronger.'
  }
};

const FinalResultPopup = ({ isOpen, summary, onClose, onViewScoreCard }) => {
  if (!isOpen || !summary) return null;

  const content = CATEGORY_CONTENT[summary.category] || CATEGORY_CONTENT['Qualified'];

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px', backdropFilter: 'blur(4px)' }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', width: '100%', maxWidth: '480px', padding: '28px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)', borderTop: `5px solid ${content.borderColor}`, textAlign: 'center' }}>
        
        <span style={{ display: 'inline-block', padding: '6px 16px', borderRadius: '20px', backgroundColor: content.badgeBg, color: content.badgeColor, fontWeight: '800', fontSize: '0.9rem', marginBottom: '14px' }}>
          {content.heading}
        </span>

        <h2 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '1.45rem', fontWeight: '700' }}>
          Final Internal Results Declared
        </h2>

        <p style={{ margin: '0 0 18px 0', color: '#475569', fontSize: '0.96rem', lineHeight: '1.6', fontStyle: 'italic' }}>
          "{content.quote}"
        </p>

        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px 16px', marginBottom: '22px', fontSize: '0.88rem', color: '#334155' }}>
          You can view your complete <strong>Final Score Card</strong> (Int-Score, CA, Practical &amp; Total out of 50) anytime from{' '}
          <strong>My Profile &rarr; Final Score Card</strong>.
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={onViewScoreCard}
            style={{ backgroundColor: '#1e3a8a', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.92rem' }}
          >
            View Final Score Card
          </button>
          <button
            onClick={onClose}
            style={{ backgroundColor: '#e2e8f0', color: '#334155', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '0.92rem' }}
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default FinalResultPopup;
