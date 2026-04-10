export interface PredictionInput {
  voltage: number;
  current: number;
  temperature: number;
  chargeCycles: number;
}

export interface PredictionResult {
  health: number;
  status: "Good" | "Moderate" | "Critical";
  recommendation: string;
  timestamp: string;
  inputs: PredictionInput;
}

export function predictBatteryHealth(input: PredictionInput): PredictionResult {
  const { voltage, current, temperature, chargeCycles } = input;

  // Voltage score (3.0-4.2V optimal for Li-ion)
  const voltageScore = voltage >= 3.6 && voltage <= 4.2
    ? 100
    : voltage >= 3.0 && voltage < 3.6
      ? 60 + (voltage - 3.0) * (40 / 0.6)
      : voltage > 4.2
        ? Math.max(0, 100 - (voltage - 4.2) * 100)
        : Math.max(0, voltage / 3.0 * 60);

  // Temperature score (20-35°C optimal)
  const tempScore = temperature >= 20 && temperature <= 35
    ? 100
    : temperature >= 10 && temperature < 20
      ? 70 + (temperature - 10) * 3
      : temperature > 35 && temperature <= 50
        ? 100 - (temperature - 35) * 4
        : temperature > 50
          ? Math.max(0, 40 - (temperature - 50) * 4)
          : Math.max(0, 50 + temperature * 2);

  // Cycle score (0-500 good, 500-1000 moderate, >1000 bad)
  const cycleScore = chargeCycles <= 300
    ? 100
    : chargeCycles <= 500
      ? 100 - (chargeCycles - 300) * 0.1
      : chargeCycles <= 1000
        ? 80 - (chargeCycles - 500) * 0.06
        : Math.max(10, 50 - (chargeCycles - 1000) * 0.04);

  // Current score (0.5-2A normal)
  const currentScore = current >= 0.5 && current <= 2
    ? 100
    : current > 2 && current <= 5
      ? 100 - (current - 2) * 10
      : current < 0.5
        ? 70
        : Math.max(0, 70 - (current - 5) * 20);

  const health = Math.round(
    voltageScore * 0.3 + tempScore * 0.25 + cycleScore * 0.3 + currentScore * 0.15
  );
  const clampedHealth = Math.max(0, Math.min(100, health));

  const status: PredictionResult["status"] =
    clampedHealth >= 70 ? "Good" : clampedHealth >= 40 ? "Moderate" : "Critical";

  const recommendations: Record<PredictionResult["status"], string> = {
    Good: "Battery is in excellent condition. Continue regular usage patterns.",
    Moderate: "Battery showing wear. Consider reducing charge cycles and avoiding extreme temperatures.",
    Critical: "Battery health is low. Recommend replacement soon. Avoid heavy usage and high temperatures.",
  };

  return {
    health: clampedHealth,
    status,
    recommendation: recommendations[status],
    timestamp: new Date().toISOString(),
    inputs: input,
  };
}

const STORAGE_KEY = "battery_predictions";

export function savePrediction(result: PredictionResult) {
  const existing = getHistory();
  existing.unshift(result);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 50)));
}

export function getHistory(): PredictionResult[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}
