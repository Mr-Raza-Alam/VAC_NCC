import React from 'react';

const FinalScoreCardModal = ({ isOpen, onClose, studentData, summary }) => {
  if (!isOpen || !summary) return null;

  const isQualified = summary.status === 'Qualified';
  const isTop3 = summary.category === 'Topper' || summary.category === '1st Runner-Up' || summary.category === '2nd Runner-Up';

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px', backdropFilter: 'blur(4px)' }}>
      <div id="print-final-scorecard" style={{ backgroundColor: '#ffffff', borderRadius: '12px', width: '100%', maxWidth: '580px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
        
        {/* Header */}
        <div style={{ backgroundColor: '#1e3a8a', color: '#ffffff', padding: '22px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: '700' }}>Final Score Card</h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#bfdbfe' }}>
              VAC NCC Portal — Assam University Silchar
            </p>
          </div>
          <button
            className="no-print"
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#ffffff', width: '32px', height: '32px', borderRadius: '50%', fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '24px 28px' }}>
          {/* Student Details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '20px', fontSize: '0.92rem', color: '#334155' }}>
            <div><strong>Name:</strong> {studentData?.name || 'N/A'}</div>
            <div><strong>Roll No.:</strong> {studentData?.vac_rollNo || 'N/A'}</div>
            <div><strong>Department:</strong> {studentData?.department || 'N/A'}</div>
            <div><strong>Cut-off Mark:</strong> {summary.cutoff} / 50</div>
          </div>

          {/* Score Breakdown Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', fontSize: '0.95rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569' }}>Assessment Component</th>
                <th style={{ padding: '10px 14px', textAlign: 'right', color: '#475569' }}>Marks Obtained</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '11px 14px', color: '#1e293b' }}>Internal Written Score (Best 2 of 3)</td>
                <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: '600', color: '#0f172a' }}>{summary.intScore} / 15</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '11px 14px', color: '#1e293b' }}>Continuous Assessment (CA)</td>
                <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: '600', color: '#0f172a' }}>{summary.caScore} / 15</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '11px 14px', color: '#1e293b' }}>Practical Assessment</td>
                <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: '600', color: '#0f172a' }}>{summary.pracScore} / 20</td>
              </tr>
              <tr style={{ backgroundColor: '#eff6ff' }}>
                <td style={{ padding: '13px 14px', fontWeight: '700', color: '#1e3a8a', fontSize: '1.05rem' }}>Grand Total (Internal Evaluation)</td>
                <td style={{ padding: '13px 14px', textAlign: 'right', fontWeight: '800', color: '#1e3a8a', fontSize: '1.1rem' }}>{summary.total} / 50</td>
              </tr>
            </tbody>
          </table>

          {/* Status & Category Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 18px',
            borderRadius: '8px',
            backgroundColor: isQualified ? '#f0fdf4' : '#fffbeb',
            border: `1px solid ${isQualified ? '#bbf7d0' : '#fde68a'}`
          }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: '#64748b', display: 'block', fontWeight: '600', textTransform: 'uppercase' }}>Result Status</span>
              <span style={{ fontSize: '1.1rem', fontWeight: '800', color: isQualified ? '#16a34a' : '#b45309' }}>
                {summary.status}
              </span>
            </div>
            {isTop3 && (
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.82rem', color: '#64748b', display: 'block', fontWeight: '600', textTransform: 'uppercase' }}>Merit Position</span>
                <span style={{ display: 'inline-block', marginTop: '2px', padding: '4px 12px', borderRadius: '16px', backgroundColor: '#fef3c7', color: '#92400e', fontWeight: '700', fontSize: '0.92rem', border: '1px solid #fcd34d' }}>
                  {summary.category}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
            <button
              onClick={() => window.print()}
              style={{ backgroundColor: '#10b981', color: 'white', border: 'none', padding: '9px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              style={{ backgroundColor: '#e2e8f0', color: '#334155', border: 'none', padding: '9px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          #print-final-scorecard, #print-final-scorecard * { visibility: visible; }
          #print-final-scorecard { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; }
          .no-print { display: none !important; }
        }
      `}} />
    </div>
  );
};

export default FinalScoreCardModal;
