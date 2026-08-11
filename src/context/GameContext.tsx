import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { GameState, Player, GameResult } from '../types';

interface GameContextType {
  gameState: GameState;
  playerName: string;
  startNewGame: (name: string, betAmount: number) => void;
  setMultiplier: (value: number) => void;
  setGameStatus: (status: GameState['status']) => void;
  addPlayer: (player: Player) => void;
  cashOutPlayer: (playerId: string, multiplier: number) => void;
  crashGame: (crashPoint: number) => void;
  saveGameResult: (result: GameResult) => void;
  resetGame: () => void;
}

export const GameContext = createContext<GameContextType | undefined>(undefined);

const initialGameState: GameState = {
  players: [],
  multiplier: 1.0,
  status: 'waiting',
  currentRound: 1,
  startTime: 0,
  crashPoint: 2.5,
  playerBets: {},
  gameHistory: [],
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [playerName, setPlayerName] = useState('');

  const startNewGame = useCallback((name: string, betAmount: number) => {
    setPlayerName(name);
    const crashPoint = Math.floor(Math.random() * 100 + 100) / 100;

    setGameState((prev) => ({
      ...prev,
      players: [
        {
          id: 'player',
          name,
          coins: 1000,
          multiplier: 1.0,
          status: 'playing',
          betAmount,
          winnings: 0,
          isBot: false,
        },
      ],
      multiplier: 1.0,
      status: 'countdown',
      currentRound: prev.currentRound,
      startTime: Date.now(),
      crashPoint,
      playerBets: { player: betAmount },
      playerChoice: null,
    }));
  }, []);

  const addPlayer = useCallback((player: Player) => {
    setGameState((prev) => ({
      ...prev,
      players: [...prev.players, player],
    }));
  }, []);

  const setMultiplier = useCallback((value: number) => {
    setGameState((prev) => ({
      ...prev,
      multiplier: value,
      players: prev.players.map((p) => ({
        ...p,
        multiplier: value,
      })),
    }));
  }, []);

  const setGameStatus = useCallback((status: GameState['status']) => {
    setGameState((prev) => ({
      ...prev,
      status,
    }));
  }, []);

  const cashOutPlayer = useCallback((playerId: string, multiplier: number) => {
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === playerId
          ? {
              ...p,
              status: 'cashed_out',
              multiplier,
              winnings: p.betAmount * multiplier,
            }
          : p
      ),
    }));
  }, []);

  const crashGame = useCallback((crashPoint: number) => {
    setGameState((prev) => ({
      ...prev,
      crashPoint,
      status: 'ended',
      players: prev.players.map((p) => ({
        ...p,
        status:
          p.status === 'cashed_out'
            ? 'cashed_out'
            : 'crashed',
      })),
    }));
  }, []);

  const saveGameResult = useCallback((result: GameResult) => {
    setGameState((prev) => ({
      ...prev,
      gameHistory: [...prev.gameHistory, result],
    }));
  }, []);

  const resetGame = useCallback(() => {
    setGameState((prev) => ({
      ...initialGameState,
      currentRound: prev.currentRound + 1,
      gameHistory: prev.gameHistory,
    }));
  }, []);

  return (
    <GameContext.Provider
      value={{
        gameState,
        playerName,
        startNewGame,
        setMultiplier,
        setGameStatus,
        addPlayer,
        cashOutPlayer,
        crashGame,
        saveGameResult,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = React.useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
