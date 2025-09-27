"use client";

import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface ResultsRadarChartProps {
  data: {
    subject: string;
    A: number;
    fullMark: number;
  }[];
}

// Use React.forwardRef para permitir que o ref seja anexado a um elemento DOM
const ResultsRadarChart = React.forwardRef<HTMLDivElement, ResultsRadarChartProps>(({ data }, ref) => {
  return (
    <div ref={ref} style={{ width: '100%', height: '100%' }}> {/* Anexar o ref a esta div */}
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="60%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
          <PolarRadiusAxis angle={30} domain={[0, 'dataMax + 1']} tick={false} axisLine={false} />
          <Radar name="Resultados" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
});

ResultsRadarChart.displayName = 'ResultsRadarChart'; // Adicionar display name para melhor depuração

export default ResultsRadarChart;