import { Contractor, BidHistory } from '../data/dauthau_seed';

export interface TenderInput {
  bid_name: string;
  investfield: string;
  provincename: string;
  price: number; // VNĐ
  opendate: string; // YYYY-MM-DD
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
  p_participation: number; // 0.0 to 1.0 (Xác suất tham gia)
  p_win: number; // 0.0 to 1.0 (Xác suất trúng thầu)
  diagnostic: PredictionDiagnostic;
}

// Sigmoid function to convert logits into percentages (probabilities)
function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

// Advanced Regional Classifier to map Vietnamese Provinces into 3 macro regions
function getRegion(province: string): "North" | "Central" | "South" {
  const northProvinces = [
    "Thành phố Hà Nội", "Thành phố Hải Phòng", "Tỉnh Hà Giang", "Tỉnh Cao Bằng", "Tỉnh Bắc Kạn", 
    "Tỉnh Tuyên Quang", "Tỉnh Lào Cai", "Tỉnh Điện Biên", "Tỉnh Lai Châu", "Tỉnh Sơn La", 
    "Tỉnh Yên Bái", "Tỉnh Hoà Bình", "Tỉnh Thái Nguyên", "Tỉnh Lạng Sơn", "Tỉnh Quảng Ninh", 
    "Tỉnh Bắc Giang", "Tỉnh Phú Thọ", "Tỉnh Vĩnh Phúc", "Tỉnh Bắc Ninh", "Tỉnh Hải Dương", 
    "Tỉnh Hưng Yên", "Tỉnh Thái Bình", "Tỉnh Hà Nam", "Tỉnh Nam Định", "Tỉnh Ninh Bình"
  ];
  const centralProvinces = [
    "Thành phố Đà Nẵng", "Tỉnh Thanh Hóa", "Tỉnh Nghệ An", "Tỉnh Hà Tĩnh", "Tỉnh Quảng Bình", 
    "Tỉnh Quảng Trị", "Tỉnh Thừa Thiên Huế", "Tỉnh Quảng Nam", "Tỉnh Quảng Ngãi", "Tỉnh Bình Định", 
    "Tỉnh Phú Yên", "Tỉnh Khánh Hòa", "Tỉnh Ninh Thuận", "Tỉnh Bình Thuận", "Tỉnh Kon Tum", 
    "Tỉnh Gia Lai", "Tỉnh Đắk Lắk", "Tỉnh Đắk Nông", "Tỉnh Lâm Đồng"
  ];
  
  if (northProvinces.includes(province)) return "North";
  if (centralProvinces.includes(province)) return "Central";
  return "South"; // All other southern provinces
}

