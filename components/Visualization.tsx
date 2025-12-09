import React, { useMemo } from 'react';
import { 
  ComposedChart, Line, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  ScatterChart, Scatter, ZAxis, CartesianGrid, Legend
} from 'recharts';
import { Worry, WorryStatus } from '../types';

interface VisualizationProps {
  worries: Worry[];
}

// Custom Shape for the Timeline/Range Chart
// This draws a line from Start Date (cx) to End Date, and places the icon.
const CustomRangeShape = (props: any) => {
  const { cx, cy, payload, xAxis } = props;
  
  // Safety check: if chart isn't ready or props are missing, don't crash
  if (cx === undefined || cy === undefined) return null;

  // Calculate the X coordinate for the resolution date safely
  let xEnd = cx;
  if (xAxis && typeof xAxis.scale === 'function' && payload.endTimestamp) {
    xEnd = xAxis.scale(payload.endTimestamp);
  }
  
  // Determine color based on intensity
  const color = payload.intensity >= 8 ? '#f87171' : payload.intensity >= 5 ? '#fbbf24' : '#34d399';
  const width = Math.max(xEnd - cx, 0);

  return (
    <g>
      {/* The Duration Line - Only draw if we have a valid width */}
      {width > 0 && (
        <line 
          x1={cx} 
          y1={cy} 
          x2={xEnd} 
          y2={cy} 
          stroke={color} 
          strokeWidth={3} 
          strokeOpacity={0.6}
          strokeLinecap="round"
        />
      )}
      
      {/* The Start Dot (tiny) */}
      <circle cx={cx} cy={cy} r={3} fill={color} opacity={0.5} />

      {/* The Icon */}
      <text 
        x={cx} 
        y={cy} 
        dy={5} 
        dx={-10}
        textAnchor="middle" 
        fontSize={20}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {payload.icon}
      </text>
    </g>
  );
};

export const Visualization: React.FC<VisualizationProps> = ({ worries }) => {
  const resolvedWorries = worries.filter(w => w.status === WorryStatus.RESOLVED);

  // Data for the Cumulative Chart (The Gap)
  const cumulativeData = useMemo(() => {
    let count = 0;
    return resolvedWorries
      .sort((a, b) => new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime())
      .map((w, index) => {
        count++;
        return {
          name: w.title,
          date: new Date(w.dateCreated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          predicted: count, // Cumulative count of worries
          actual: 0, // Actual bad outcomes (always 0)
          tooltipTitle: w.title,
          tooltipOutcome: w.resolutionOutcome
        };
      });
  }, [resolvedWorries]);

  // Data for the Range/Scatter Chart
  const scatterData = useMemo(() => {
    return resolvedWorries.map((w) => ({
      x: new Date(w.dateCreated).getTime(), // Start Time
      endTimestamp: new Date(w.dateResolved!).getTime(), // End Time
      y: w.intensity,
      z: 100,
      icon: w.icon || '💭',
      name: w.title,
      outcome: w.resolutionOutcome,
      durationHours: (new Date(w.dateResolved!).getTime() - new Date(w.dateCreated).getTime()) / (1000 * 60 * 60)
    }));
  }, [resolvedWorries]);

  // Calculate domain for X axis to ensure everything fits
  const timeDomain = useMemo(() => {
    if (scatterData.length === 0) return ['auto', 'auto'];
    const minTime = Math.min(...scatterData.map(d => d.x));
    const maxTime = Math.max(...scatterData.map(d => d.endTimestamp));
    // Add padding
    const padding = Math.max((maxTime - minTime) * 0.05, 3600000); // at least 1 hour padding
    return [minTime - padding, maxTime + padding];
  }, [scatterData]);

  if (resolvedWorries.length < 2) {
    return (
      <div className="flex items-center justify-center h-64 border-2 border-dashed border-slate-700 rounded-xl bg-slate-800/20">
        <p className="text-slate-500">Log and resolve a few worries to unlock the timeline.</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      // Check if it's the scatter chart or the cumulative chart
      const isScatter = payload[0].payload.durationHours !== undefined;

      if (isScatter) {
        const data = payload[0].payload;
        const duration = data.durationHours < 1 
          ? `${Math.round(data.durationHours * 60)} mins` 
          : `${Math.round(data.durationHours)} hours`;

        return (
          <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl z-50 max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{data.icon}</span>
              <p className="text-white font-bold leading-tight">{data.name}</p>
            </div>
            <div className="space-y-1 text-sm">
              <p className="text-red-400">Fear Level: {data.y}/10</p>
              <p className="text-blue-400">Lasted: {duration}</p>
              <p className="text-green-400">Reality: {data.outcome}</p>
            </div>
          </div>
        );
      } else {
        // Cumulative Chart Tooltip
        const data = payload[0].payload;
        return (
          <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl z-50">
             <p className="text-slate-400 text-xs mb-1">{data.date}</p>
             <p className="text-white font-bold mb-2">{data.tooltipTitle}</p>
             <div className="space-y-1 text-xs">
                <p className="text-red-400">Prediction #{data.predicted}: "Something bad will happen"</p>
                <p className="text-green-400">Reality: {data.tooltipOutcome || "Nothing bad happened"}</p>
             </div>
          </div>
        );
      }
    }
    return null;
  };

  return (
    <div className="space-y-8">
      
      {/* Chart 1: The Prediction vs Reality Gap */}
      <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
        <h3 className="text-lg font-medium text-slate-300 mb-2">The Anxiety Gap</h3>
        <p className="text-sm text-slate-500 mb-6">
          This chart is your evidence. The <span className="text-red-400 font-bold">Red Area</span> tracks how many times your brain predicted a disaster. 
          The <span className="text-green-400 font-bold">Green Line</span> tracks how many times it actually happened.
          <br/><span className="italic text-slate-600">The widening gap is proof that your thoughts are not facts.</span>
        </p>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={cumulativeData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f87171" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#f87171" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#64748b" fontSize={10} tick={{ fill: '#94a3b8' }} />
              <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} label={{ value: 'Total Events', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="plainline" />
              
              <Area 
                type="monotone" 
                dataKey="predicted" 
                name="Predicted Disasters" 
                stroke="#f87171" 
                fill="url(#colorPredicted)" 
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="actual" 
                name="Actual Disasters" 
                stroke="#4ade80" 
                strokeWidth={3} 
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: False Alarm Density */}
      <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
        <h3 className="text-lg font-medium text-slate-300 mb-2">False Alarm Density</h3>
        <p className="text-sm text-slate-500 mb-6">
          Review the history of your fears. See how the intensity (Height) and duration (Width) of your worries have changed over time.
        </p>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 30, bottom: 40, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis 
                type="number" 
                dataKey="x" 
                name="Timeline" 
                domain={timeDomain}
                tickFormatter={(unixTime) => new Date(unixTime).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                axisLine={{ stroke: '#475569' }}
              />
              <YAxis 
                type="number" 
                dataKey="y" 
                name="Intensity" 
                domain={[0, 11]} 
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={{ stroke: '#475569' }}
                label={{ value: 'Fear Intensity', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
              />
              <ZAxis type="number" dataKey="z" range={[50, 50]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <Scatter 
                name="Worries" 
                data={scatterData} 
                shape={<CustomRangeShape />} 
                animationDuration={1000}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};