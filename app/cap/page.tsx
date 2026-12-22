"use client";
import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const CapacitorSimulator = () => {
  // Base states: Resistance in Ohms, Capacitance in microFarads, Voltage in Volts
  const [resistance, setResistance] = useState(1000); // 1 kOhm
  const [capacitance, setCapacitance] = useState(10); // 10 uF
  const [voltage, setVoltage] = useState(5); // 5V

  // Generate the chart data dynamically when inputs change
  const chartData = useMemo(() => {
    const data = [];
    const R = resistance;
    const C = capacitance * Math.pow(10, -6); // Convert uF to Farads
    const V = voltage;

    const Q0 = C * V; // Maximum charge in Coulombs
    const Q0_uC = Q0 * Math.pow(10, 6); // Convert back to microCoulombs for easier reading
    const RC = R * C; // Time constant (Tau)

    // Plot over 5 Time Constants (5 * RC), where capacitor is ~99.3% charged/discharged
    const maxTime = 5 * RC;
    const timeStep = maxTime / 50; // 50 data points for a smooth curve

    for (let t = 0; t <= maxTime; t += timeStep) {
      // Q = Q0(1 - e^(-t/RC))
      const charge = Q0_uC * (1 - Math.exp(-t / RC));
      // Q = Q0(e^(-t/RC))
      const discharge = Q0_uC * Math.exp(-t / RC);

      data.push({
        timeMs: (t * 1000).toFixed(2), // Time in milliseconds
        Charging: parseFloat(charge.toFixed(2)),
        Discharging: parseFloat(discharge.toFixed(2)),
      });
    }
    return data;
  }, [resistance, capacitance, voltage]);

  return (
    <div className="p-6 max-w-4xl mx-auto bg-slate-50 rounded-xl shadow-md space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800">
          RC Circuit Simulator
        </h2>
        <p className="text-slate-600">
          Visualize Q = Q₀(1 − e^(−t/RC)) and Q = Q₀e^(−t/RC)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Resistance (R): {resistance} Ω
            <input
              type="range"
              min="100"
              max="10000"
              step="100"
              value={resistance}
              onChange={(e) => setResistance(Number(e.target.value))}
              className="mt-1 block w-full"
            />
          </label>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Capacitance (C): {capacitance} μF
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={capacitance}
              onChange={(e) => setCapacitance(Number(e.target.value))}
              className="mt-1 block w-full"
            />
          </label>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Voltage (V): {voltage} V
            <input
              type="range"
              min="1"
              max="24"
              step="1"
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="mt-1 block w-full"
            />
          </label>
        </div>
      </div>

      {/* Stats Readout */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 flex justify-around text-sm">
        <div>
          <span className="font-bold text-slate-500">Time Constant (τ):</span>{" "}
          {(resistance * capacitance * 0.000001 * 1000).toFixed(2)} ms
        </div>
        <div>
          <span className="font-bold text-slate-500">Max Charge (Q₀):</span>{" "}
          {(capacitance * voltage).toFixed(2)} μC
        </div>
      </div>

      {/* Graph */}
      <div className="h-96 w-full bg-white p-4 rounded-lg border border-slate-200">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="timeMs"
              label={{
                value: "Time (ms)",
                position: "insideBottomRight",
                offset: -10,
              }}
            />
            <YAxis
              label={{
                value: "Charge (μC)",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip />
            <Legend verticalAlign="top" height={36} />
            <Line
              type="monotone"
              dataKey="Charging"
              stroke="#2563eb"
              strokeWidth={3}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="Discharging"
              stroke="#ef4444"
              strokeWidth={3}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CapacitorSimulator;
