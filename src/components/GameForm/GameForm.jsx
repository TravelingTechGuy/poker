import { useState } from 'react';
import { format } from 'date-fns';
import { getProfit } from '../../utils';
import styles from './GameForm.module.css';

export function GameForm({ onSave, hosts = [], addHost, gameTypes, onManageHosts }) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [host, setHost] = useState('');
  const [type, setType] = useState('cash');
  const [newHost, setNewHost] = useState('');
  const [isAddingHost, setIsAddingHost] = useState(false);
  const [inlineHostError, setInlineHostError] = useState('');
  const [buyIns, setBuyIns] = useState(1);
  const [buyInAmount, setBuyInAmount] = useState(50);
  const [cashOutAmount, setCashOutAmount] = useState(0);

  const handleInlineAddHost = async () => {
    const trimmed = newHost.trim();
    if (!trimmed) {
      setInlineHostError('Host name cannot be empty');
      return;
    }
    const res = await addHost(trimmed);
    if (res?.error) {
      setInlineHostError(res.error.message || 'Error saving host');
    } else {
      setHost(trimmed);
      setNewHost('');
      setInlineHostError('');
      setIsAddingHost(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let finalHost = host || hosts[0] || '';
    if (isAddingHost && newHost.trim()) {
      finalHost = newHost.trim();
      await addHost(finalHost);
    }

    const game = {
      date,
      host: finalHost,
      type,
      buyIns: Number(buyIns),
      buyInAmount: Number(buyInAmount),
      cashOutAmount: Number(cashOutAmount),
    };

    onSave(game);
    
    // Reset form
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setType('cash');
    setBuyIns(1);
    setBuyInAmount(50);
    setCashOutAmount(0);
    setIsAddingHost(false);
    setNewHost('');
    setInlineHostError('');
  };

  const currentProfit = getProfit({ buyIns, buyInAmount, cashOutAmount });

  return (
    <div className={styles.gameFormCard}>
      <h2 className={styles.gameFormTitle}>Record a Game</h2>
      
      <form onSubmit={handleSubmit} className={styles.gameForm}>
        <div className={styles.gameFormGroup}>
          <label className={styles.gameFormLabel}>Date</label>
          <input 
            type="date" 
            className={styles.gameFormInput} 
            value={date} 
            onChange={e => setDate(e.target.value)}
            required
          />
        </div>

        <div className={styles.gameFormGroup}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className={styles.gameFormLabel}>Host</label>
            {onManageHosts && (
              <button 
                type="button" 
                onClick={onManageHosts}
                style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', textDecoration: 'underline' }}
              >
                Manage all hosts
              </button>
            )}
          </div>

          {!isAddingHost ? (
            <div className={styles.gameFormHostRow}>
              <select 
                className={styles.gameFormInput} 
                value={host || hosts[0] || ''} 
                onChange={e => setHost(e.target.value)}
                required
              >
                {hosts.length === 0 && (
                  <option value="" disabled>No hosts available — add one</option>
                )}
                {hosts.map(h => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
              <button 
                type="button" 
                className={styles.gameFormBtnOutline} 
                onClick={() => {
                  setInlineHostError('');
                  setIsAddingHost(true);
                }}
              >
                New
              </button>
            </div>
          ) : (
            <div>
              <div className={styles.gameFormHostRow}>
                <input 
                  type="text" 
                  className={styles.gameFormInput} 
                  placeholder="Enter new host name" 
                  value={newHost}
                  onChange={e => {
                    setNewHost(e.target.value);
                    if (inlineHostError) setInlineHostError('');
                  }}
                  autoFocus
                  required
                />
                <button 
                  type="button" 
                  className={styles.gameFormBtnPrimary} 
                  onClick={handleInlineAddHost}
                >
                  Add
                </button>
                <button 
                  type="button" 
                  className={styles.gameFormBtnOutline} 
                  onClick={() => {
                    setIsAddingHost(false);
                    setInlineHostError('');
                  }}
                >
                  Cancel
                </button>
              </div>
              {inlineHostError && (
                <div style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.35rem' }}>
                  {inlineHostError}
                </div>
              )}
            </div>
          )}
        </div>

        <div className={styles.gameFormGroup}>
          <label className={styles.gameFormLabel}>Game Type</label>
          <select 
            className={styles.gameFormInput} 
            value={type} 
            onChange={e => setType(e.target.value)}
            required
          >
            {gameTypes && gameTypes.map(t => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>

        <div className={styles.gameFormGrid}>
          <div className={styles.gameFormGridItem}>
            <label className={styles.gameFormLabel}>Buy-ins</label>
            <input 
              type="number" 
              className={styles.gameFormInput} 
              min="1" 
              step="1"
              value={buyIns} 
              onChange={e => setBuyIns(e.target.value)}
              required
            />
          </div>
          <div className={styles.gameFormGridItem}>
            <label className={styles.gameFormLabel}>Amount per Buy-in ($)</label>
            <input 
              type="number" 
              className={styles.gameFormInput} 
              min="0" 
              step="1"
              value={buyInAmount} 
              onChange={e => setBuyInAmount(e.target.value)}
              required
            />
          </div>
        </div>

        <div className={styles.gameFormGroup}>
          <label className={styles.gameFormLabel}>Cash Out Amount ($)</label>
          <input 
            type="number" 
            className={styles.gameFormInput} 
            min="0" 
            step="1"
            value={cashOutAmount} 
            onChange={e => setCashOutAmount(e.target.value)}
            required
          />
        </div>

        <div className={styles.gameFormEstimate}>
          <div className={styles.gameFormEstimateRow}>
            <span className={styles.gameFormEstimateLabel}>Estimated Net:</span>
            <span className={`${styles.gameFormEstimateValue} ${currentProfit >= 0 ? styles.gameFormEstimatePositive : styles.gameFormEstimateNegative}`}>
              {currentProfit >= 0 ? '+' : '-'}${Math.abs(currentProfit)}
            </span>
          </div>
        </div>

        <button type="submit" className={styles.gameFormSubmitBtn}>
          Save Game
        </button>
      </form>
    </div>
  );
}
