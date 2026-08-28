/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BidHistory {
  id: string;
  bid_name: string;
  investfield: string;
  provincename: string;
  opendate: string;
  bidwiningprice: number;
  is_winner: boolean;
}

export interface Contractor {
  taxcode: string;
  orgfullname: string;
  shortname: string;
  main_province: string;
  primary_field: string;
  avg_bid_value: number;
  total_exp: number;
  wins: number;
  keywords: string[];
  history: BidHistory[];
}

export interface TenderInput {
  bid_name: string;
  investfield: string;
  provincename: string;
  price: number;
  opendate: string;
}

export interface PredictionDiagnostic {
  isSameProvince: boolean;
  contractorCluster: number;
  daysSinceLast: number;
  priceRatio: number;
  totalExp: number;
  fieldMatches: boolean;
  kwMatchCount: number;
  scoringFactors: {
    baseScore: number;
    provinceBoost: number;
    fieldPenaltyBoost: number;
    scaleFitBoost: number;
    experienceBoost: number;
    recencyBoost: number;
    keywordBoost: number;
  };
}

export interface PredictionResult {
  taxcode: string;
  contractor_name: string;
  p_participation: number;
  p_win: number;
  diagnostic: PredictionDiagnostic;
}

export interface RecommendItem {
  rank: number;
  taxcode: string;
  contractor_name: string;
  shortname: string;
  primary_field: string;
  main_province: string;
  p_participation: number;
  p_win: number;
}
