import React, { useEffect, useState } from "react";
import {
  BellOutlined,
  HomeOutlined,
  SettingOutlined,
  UserOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";
import { Breadcrumb } from "antd";
import { MyRadialBar } from "../../components/guage-chart";
import { MyLine } from "../../components/line-chart";
import { getReadings } from "../../providers/data/fetch-wrapper";

interface SensorData {
  temp: number | null;
  hum: number | null;
  ammonia: number | null;
  h2s: number | null;
}

export const Home = () => {
  const [sensorData, setSensorData] = useState<SensorData>({
    temp: null,
    hum: null,
    ammonia: null,
    h2s: null,
  });

  const [history, setHistory] = useState({
    ammonia: [] as number[],
    h2s: [] as number[],
    temperature: [] as number[],
    humidity: [] as number[],
    timestamps: [] as string[],
  });

  // Odour states
  const [thresholds, setThresholds] = useState<any>(null);
  const [fusedScore, setFusedScore] = useState<number>(0);
  const [odourLevel, setOdourLevel] = useState<"Good" | "Moderate" | "Strong">(
    "Good"
  );

  // Format timestamps for charts
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // ----------------------------------------------------------------
  // 1️⃣ FETCH SENSOR DATA EVERY 1 SECOND
  // ----------------------------------------------------------------
  useEffect(() => {
    const fetchDB = async () => {
      try {
        const data = await getReadings();

        if (data.length > 0) {
          const latest = data[data.length - 1];

          setSensorData({
            temp: latest.temperature,
            hum: latest.humidity,
            ammonia: latest.ammonia_ppm,
            h2s: latest.h2s_ppm,
          });

          setHistory({
            ammonia: data.slice(-30).map((d) => d.ammonia_ppm),
            h2s: data.slice(-30).map((d) => d.h2s_ppm),
            temperature: data.slice(-30).map((d) => d.temperature),
            humidity: data.slice(-30).map((d) => d.humidity),
            timestamps: data.slice(-30).map((d) => formatTime(d.created_at)),
          });
        }
      } catch (err) {
        console.error("Error fetching backend data:", err);
      }
    };

    fetchDB();
    const interval = setInterval(fetchDB, 1000);
    return () => clearInterval(interval);
  }, []);

  // ----------------------------------------------------------------
  // 2️⃣ FETCH ML THRESHOLDS ONCE + REFRESH EVERY 5 MINUTES
  // ----------------------------------------------------------------
  useEffect(() => {
    const fetchThresholds = async () => {
      try {
        const res = await fetch("http://10.1.0.246:8000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            temperature: 25,
            humidity: 50,
          }),
        });

        const data = await res.json();
        console.log("Loaded thresholds:", data);
        setThresholds(data);
      } catch (err) {
        console.error("Threshold fetch error:", err);
      }
    };

    fetchThresholds(); // first run

    const interval = setInterval(fetchThresholds, 5 * 60 * 1000); // every 5 min
    return () => clearInterval(interval);
  }, []);

  // ----------------------------------------------------------------
  // 3️⃣ FUSED SCORE + ODOUR LEVEL CALCULATION (REAL-TIME)
  // ----------------------------------------------------------------
  useEffect(() => {
    if (
      sensorData.ammonia === null ||
      sensorData.h2s === null ||
      thresholds === null
    )
      return;

    // Normalize gases (same as backend)
    // Updated realistic normalization
    const normNH3 = Math.min(100, (sensorData.ammonia / 50) * 100);
    const normH2S = Math.min(100, (sensorData.h2s / 1.0) * 100);


    const fused = (normNH3 * 0.5) + (normH2S * 0.5);
    setFusedScore(fused);

    if (fused < thresholds.score_moderate) {
      setOdourLevel("Good");
    } else if (fused < thresholds.score_strong) {
      setOdourLevel("Moderate");
    } else {
      setOdourLevel("Strong");
    }
  }, [sensorData, thresholds]);

  const displayValue = (value: number | null, unit?: string) =>
    value !== null ? `${value}${unit || ""}` : "--";

  const odourColor =
    odourLevel === "Good"
      ? "#16a34a"
      : odourLevel === "Moderate"
      ? "#facc15"
      : "#dc2626";

  return (
    <>
      {/* ---------- HEADER ---------- */}
      <div className="flex flex-row p-4 justify-between items-center">
        <Breadcrumb
          items={[
            {
              title: (
                <>
                  <HomeOutlined />
                  <span>Sensors</span>
                </>
              ),
            },
            {
              title: (
                <>
                  <UserOutlined />
                  <span>Sensor-0003</span>
                </>
              ),
            },
          ]}
        />

        <div className="flex flex-row gap-4 text-lg">
          <UserSwitchOutlined />
          <BellOutlined />
          <SettingOutlined />
        </div>
      </div>

      ---------- MAIN CONTAINER ----------
      <div className="flex flex-col w-full bg-[#202133] p-4 text-center text-white rounded">
        
        {/* ---------- PREMIUM ODOUR LEVEL BOX ---------- */}
<div
  className="relative p-8 rounded-xl shadow-lg mb-8 backdrop-blur-md transition-all"
  style={{
    background: odourLevel === "Good"
      ? "linear-gradient(135deg, rgba(22,163,74,0.6), rgba(34,197,94,0.4))"
      : odourLevel === "Moderate"
      ? "linear-gradient(135deg, rgba(250,204,21,0.6), rgba(234,179,8,0.4))"
      : "linear-gradient(135deg, rgba(220,38,38,0.7), rgba(239,68,68,0.4))",
    border: "1px solid rgba(255,255,255,0.15)",
  }}
>

  Soft Glow
  <div
    className="absolute inset-0 rounded-xl blur-3xl opacity-40"
    style={{
      background: odourLevel === "Good"
        ? "#22c55e"
        : odourLevel === "Moderate"
        ? "#facc15"
        : "#ef4444",
    }}
  ></div>

  {/* Content */}
  <div className="relative z-10 flex flex-col items-center justify-center">
    <span className="text-sm uppercase tracking-wide opacity-80">
      Current Odour Status
    </span>

    <h2 className="text-6xl font-extrabold drop-shadow-lg mt-2 tracking-tight">
      {odourLevel}
    </h2>

    {/* Status Badge */}
    <div
      className="mt-4 px-6 py-2 rounded-full text-sm font-semibold shadow-lg"
      style={{
        background:
          odourLevel === "Good"
            ? "rgba(22,163,74,0.9)"
            : odourLevel === "Moderate"
            ? "rgba(250,204,21,0.9)"
            : "rgba(220,38,38,0.9)",
      }}
    >
      Fused Score: {fusedScore.toFixed(1)}
    </div>
  </div>
</div>


        {/* ---------- GAUGES ---------- */}
        <div className="flex flex-row justify-center items-center mt-4">
          <div className="grid grid-cols-4 gap-4 p-4 text-white w-full">
            
            {/* AMMONIA */}
            <div className="h-[50vh] relative border border-gray-800 rounded p-2 bg-[#2A2C40]">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-sm font-semibold">Ammonia</h3>
                <span className="text-xs text-yellow-400">
                  {displayValue(sensorData.ammonia)}
                </span>
              </div>

              <MyRadialBar
                value={sensorData.ammonia || 0}
                maxValue={100}
                colorScheme={
                  sensorData.ammonia && sensorData.ammonia > 30
                    ? "red_yellow_green"
                    : "category10"
                }
              />

              <div className="absolute bottom-[10%] left-1/2 transform -translate-x-1/2 p-2 text-5xl font-bold">
                {displayValue(sensorData.ammonia)}
              </div>
            </div>

            {/* H2S */}
            <div className="h-[50vh] relative border border-gray-800 rounded p-2 bg-[#2A2C40]">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-sm font-semibold">Hydrogen Sulfide</h3>
                <span className="text-xs text-red-400">
                  {displayValue(sensorData.h2s)}
                </span>
              </div>

              <MyRadialBar
                value={sensorData.h2s || 0}
                maxValue={100}
                colorScheme={
                  sensorData.h2s && sensorData.h2s > 15
                    ? "red_yellow_green"
                    : "category10"
                }
              />

              <div className="absolute bottom-[10%] left-1/2 transform -translate-x-1/2 p-2 text-5xl font-bold">
                {displayValue(sensorData.h2s)}
              </div>
            </div>

            {/* TEMP */}
            <div className="relative border border-gray-800 rounded p-2 bg-[#2A2C40] text-center">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-sm font-semibold">Temperature</h3>
                <span className="text-xs text-green-400">
                  {displayValue(sensorData.temp, "°C")}
                </span>
              </div>

              <MyRadialBar
                value={sensorData.temp || 0}
                maxValue={100}
                colorScheme="category10"
              />

              <div className="absolute bottom-[10%] left-1/2 transform -translate-x-1/2 p-2 text-5xl font-bold">
                {displayValue(sensorData.temp)}
              </div>
            </div>

            {/* HUMIDITY */}
            <div className="h-[50vh] relative border border-gray-800 rounded p-2 bg-[#2A2C40]">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-sm font-semibold">Humidity</h3>
                <span className="text-xs text-blue-400">
                  {displayValue(sensorData.hum, "%")}
                </span>
              </div>

              <MyRadialBar
                value={sensorData.hum || 0}
                maxValue={100}
                colorScheme="category10"
              />

              <div className="absolute bottom-[10%] left-1/2 transform -translate-x-1/2 p-2 text-5xl font-bold">
                {displayValue(sensorData.hum)}
              </div>
            </div>

          </div>
        </div>

        {/* ---------- CHARTS ---------- */}
        <div className="flex flex-row justify-center items-center mt-4">
          <div className="grid grid-cols-1 gap-4 p-4 text-white w-full">

            {/* Ammonia Chart */}
            <div className="flex flex-col border border-gray-800 rounded p-2 bg-[#2A2C40] h-[50vh]">
              <h3 className="text-3xl font-semibold text-center mt-2">
                Ammonia
              </h3>
              <MyLine
                data={[
                  {
                    id: "Ammonia",
                    color: "#fcd34d",
                    data: history.timestamps.map((t, i) => ({
                      x: t,
                      y: history.ammonia[i],
                    })),
                  },
                ]}
              />
            </div>

            {/* H2S Chart */}
            <div className="flex flex-col border border-gray-800 rounded p-2 bg-[#2A2C40] h-[50vh]">
              <h3 className="text-3xl font-semibold text-center mt-2">
                Hydrogen Sulfide
              </h3>
              <MyLine
                data={[
                  {
                    id: "H2S",
                    color: "#f87171",
                    data: history.timestamps.map((t, i) => ({
                      x: t,
                      y: history.h2s[i],
                    })),
                  },
                ]}
              />
            </div>

            {/* Temperature */}
            <div className="flex flex-col border border-gray-800 rounded p-2 bg-[#2A2C40] h-[50vh]">
              <h3 className="text-3xl font-semibold text-center mt-2">
                Temperature
              </h3>
              <MyLine
                data={[
                  {
                    id: "Temperature",
                    color: "#34d399",
                    data: history.timestamps.map((t, i) => ({
                      x: t,
                      y: history.temperature[i],
                    })),
                  },
                ]}
              />
            </div>

            {/* Humidity */}
            <div className="flex flex-col border border-gray-800 rounded p-2 bg-[#2A2C40] h-[50vh]">
              <h3 className="text-3xl font-semibold text-center mt-2">
                Humidity
              </h3>
              <MyLine
                data={[
                  {
                    id: "Humidity",
                    color: "#60a5fa",
                    data: history.timestamps.map((t, i) => ({
                      x: t,
                      y: history.humidity[i],
                    })),
                  },
                ]}
              />
            </div>

          </div>
        </div>

        {/* ---------- LAST 5 READINGS TABLE ---------- */}
        <div className="text-white mt-6 p-4 bg-gray-900 rounded">
          <h2 className="text-xl font-bold mb-4">Last 5 Readings</h2>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-800 text-gray-300">
                <th className="p-2 border border-gray-700">Time</th>
                <th className="p-2 border border-gray-700">NH₃ (ppm)</th>
                <th className="p-2 border border-gray-700">H₂S (ppm)</th>
                <th className="p-2 border border-gray-700">Temp (°C)</th>
                <th className="p-2 border border-gray-700">Humidity (%)</th>
              </tr>
            </thead>

            <tbody>
              {history.timestamps.slice(-5).map((t, i) => (
                <tr key={i} className="bg-gray-800 border border-gray-700">
                  <td className="p-2 border border-gray-700">{t}</td>
                  <td className="p-2 border border-gray-700">
                    {history.ammonia.slice(-5)[i]}
                  </td>
                  <td className="p-2 border border-gray-700">
                    {history.h2s.slice(-5)[i]}
                  </td>
                  <td className="p-2 border border-gray-700">
                    {history.temperature.slice(-5)[i]}
                  </td>
                  <td className="p-2 border border-gray-700">
                    {history.humidity.slice(-5)[i]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>

      </div>
    </>
  );
};