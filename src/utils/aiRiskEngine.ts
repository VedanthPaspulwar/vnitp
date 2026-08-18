import { TrafficLocation, ScoringWeights, ScoreBreakdown, RiskLevel, DeploymentRecommendation, RiskWeightConfig } from '../types';
import { DEFAULT_SCORING_WEIGHTS } from '../data/mockData';

export function convertRiskWeightConfigToScoringWeights(cfg: RiskWeightConfig): ScoringWeights {
  return {
    congestion: cfg.congestionWeight,
    accidents: cfg.accidentWeight,
    violations: cfg.violationWeight,
    obstructions: cfg.obstructionWeight,
    pedestrian: cfg.pedestrianWeight,
    weather: 0.05,
    events: 0.05,
    policeReduction: 4.0,
  };
}

export function calculateRiskScore(
  location: Partial<TrafficLocation>,
  weights: ScoringWeights | RiskWeightConfig = DEFAULT_SCORING_WEIGHTS
): { score: number; riskLevel: RiskLevel; breakdown: ScoreBreakdown; primaryReasons: string[] } {
  const finalWeights: ScoringWeights = 'congestionWeight' in weights
    ? convertRiskWeightConfigToScoringWeights(weights)
    : weights;

  const congestion = location.congestion ?? 50;
  const accidents = location.accidents ?? 30;
  const violations = location.violations ?? 30;
  const parking = location.parking ?? 20;
  const obstruction = location.obstructions ?? location.obstruction ?? 20;
  const pedestrian = location.pedestrians ?? location.pedestrianDensity ?? 40;
  const weather = location.weatherFactor ?? 0;
  const events = location.eventFactor ?? 0;
  const policeCoverage = location.policeCoverage ?? 0;

  // Calculate component contributions
  const congestionPts = Math.round((congestion / 100) * (finalWeights.congestion * 100));
  const accidentsPts = Math.round((accidents / 100) * (finalWeights.accidents * 100));
  const violationsPts = Math.round((violations / 100) * (finalWeights.violations * 100));
  const obstructionPts = Math.round(((obstruction * 0.6 + parking * 0.4) / 100) * (finalWeights.obstructions * 100));
  const pedestrianPts = Math.round((pedestrian / 100) * (finalWeights.pedestrian * 100));
  const weatherPts = Math.round((weather / 100) * (finalWeights.weather * 100));
  const eventPts = Math.round((events / 100) * (finalWeights.events * 100));
  
  // Police coverage acts as a safety mitigation reduction
  const policeReduction = Math.round(policeCoverage * finalWeights.policeReduction);

  const rawScore = congestionPts + accidentsPts + violationsPts + obstructionPts + pedestrianPts + weatherPts + eventPts - policeReduction;
  const normalizedScore = Math.max(5, Math.min(100, rawScore));

  let riskLevel: RiskLevel = 'LOW';
  if (normalizedScore >= 80) {
    riskLevel = 'HIGH';
  } else if (normalizedScore >= 60) {
    riskLevel = 'MEDIUM';
  }

  // Generate explainable reasons
  const reasons: string[] = [];
  if (congestion >= 75) reasons.push(`Heavy congestion index (${congestion}/100)`);
  if (accidents >= 65) reasons.push(`Recent accident / collision history (${accidents}/100)`);
  if (violations >= 70) reasons.push(`Frequent signal jumping & violations (${violations}/100)`);
  if (obstruction >= 65 || parking >= 75) reasons.push(`Road encroachment & illegal parking (${Math.max(obstruction, parking)}/100)`);
  if (pedestrian >= 75) reasons.push(`High pedestrian crossing hazard (${pedestrian}/100)`);
  if (events > 15) reasons.push(`Public event / rally movement nearby`);
  if (weather > 10) reasons.push(`Inclement weather / low visibility`);
  if (policeCoverage === 0 && normalizedScore >= 60) reasons.push(`Currently unmanned (0 police coverage)`);

  if (reasons.length === 0) {
    reasons.push('Standard urban traffic flow');
  }

  const breakdown: ScoreBreakdown = {
    congestion: congestionPts,
    accidents: accidentsPts,
    violations: violationsPts,
    obstructions: obstructionPts,
    pedestrian: pedestrianPts,
    policeReduction: -policeReduction,
    weather: weatherPts,
    events: eventPts,
  };

  return {
    score: normalizedScore,
    riskLevel,
    breakdown,
    primaryReasons: reasons,
  };
}

export function getRecommendedOfficerCount(riskScore: number): number {
  if (riskScore >= 85) return 4;
  if (riskScore >= 75) return 3;
  if (riskScore >= 60) return 2;
  return 1;
}

/**
 * Optimized Police Personnel Allocation Algorithm
 * Respects limited available personnel and prioritizes maximum city-wide risk mitigation.
 */