export function extractFeaturesAndPredict(
  tender: TenderInput,
  contractor: Contractor
): PredictionResult {
  // 1. Geography check
  const isSameProvince = contractor.main_province === tender.provincename;

  // 2. Industry field suitability
  const fieldMatches = contractor.primary_field === tender.investfield;

  // 3. Price ratio & scale suitability
  const priceRatio = tender.price / (contractor.avg_bid_value || 1);
  let scaleFitScore = 0;
  if (priceRatio >= 0.5 && priceRatio <= 1.5) {
    scaleFitScore = 1.2; // Perfectly matches scale
  } else if (priceRatio > 1.5 && priceRatio <= 3.0) {
    scaleFitScore = 0.5; // Slightly too large
  } else if (priceRatio > 3.0) {
    scaleFitScore = -1.5; // Way too large
  } else if (priceRatio < 0.1) {
    scaleFitScore = -0.8; // Too small (waste of resources for high-profile group)
  } else {
    scaleFitScore = 0.8; // Good match
  }

  // 4. Keyword experience matching (NLP proxy)
  const tenderTitleLower = tender.bid_name.toLowerCase();
  let kwMatchCount = 0;
  contractor.keywords.forEach(kw => {
    if (tenderTitleLower.includes(kw.toLowerCase())) {
      kwMatchCount++;
    }
  });
  const keywordBoost = Math.min(kwMatchCount * 0.8, 2.4);

  // 5. Total experience factor
  let experienceBoost = 0;
  if (contractor.total_exp > 25) {
    experienceBoost = 0.8;
  } else if (contractor.total_exp > 15) {
    experienceBoost = 0.4;
  } else {
    experienceBoost = -0.1;
  }

  // 6. Recency (days active since last bid in seed history)
  let daysSinceLast = 9999;
  if (contractor.history && contractor.history.length > 0) {
    const dates = contractor.history
      .map(h => new Date(h.opendate).getTime())
      .filter(t => !isNaN(t));
    if (dates.length > 0) {
      const maxDate = Math.max(...dates);
      const tenderDate = new Date(tender.opendate).getTime();
      if (!isNaN(tenderDate)) {
        const diffDays = Math.floor((tenderDate - maxDate) / (1000 * 60 * 60 * 24));
        daysSinceLast = diffDays > 0 ? diffDays : Math.abs(diffDays); // Ensure positive
      }
    }
  }

  let recencyBoost = 0;
  if (daysSinceLast === 9999) {
    recencyBoost = 0.0; // standard cold start
  } else if (daysSinceLast < 90) {
    recencyBoost = 0.9; // Highly active
  } else if (daysSinceLast < 180) {
    recencyBoost = 0.4;
  } else if (daysSinceLast > 360) {
    recencyBoost = -0.8; // Hibernating
  }

  // Determine contractor cluster based on price & corporate scale
  const isMegaScale = contractor.avg_bid_value >= 100000000000 || contractor.total_exp > 25; // >= 100 Billion VNĐ or veteran builder
  let contractorCluster = 0;
  if (contractor.avg_bid_value > 300000000000) {
    contractorCluster = 4; // Mega scale
  } else if (contractor.avg_bid_value > 100000000000) {
    contractorCluster = 3; // Large scale
  } else if (contractor.avg_bid_value > 30000000000) {
    contractorCluster = 2; // Medium scale
  } else if (contractor.avg_bid_value > 10000000000) {
    contractorCluster = 1; // Small/Consulting scale
  }

  // 7. Calculate Advanced Geography Logits (Multi-regional fine-grained classification)
  const tenderRegion = getRegion(tender.provincename);
  const contractorRegion = getRegion(contractor.main_province);
  const isSameRegion = tenderRegion === contractorRegion;

  let provinceLogit = -0.5; // default base penalty for outer boundaries
  if (isSameProvince) {
    provinceLogit = 1.8; // Perfect local match
  } else if (isSameRegion) {
    provinceLogit = 0.4; // Close proximity, low-friction regional bid
  } else {
    // Cross-region logic: Large nation-wide corporations look past region splits, while small local contractors rarely cross regions
    if (isMegaScale) {
      provinceLogit = -0.15; // Minor friction for top industrial players
    } else {
      provinceLogit = -1.5; // Drastic barrier for small regional firms (increases model precision)
    }
  }

  const baseLogit = -0.2; // default baseline (roughly 45%)
  const fieldLogit = fieldMatches ? 1.4 : -1.8;

  const totalLogit = baseLogit + provinceLogit + fieldLogit + scaleFitScore + experienceBoost + recencyBoost + keywordBoost;
  const p_participation = sigmoid(totalLogit);

  // 8. Calculate Win Probability P_win
  const historicalWinRate = (contractor.wins / (contractor.total_exp || 1)) || 0.4;
  
  // Win geography factor mirrors regional capabilities
  let winGeoLogit = -0.2;
  if (isSameProvince) {
    winGeoLogit = 1.0;
  } else if (isSameRegion) {
    winGeoLogit = 0.2;
  } else if (isMegaScale) {
    winGeoLogit = 0.0; // Corporate giants deploy robust systems across distant locations
  } else {
    winGeoLogit = -1.2; // Tiny local contractor unlikely to triumph in cross-country contests
  }

  const rawWinLogit = -0.5 // baseline
    + winGeoLogit
    + (fieldMatches ? 1.2 : -2.0)
    + (scaleFitScore * 0.8)
    + (historicalWinRate * 2.0)
    + (keywordBoost * 0.5);

  const p_win_given_participation = sigmoid(rawWinLogit);
  // P(win) is logically capped/proportional to participating
  const p_win = p_participation * p_win_given_participation * 0.9;

  return {
    taxcode: contractor.taxcode,
    contractor_name: contractor.orgfullname,
    p_participation: Math.max(0.01, Math.min(0.99, p_participation)),
    p_win: Math.max(0.01, Math.min(0.99, p_win)),
    diagnostic: {
      isSameProvince,
      contractorCluster,
      daysSinceLast,
      priceRatio,
      totalExp: contractor.total_exp,
      fieldMatches,
      kwMatchCount,
      scoringFactors: {
        baseScore: baseLogit,
        provinceBoost: provinceLogit,
        fieldPenaltyBoost: fieldLogit,
        scaleFitBoost: scaleFitScore,
        experienceBoost,
        recencyBoost,
        keywordBoost
      }
    }
  };
}

// Suggest top N contractors for a new package
export function recommendTopContractors(
  tender: TenderInput,
  contractors: Contractor[],
  topN: number = 10
): { rank: number; contractor: Contractor; p_participation: number; p_win: number }[] {
  const scored = contractors.map(c => {
    const prediction = extractFeaturesAndPredict(tender, c);
    return {
      contractor: c,
      p_participation: prediction.p_participation,
      p_win: prediction.p_win
    };
  });

  // Sort by P_win descending, falling back to P_participation
  scored.sort((a, b) => b.p_win !== a.p_win ? b.p_win - a.p_win : b.p_participation - a.p_participation);

  return scored.slice(0, topN).map((item, index) => ({
    rank: index + 1,
    contractor: item.contractor,
    p_participation: item.p_participation,
    p_win: item.p_win
  }));
}
