import { useState, useMemo, useEffect, useRef } from 'react';
import { Users, Plus, Trash2, X, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import styles from './ManageHostsModal.module.css';

export function ManageHostsModal({ isOpen, onClose, hosts = [], addHost, deleteHost, games = [] }) {
  const [newHostName, setNewHostName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmDeleteHost, setConfirmDeleteHost] = useState(null);
  const inputRef = useRef(null);

  // Map of host name -> number of games recorded
  const gamesCountByHost = useMemo(() => {
    const counts = {};
    (games || []).forEach(g => {
      if (g.host) {
        counts[g.host] = (counts[g.host] || 0) + 1;
      }
    });
    return counts;
  }, [games]);

  // Focus input and handle Escape key
  useEffect(() => {
    inputRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const handleAddHost = async (e) => {
    e.preventDefault();
    const trimmed = newHostName.trim();
    if (!trimmed) {
      setErrorMsg('Please enter a host name.');
      return;
    }

    if (hosts.some(h => h.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMsg(`"${trimmed}" is already in your host list.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    const res = await addHost(trimmed);
    setIsSubmitting(false);

    if (res?.error) {
      setErrorMsg(res.error.message || 'Failed to add host. Please try again.');
    } else {
      setSuccessMsg(`Host "${trimmed}" added!`);
      setNewHostName('');
      setTimeout(() => setSuccessMsg(''), 3000);
      inputRef.current?.focus();
    }
  };

  const handleDelete = async (host) => {
    const gameCount = gamesCountByHost[host] || 0;
    if (gameCount > 0) {
      setErrorMsg(`Cannot delete "${host}" because ${gameCount} game${gameCount > 1 ? 's are' : ' is'} recorded with this host.`);
      setConfirmDeleteHost(null);
      return;
    }

    setErrorMsg('');
    const res = await deleteHost(host);
    if (res?.error) {
      setErrorMsg(res.error.message || `Failed to delete "${host}".`);
    } else {
      setSuccessMsg(`"${host}" removed.`);
      setTimeout(() => setSuccessMsg(''), 2500);
    }
    setConfirmDeleteHost(null);
  };

  const filteredHosts = hosts.filter(h => 
    h.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <div 
      className={styles.backdrop} 
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div 
        className={styles.modal} 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="manage-hosts-title"
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <div className={styles.titleIcon}>
              <Users size={20} />
            </div>
            <div>
              <h2 id="manage-hosts-title" className={styles.title}>Manage Hosts</h2>
            </div>
            <span className={styles.badge}>{hosts.length}</span>
          </div>
          <button 
            type="button" 
            className={styles.closeBtn} 
            onClick={onClose} 
            title="Close"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className={styles.body}>
          {/* Add New Host */}
          <div className={styles.addSection}>
            <div className={styles.addSectionTitle}>
              <Plus size={16} />
              <span>Add New Host</span>
            </div>
            <form onSubmit={handleAddHost} className={styles.form}>
              <input
                ref={inputRef}
                type="text"
                className={styles.input}
                placeholder="e.g., Home Game, Bellagio, Dave"
                value={newHostName}
                onChange={(e) => {
                  setNewHostName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                disabled={isSubmitting}
                maxLength={50}
              />
              <button 
                type="submit" 
                className={styles.submitBtn} 
                disabled={isSubmitting || !newHostName.trim()}
              >
                <Plus size={16} />
                <span>Add Host</span>
              </button>
            </form>

            {errorMsg && (
              <div className={styles.errorAlert} role="alert">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className={styles.successAlert} role="status">
                <CheckCircle2 size={16} />
                <span>{successMsg}</span>
              </div>
            )}
          </div>

          {/* Existing Hosts List */}
          <div className={styles.listSection}>
            <div className={styles.listHeader}>
              <span className={styles.listTitle}>All Hosts</span>
              {hosts.length > 4 && (
                <div className={styles.searchBox}>
                  <Search size={14} className={styles.searchIcon} />
                  <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="Search hosts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              )}
            </div>

            {filteredHosts.length === 0 ? (
              <div className={styles.emptyState}>
                {searchQuery 
                  ? `No hosts matching "${searchQuery}"`
                  : 'No hosts added yet. Add your first host above!'}
              </div>
            ) : (
              <div className={styles.hostList}>
                {filteredHosts.map((h) => {
                  const gameCount = gamesCountByHost[h] || 0;
                  const isConfirming = confirmDeleteHost === h;

                  return (
                    <div key={h} className={styles.hostItem}>
                      <div className={styles.hostItemLeft}>
                        <div className={styles.hostAvatar}>
                          {h.charAt(0)}
                        </div>
                        <span className={styles.hostName}>{h}</span>
                      </div>

                      <div className={styles.hostItemRight}>
                        <span className={styles.gameCountBadge} title={`${gameCount} recorded sessions`}>
                          {gameCount} {gameCount === 1 ? 'game' : 'games'}
                        </span>

                        {isConfirming ? (
                          <div className={styles.deleteConfirmRow}>
                            <button
                              type="button"
                              className={styles.confirmDeleteBtn}
                              onClick={() => handleDelete(h)}
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              className={styles.cancelDeleteBtn}
                              onClick={() => setConfirmDeleteHost(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => {
                              if (gameCount > 0) {
                                setErrorMsg(`Cannot delete "${h}" because ${gameCount} game${gameCount > 1 ? 's are' : ' is'} recorded for them.`);
                              } else {
                                setErrorMsg('');
                                setConfirmDeleteHost(h);
                              }
                            }}
                            title={gameCount > 0 ? `Used in ${gameCount} games (cannot delete)` : `Delete ${h}`}
                            aria-label={`Delete ${h}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button type="button" className={styles.doneBtn} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
