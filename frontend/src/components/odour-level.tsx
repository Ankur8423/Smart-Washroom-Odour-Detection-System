import React from "react";

interface OdourProps {
  level: number;
  status: string;
}

export default function OdourLevelBox({ level, status }: OdourProps) {
  const colors: any = {
    1: "bg-green-500",
    2: "bg-yellow-400",
    3: "bg-red-500"
  };

  return (
    <div className={`p-4 rounded-lg text-white text-center ${colors[level]}`}>
      <h2 className="text-xl font-bold">LEVEL - {level}</h2>
      <p className="text-md">{status}</p>
    </div>
  );
}
