import { useState, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import GameUI from './components/GameUI';

const DEFAULT_UI = {
  phase: 'idle',
  currentWave: 0,
  gold: 200,
  lives: 20,
  selectedTowerType: null,
  selectedTower: null,
};

export default function App() {
  const [uiState, setUiState] = useState(DEFAULT_UI);
  const canvasRef = useRef(null);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <GameCanvas
          ref={canvasRef}
          onStateChange={setUiState}
        />
      </div>
      <GameUI
        uiState={uiState}
        onLaunchWave={() => canvasRef.current?.launchWave()}
        onSelectTower={(type) => canvasRef.current?.selectTowerType(type)}
        onSellTower={(id) => canvasRef.current?.sellTower(id)}
        onUpgradeTower={(id) => canvasRef.current?.upgradeTower(id)}
      />
    </div>
  );
}
