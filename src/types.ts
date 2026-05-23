export interface PreciousMetal {
  Symbol: string;
  Bid: number;
  Ask: number;
  Mid: number;
  Change: number;
  ChangePercentage: number;
  High: number;
  Low: number;
  Timestamp: string;
}

export interface MetalData {
  PreciousMetals: {
    PM: PreciousMetal[];
  };
}

export type TabId = 'calculator' | 'spotPrice';