export function calculateOptimizedAllocation(
  locations: TrafficLocation[],
  totalAvailableOfficers: number
): {
  recommendations: DeploymentRecommendation[];
  allocatedTotal: number;
  unmetDemand: number;
} {
  // Sort locations by risk score descending
  const sortedLocations = [...locations].sort((a, b) => b.riskScore - a.riskScore);

  let remainingOfficers = totalAvailableOfficers;
  const recommendations: DeploymentRecommendation[] = [];
  let allocatedTotal = 0;

  // Phase 1: High risk & Unmanned locations guaranteed minimum coverage
  const targetMap = new Map<string, number>();

  for (const loc of sortedLocations) {
    const ideal = getRecommendedOfficerCount(loc.riskScore);
    targetMap.set(loc.id, ideal);
  }

  // Allocate greedily based on risk severity
  for (const loc of sortedLocations) {
    const ideal = targetMap.get(loc.id) || 1;
    let allocated = 0;

    if (remainingOfficers >= ideal) {
      allocated = ideal;
      remainingOfficers -= ideal;
    } else if (remainingOfficers > 0) {
      allocated = remainingOfficers;
      remainingOfficers = 0;
    } else {
      allocated = 0;
    }

    allocatedTotal += allocated;
    const diff = allocated - loc.policeCoverage;

    let reasonText = '';
    if (loc.riskScore >= 80) {
      reasonText = `High risk (${loc.riskScore}/100) due to ${loc.primaryReasons.slice(0, 2).join(' & ')}. Requires ${allocated} officers for rapid clearance.`;
    } else if (loc.riskScore >= 60) {
      reasonText = `Moderate corridor risk. Deploy ${allocated} officers to prevent spillover gridlock.`;
    } else {
      reasonText = `Low risk zone. Routine monitoring with ${allocated} officer.`;
    }

    recommendations.push({
      id: `rec-${loc.id}-${Date.now()}`,
      locationId: loc.id,
      locationName: loc.name,
      zone: loc.zone,
      riskScore: loc.riskScore,
      riskLevel: loc.riskLevel,
      currentOfficers: loc.policeCoverage,
      recommendedOfficers: allocated,
      difference: diff,
      reason: reasonText,
      status: 'Pending',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }

  const unmetDemand = Math.max(
    0,
    sortedLocations.reduce((sum, l) => sum + getRecommendedOfficerCount(l.riskScore), 0) - allocatedTotal
  );

  return {
    recommendations,
    allocatedTotal,
    unmetDemand,
  };
}

export function recalculateRiskScores(
  locations: TrafficLocation[],
  weights: ScoringWeights | RiskWeightConfig = DEFAULT_SCORING_WEIGHTS
): TrafficLocation[] {
  return locations.map((loc) => {
    const { score, riskLevel, breakdown, primaryReasons } = calculateRiskScore(loc, weights);
    const recommended = getRecommendedOfficerCount(score);
    let status: 'Optimal' | 'Under-covered' | 'Unmanned' | 'Surplus' = 'Optimal';
    if (loc.policeCoverage === 0 && riskLevel !== 'LOW') {
      status = 'Unmanned';
    } else if (loc.policeCoverage < recommended) {
      status = 'Under-covered';
    } else if (loc.policeCoverage > recommended) {
      status = 'Surplus';
    }

    return {
      ...loc,
      riskScore: score,
      riskLevel,
      scoreBreakdown: breakdown,
      primaryReasons,
      recommendedOfficers: recommended,
      status,
    };
  });
}

export function generateDeploymentRecommendations(locations: TrafficLocation[]): DeploymentRecommendation[] {
  return locations
    .filter((loc) => loc.riskLevel === 'HIGH' || loc.policeCoverage < loc.recommendedOfficers)
    .sort((a, b) => b.riskScore - a.riskScore)
    .map((loc) => {
      const diff = loc.recommendedOfficers - loc.policeCoverage;
      let reasonText = '';
      if (loc.riskScore >= 85) {
        reasonText = `Severe hotspot (${loc.riskScore}/100) with heavy gridlock risk. Deploy ${loc.recommendedOfficers} officers to restore signal corridor flow.`;
      } else if (loc.riskScore >= 70) {
        reasonText = `High congestion with elevated violation rates. Reinforce with +${diff} officer(s).`;
      } else {
        reasonText = `Maintain standard preventive deterrence coverage.`;
      }

      return {
        id: `rec-${loc.id}`,
        locationId: loc.id,
        locationName: loc.name,
        zone: loc.zone,
        riskScore: loc.riskScore,
        riskLevel: loc.riskLevel,
        currentOfficers: loc.policeCoverage,
        recommendedOfficers: loc.recommendedOfficers,
        difference: diff,
        reason: reasonText,
        status: 'Pending',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
    });
}

export function optimizePoliceAllocation(
  locations: TrafficLocation[],
  totalForce: number = 45
): TrafficLocation[] {
  const result = calculateOptimizedAllocation(locations, totalForce);
  const allocMap = new Map<string, number>();
  result.recommendations.forEach((r) => {
    allocMap.set(r.locationId, r.recommendedOfficers);
  });

  return locations.map((loc) => {
    const newOfficers = allocMap.has(loc.id) ? (allocMap.get(loc.id) || 0) : loc.policeCoverage;
    return {
      ...loc,
      policeCoverage: newOfficers,
      status: (newOfficers >= loc.recommendedOfficers ? 'Optimal' : newOfficers === 0 ? 'Unmanned' : 'Under-covered') as any,
    };
  });
}
