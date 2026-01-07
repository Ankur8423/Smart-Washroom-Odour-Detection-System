import React from 'react';
import { ResponsiveRadialBar } from '@nivo/radial-bar';

// Generate sensor data with provided value and max
const generateSensorData = (value: number, max: number = 100) => [
  {
    "id": "Current",
    "data": [
      {
        "x": "Value",
        "y": value
      }
    ]
  },
  {
    "id": "Maximum",
    "data": [
      {
        "x": "Value",
        "y": max
      }
    ]
  }
];

interface RadialBarProps {
  value?: number;
  maxValue?: number;
  colorScheme?: 'nivo' | 'category10' | 'accent' | 'dark2' | 'paired' | 'pastel1' | 'pastel2' | 'set1' | 'set2' | 'set3' | 'red_yellow_green'| 'greens';
}

export const MyRadialBar: React.FC<RadialBarProps> = ({ 
  value = 75, 
  maxValue = 100,
  colorScheme = 'category10'
}) => {
  const data = generateSensorData(value, maxValue);
  
  return (
    <ResponsiveRadialBar
      data={data}
      valueFormat=">-.0f"
      padding={0.2}
      cornerRadius={2}
      startAngle={-90}
      endAngle={90}
      margin={{ top: 0, right: 30, bottom: 10, left: 30 }}
      radialAxisStart={{ 
        tickSize: 3, 
        tickPadding: 3, 
        tickRotation: 0
      }}
      circularAxisOuter={{ 
        tickSize: 3, 
        tickPadding: 8, 
        tickRotation: 0
      }}
      theme={{
        text: {
          fill: 'white',
        },
        axis: {
          ticks: {
            text: {
              fill: 'white',
            },
          },
        },
        legends: {
          text: {
            fill: 'white',
          },
        },
        labels: {
          text: {
            fill: 'white',
          },
        },
      }}
      enableLabels={true}
      colors={{ scheme: colorScheme }}
      motionConfig="gentle"
      isInteractive={true}
      tooltip={({ bar }) => (
        <div style={{ 
          background: 'white', 
          padding: '8px', 
          border: '1px solid #ccc',
          color: 'black',
          fontSize: '12px',
          borderRadius: '4px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}>
          {bar.id}: {bar.value}
        </div>
      )}
    />
  );
}