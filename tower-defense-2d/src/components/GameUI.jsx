import { TOWER_DEFS } from '../constants';
import { WAVES } from '../data/waves';

export default function GameUI({ uiState, onLaunchWave, onSelectTower, onSellTower, onUpgradeTower }) {
  const { phase, currentWave, gold, lives, selectedTowerType, selectedTower } = uiState;

  const canLaunch = (phase === 'idle' || phase === 'between') && currentWave < WAVES.length;
  const nextWave = currentWave + 1;

  return (
    <div style={styles.root}>
      {/* Top bar */}
      <div style={styles.topBar}>
        {/* Resources */}
        <div style={styles.resources}>
          <span style={styles.resource}>
            <span style={styles.icon}>💰</span>
            <span style={styles.resourceValue}>{gold}</span>
          </span>
          <span style={styles.resource}>
            <span style={styles.icon}>❤️</span>
            <span style={styles.resourceValue}>{lives}</span>
          </span>
          <span style={styles.resource}>
            <span style={styles.icon}>🌊</span>
            <span style={styles.resourceValue}>
              {currentWave}/{WAVES.length}
            </span>
          </span>
        </div>

        {/* Tower selector */}
        <div style={styles.towerRow}>
          {Object.values(TOWER_DEFS).map(def => (
            <button
              key={def.type}
              style={{
                ...styles.towerBtn,
                ...(selectedTowerType === def.type ? styles.towerBtnActive : {}),
                ...(gold < def.cost ? styles.towerBtnDisabled : {}),
              }}
              onClick={() => onSelectTower(def.type)}
            >
              <span style={styles.towerName}>{def.label}</span>
              <span style={styles.towerCost}>💰 {def.cost}</span>
              <span style={styles.towerStats}>
                ⚔️{def.damage} 🎯{def.range} ⚡{def.fireRate}/s
              </span>
            </button>
          ))}
        </div>

        {/* Wave button */}
        <button
          style={{
            ...styles.waveBtn,
            ...(canLaunch ? {} : styles.waveBtnDisabled),
          }}
          onClick={onLaunchWave}
          disabled={!canLaunch}
        >
          {phase === 'wave'
            ? `Wave ${currentWave} en cours...`
            : phase === 'between'
            ? `Prochaine vague bientôt...`
            : phase === 'victory' || phase === 'defeat'
            ? '—'
            : `▶ Lancer vague ${nextWave}`}
        </button>
      </div>

      {/* Tower inspector panel */}
      {selectedTower && (() => {
        const upgradeCost = selectedTower.cost * selectedTower.level;
        const canUpgrade = gold >= upgradeCost;
        return (
          <div style={styles.inspector}>
            <div style={styles.inspectorHeader}>
              <h3 style={styles.inspectorTitle}>
                {TOWER_DEFS[selectedTower.type].label}
              </h3>
              <span style={styles.badgeLvl}>Niv. {selectedTower.level}</span>
            </div>
            <div style={styles.inspectorStats}>
              <div>⚔️ Dégâts : {selectedTower.damage}</div>
              <div>🎯 Portée : {selectedTower.range}</div>
              <div>⚡ Cadence : {selectedTower.fireRate}/s</div>
              {TOWER_DEFS[selectedTower.type].isAoe && (
                <div>💥 Zone : rayon {TOWER_DEFS[selectedTower.type].aoeRadius}</div>
              )}
            </div>
            <div style={styles.upgradePreview}>
              Niv. {selectedTower.level + 1} → ⚔️ {selectedTower.damage * 2} (×2)
            </div>
            <button
              style={{
                ...styles.upgradeBtn,
                ...(!canUpgrade ? styles.upgradeBtnDisabled : {}),
              }}
              onClick={() => canUpgrade && onUpgradeTower(selectedTower.id)}
              disabled={!canUpgrade}
            >
              Améliorer → Niv. {selectedTower.level + 1} — {upgradeCost} 💰
            </button>
            <button
              style={styles.sellBtn}
              onClick={() => onSellTower(selectedTower.id)}
            >
              Vendre (+{Math.floor(selectedTower.cost * 0.5)} 💰)
            </button>
          </div>
        );
      })()}

      {/* Phase overlay */}
      {(phase === 'victory' || phase === 'defeat') && (
        <div style={styles.overlay}>
          <div style={styles.overlayCard}>
            {phase === 'victory' ? (
              <>
                <div style={styles.overlayEmoji}>🏆</div>
                <h1 style={styles.overlayTitle}>Victoire !</h1>
                <p style={styles.overlayMsg}>Toutes les vagues repoussées !</p>
              </>
            ) : (
              <>
                <div style={styles.overlayEmoji}>💀</div>
                <h1 style={{ ...styles.overlayTitle, color: '#EF4444' }}>Défaite</h1>
                <p style={styles.overlayMsg}>Vos défenses ont été franchies.</p>
              </>
            )}
            <button style={styles.restartBtn} onClick={() => window.location.reload()}>
              Rejouer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    fontFamily: 'system-ui, sans-serif',
    color: '#F8FAFC',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '70px',
    background: 'rgba(15, 23, 42, 0.88)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '0 16px',
    pointerEvents: 'auto',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    flexWrap: 'wrap',
  },
  resources: {
    display: 'flex',
    gap: '20px',
    minWidth: '160px',
  },
  resource: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '15px',
    fontWeight: 600,
  },
  icon: { fontSize: '16px' },
  resourceValue: { fontSize: '18px', fontWeight: 700 },
  towerRow: {
    display: 'flex',
    gap: '8px',
    flex: 1,
  },
  towerBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1px',
    padding: '4px 12px',
    background: '#1E3A5F',
    border: '1.5px solid #3B82F6',
    borderRadius: '6px',
    color: '#F8FAFC',
    cursor: 'pointer',
    minWidth: '90px',
    transition: 'background 0.15s',
  },
  towerBtnActive: {
    background: '#2563EB',
    boxShadow: '0 0 0 2px #93C5FD',
  },
  towerBtnDisabled: {
    opacity: 0.45,
    cursor: 'not-allowed',
  },
  towerName: { fontSize: '13px', fontWeight: 700 },
  towerCost: { fontSize: '12px', color: '#FDE047' },
  towerStats: { fontSize: '10px', color: '#94A3B8', whiteSpace: 'nowrap' },
  waveBtn: {
    padding: '8px 18px',
    background: '#16A34A',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'background 0.15s',
  },
  waveBtnDisabled: {
    background: '#374151',
    cursor: 'not-allowed',
    opacity: 0.6,
  },
  inspector: {
    position: 'absolute',
    bottom: '16px',
    right: '16px',
    background: 'rgba(15, 23, 42, 0.92)',
    border: '1px solid #3B82F6',
    borderRadius: '8px',
    padding: '12px 16px',
    pointerEvents: 'auto',
    minWidth: '160px',
  },
  inspectorHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '8px',
  },
  inspectorTitle: {
    margin: 0,
    fontSize: '15px',
    fontWeight: 700,
    color: '#60A5FA',
  },
  badgeLvl: {
    fontSize: '11px',
    fontWeight: 700,
    background: '#1E3A5F',
    border: '1px solid #3B82F6',
    borderRadius: '4px',
    padding: '2px 6px',
    color: '#93C5FD',
  },
  badgeMax: {
    fontSize: '11px',
    fontWeight: 700,
    background: '#422006',
    border: '1px solid #F59E0B',
    borderRadius: '4px',
    padding: '2px 6px',
    color: '#FDE047',
  },
  inspectorStats: {
    fontSize: '13px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginBottom: '8px',
  },
  upgradePreview: {
    fontSize: '11px',
    color: '#86EFAC',
    background: 'rgba(34,197,94,0.1)',
    border: '1px solid rgba(34,197,94,0.3)',
    borderRadius: '4px',
    padding: '4px 6px',
    marginBottom: '6px',
  },
  upgradeBtn: {
    width: '100%',
    padding: '6px 0',
    background: '#D97706',
    border: 'none',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    marginBottom: '6px',
  },
  upgradeBtnDisabled: {
    background: '#374151',
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  sellBtn: {
    width: '100%',
    padding: '6px 0',
    background: '#7C3AED',
    border: 'none',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0,0,0,0.55)',
    pointerEvents: 'auto',
  },
  overlayCard: {
    background: 'rgba(15, 23, 42, 0.96)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '16px',
    padding: '40px 56px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  overlayEmoji: { fontSize: '56px' },
  overlayTitle: { margin: 0, fontSize: '36px', color: '#FDE047' },
  overlayMsg: { margin: 0, fontSize: '16px', color: '#94A3B8' },
  restartBtn: {
    marginTop: '8px',
    padding: '10px 32px',
    background: '#2563EB',
    border: 'none',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
