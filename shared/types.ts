export interface AuthUser {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface ApiErrorResponse {
  message: string;
  fieldErrors?: Record<string, string>;
}

export type TradeSide = 'BUY' | 'SELL';

export interface Trade {
  id: string;
  symbol: string;
  side: TradeSide;
  entryPriceCents: number;
  exitPriceCents: number | null;
  quantity: number;
  entryDate: string;
  exitDate: string | null;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTradeRequest {
  symbol: string;
  side: TradeSide;
  entryPriceCents: number;
  exitPriceCents?: number | null;
  quantity: number;
  entryDate: string;
  exitDate?: string | null;
  tags?: string[];
  notes?: string;
}

export type UpdateTradeRequest = Partial<CreateTradeRequest>;

export interface TradesListResponse {
  items: Trade[];
  total: number;
}
