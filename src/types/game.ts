export interface RankInfo {
  name: string;
  min: number;
  next: number;
  desc: string;
}

export interface DealItem {
  id: string;
  name: string;
  bg: string;
  base: number;
  min: number;
  max: number;
  price: number;
  prev: number;
  owned: number;
}

export interface CarItem {
  id: string;
  name: string;
  price: number;
  mult: number;
  speed: number;
  color: string;
  accent: string;
  perk: string;
}

export interface LifestyleItem {
  id: string;
  name: string;
  price: number;
  income: number;
  owned: number;
  bg: string;
}

export interface LogEntry {
  id: string;
  text: string;
  highlight?: boolean;
}

export const RANKS: RankInfo[] = [
  {
    name: 'ROOKIE',
    min: 0,
    next: 2500,
    desc: 'Collect street cash and flip deals to hit $2,500 net worth for Street Hustler status.',
  },
  {
    name: 'STREET HUSTLER',
    min: 2500,
    next: 12000,
    desc: 'You run the block. Flip luxury watches and upgrade your ride.',
  },
  {
    name: 'HIGH ROLLER',
    min: 12000,
    next: 50000,
    desc: 'Penthouse money. Lock in passive income to hit Vice Mogul.',
  },
  {
    name: 'VICE MOGUL',
    min: 50000,
    next: 100000,
    desc: 'King of Sunset Strip. Own the skyline and stack endless cash.',
  },
];

export const INITIAL_DEALS: DealItem[] = [
  { id: 'sneakers', name: 'Retro Sneakers', bg: 'bg-mint', base: 220, min: 140, max: 380, price: 210, prev: 195, owned: 0 },
  { id: 'crypto', name: 'Street Coin', bg: 'bg-amber', base: 850, min: 520, max: 1450, price: 780, prev: 810, owned: 0 },
  { id: 'watches', name: 'Gold Chronos', bg: 'bg-lilac', base: 2800, min: 1900, max: 4600, price: 2650, prev: 2500, owned: 0 },
];

export const CARS: CarItem[] = [
  { id: 'beater', name: 'Rusty Beater', price: 0, mult: 1.0, speed: 62, color: '#8E9196', accent: '#F5F3EE', perk: '1.0x Cash • 62 MPH' },
  { id: 'muscle', name: 'Muscle Coupe', price: 1800, mult: 1.8, speed: 88, color: '#FF5449', accent: '#FFE5B4', perk: '1.8x Cash • 88 MPH' },
  { id: 'supercar', name: 'Golden Supercar', price: 12000, mult: 3.5, speed: 124, color: '#A3FF12', accent: '#F5F3EE', perk: '3.5x Cash • 124 MPH' },
];

export const INITIAL_LIFESTYLE: LifestyleItem[] = [
  { id: 'bodega', name: 'Corner Bodega', price: 1200, income: 15, owned: 0, bg: 'bg-sky' },
  { id: 'penthouse', name: 'Downtown Penthouse', price: 8500, income: 110, owned: 0, bg: 'bg-mint' },
  { id: 'yacht', name: 'Private Superyacht', price: 32000, income: 480, owned: 0, bg: 'bg-amber' },
];

export function formatCurrency(n: number): string {
  return '$' + Math.floor(n).toLocaleString('en-US');
}
