import React from 'react';
import { ResponsiveLine } from '@nivo/line';

// Single line data with sensor readings
const data = [
  {
    "id": "Sensor Reading",
    "color": "#00bcd4",
    "data": [
      { "x": "00:00", "y": 45 },
      { "x": "02:00", "y": 42 },
      { "x": "04:00", "y": 38 },
      { "x": "06:00", "y": 40 },
      { "x": "08:00", "y": 52 },
      { "x": "10:00", "y": 68 },
      { "x": "12:00", "y": 75 },
      { "x": "14:00", "y": 78 },
      { "x": "16:00", "y": 72 },
      { "x": "18:00", "y": 65 },
      { "x": "20:00", "y": 58 },
      { "x": "22:00", "y": 50 }
    ]
  }
]

interface LineChartProps {
  data?: typeof data;
  title?: string;
}

export const MyLine: React.FC<LineChartProps> = ({ 
  data: providedData = data,
  title 
}) => (
  <div style={{ height: '100%', width: '100%' }}>
    {title && <h3 style={{ color: 'white', textAlign: 'left', marginBottom: '10px' }}>{title}</h3>}
    <ResponsiveLine
      data={providedData}
      margin={{ top: 30, right: 30, bottom: 50, left: 60 }}
      xScale={{ type: 'point' }}
      yScale={{ 
        type: 'linear', 
        min: 0, // Set minimum to 0 to prevent area from going below x-axis
        max: 'auto', 
        stacked: false, 
        reverse: false 
      }}
      curve="monotoneX"
      axisTop={null}
      axisRight={null}
      axisBottom={{
        tickSize: 5,
        tickPadding: 5,
        tickRotation: 0,
        legend: 'Time',
        legendOffset: 36,
        legendPosition: 'middle'
      }}
      axisLeft={{
        tickSize: 5,
        tickPadding: 5,
        tickRotation: 0,
        legend: 'Value',
        legendOffset: -40,
        legendPosition: 'middle'
      }}
      colors={{ scheme: 'category10' }}
      lineWidth={3}
      pointSize={8}
      pointColor={{ theme: 'background' }}
      pointBorderWidth={2}
      pointBorderColor={{ from: 'seriesColor' }}
      pointLabelYOffset={-12}
      enableArea={true}
      areaOpacity={0.15}
      areaBaselineValue={0} // Explicitly set the baseline for the area
      enableGridX={false}
      enableCrosshair={true}
      useMesh={true}
      animate={true}
      motionConfig="gentle"
      theme={{
        text: {
          fill: 'white',
        },
        axis: {
          domain: {
            line: {
              stroke: 'rgba(255, 255, 255, 0.4)',
            },
          },
          legend: {
            text: {
              fill: 'white',
              fontSize: 12,
            },
          },
          ticks: {
            line: {
              stroke: 'rgba(255, 255, 255, 0.2)',
            },
            text: {
              fill: 'white',
              fontSize: 11,
            },
          },
        },
        grid: {
          line: {
            stroke: 'rgba(255, 255, 255, 0.1)',
          },
        },
        legends: {
          text: {
            fill: 'white',
            fontSize: 12,
          },
        },
        tooltip: {
          container: {
            background: 'rgba(32, 33, 51, 0.9)',
            color: 'white',
            fontSize: 12,
            borderRadius: 4,
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
            padding: 8,
          },
        },
      }}
      tooltip={({ point }) => (
        <div
          style={{
            background: 'rgba(32, 33, 51, 0.95)',
            padding: '10px 14px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'white',
            fontSize: '13px',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)'
          }}
        >
          <div style={{ marginBottom: '4px', color: 'rgba(255, 255, 255, 0.8)' }}>Time</div>
          <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>{point.data.x}</div>
          <div style={{ marginBottom: '4px', color: 'rgba(255, 255, 255, 0.8)' }}>Value</div>
          <div style={{ fontWeight: 'bold', color: point.seriesColor }}>{point.data.y}</div>
        </div>
      )}
      legends={[]}
    />
  </div>
);
