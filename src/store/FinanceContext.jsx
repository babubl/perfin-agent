// ─── Finance Context ───
// Global state for all financial data. Designed for agent-driven updates.
// Data flows IN from: agent parser, manual edits, file imports.
// Data flows OUT to: dashboard panels, agent brain, calculations.

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { saveData, loadData } from '@/services/storage';

const FinanceContext = createContext(null);
const FinanceDispatchContext = createContext(null);

export const ACTIONS = {
  // Full data operations
  SET_DATA: 'SET_DATA',          // Replace entire dataset (from parser)
  MERGE_DATA: 'MERGE_DATA',     // Merge new data into existing
  CLEAR_DATA: 'CLEAR_DATA',     // Reset to empty
  
  // Profile
  UPDATE_PROFILE: 'UPDATE_PROFILE',
  
  // Assets
  ADD_ASSET: 'ADD_ASSET',
  UPDATE_ASSET: 'UPDATE_ASSET',
  DELETE_ASSET: 'DELETE_ASSET',
  
  // Liabilities
  ADD_LIABILITY: 'ADD_LIABILITY',
  UPDATE_LIABILITY: 'UPDATE_LIABILITY',
  DELETE_LIABILITY: 'DELETE_LIABILITY',
  
  // Goals
  ADD_GOAL: 'ADD_GOAL',
  UPDATE_GOAL: 'UPDATE_GOAL',
  DELETE_GOAL: 'DELETE_GOAL',
  
  // Budget
  SET_BUDGET: 'SET_BUDGET',
  
  // Insurance
  SET_INSURANCE: 'SET_INSURANCE',
};

const emptyState = {
  profile: { name: '', salary: 0 },
  assets: [],
  liabilities: [],
  goals: [],
  budget: { expenses: [] },
  insurance: { term: { cover: 0, premium: 0 }, health: { cover: 0, premium: 0 } },
  _hasData: false,  // true once user provides any data
};

function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_DATA: {
      const d = action.payload || {};
      return {
        profile: d.profile || state.profile,
        assets: d.assets || [],
        liabilities: d.liabilities || [],
        goals: d.goals || state.goals,
        budget: d.budget || state.budget,
        insurance: d.insurance || state.insurance,
        _hasData: true,
      };
    }
    case ACTIONS.MERGE_DATA: {
      const d = action.payload || {};
      return {
        ...state,
        profile: { ...state.profile, ...(d.profile || {}) },
        assets: [...state.assets, ...(d.assets || [])],
        liabilities: [...state.liabilities, ...(d.liabilities || [])],
        goals: [...state.goals, ...(d.goals || [])],
        budget: d.budget?.expenses?.length ? d.budget : state.budget,
        insurance: d.insurance?.term?.cover ? d.insurance : state.insurance,
        _hasData: true,
      };
    }
    case ACTIONS.CLEAR_DATA:
      return { ...emptyState };
    case ACTIONS.UPDATE_PROFILE:
      return { ...state, profile: { ...state.profile, ...action.payload }, _hasData: true };
    case ACTIONS.ADD_ASSET:
      return { ...state, assets: [...state.assets, action.payload], _hasData: true };
    case ACTIONS.UPDATE_ASSET:
      return { ...state, assets: state.assets.map(a => a.id === action.payload.id ? { ...a, ...action.payload } : a) };
    case ACTIONS.DELETE_ASSET:
      return { ...state, assets: state.assets.filter(a => a.id !== action.payload) };
    case ACTIONS.ADD_LIABILITY:
      return { ...state, liabilities: [...state.liabilities, action.payload], _hasData: true };
    case ACTIONS.UPDATE_LIABILITY:
      return { ...state, liabilities: state.liabilities.map(l => l.id === action.payload.id ? { ...l, ...action.payload } : l) };
    case ACTIONS.DELETE_LIABILITY:
      return { ...state, liabilities: state.liabilities.filter(l => l.id !== action.payload) };
    case ACTIONS.ADD_GOAL:
      return { ...state, goals: [...state.goals, action.payload] };
    case ACTIONS.UPDATE_GOAL:
      return { ...state, goals: state.goals.map(g => g.id === action.payload.id ? { ...g, ...action.payload } : g) };
    case ACTIONS.DELETE_GOAL:
      return { ...state, goals: state.goals.filter(g => g.id !== action.payload) };
    case ACTIONS.SET_BUDGET:
      return { ...state, budget: action.payload };
    case ACTIONS.SET_INSURANCE:
      return { ...state, insurance: { ...state.insurance, ...action.payload } };
    default:
      return state;
  }
}

function getInitialState() {
  const saved = loadData();
  if (saved && (saved.assets?.length > 0 || saved.profile?.name)) {
    return { ...emptyState, ...saved, _hasData: true };
  }
  return emptyState;
}

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, getInitialState);

  // Auto-save on changes
  useEffect(() => {
    if (!state._hasData) return;
    const timer = setTimeout(() => {
      const { _hasData, ...data } = state;
      saveData(data);
    }, 500);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <FinanceContext.Provider value={state}>
      <FinanceDispatchContext.Provider value={dispatch}>
        {children}
      </FinanceDispatchContext.Provider>
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be inside FinanceProvider');
  return ctx;
}

export function useFinanceDispatch() {
  const ctx = useContext(FinanceDispatchContext);
  if (!ctx) throw new Error('useFinanceDispatch must be inside FinanceProvider');
  return ctx;
}
