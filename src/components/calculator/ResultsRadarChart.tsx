import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface RadarChartData {
  subject: string;
  score: number;
}

interface ResultsRadarChartProps {
  data: RadarChartData[];
}

const ResultsRadarChart = React.forwardRef<HTMLDivElement, ResultsRadarChartProps>(({ data }, ref) => {
  if (!data || data.length < 3) {
    return (
      <Card ref={ref}>
        <CardHeader>
          <CardTitle>Perfil Funcional do Traço</CardTitle>
          <CardDescription>
            Adicione pelo menos 3 materiais com funções distintas para gerar o gráfico.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64 text-muted-foreground">
          Dados insuficientes para o gráfico.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card ref={ref}>
      <CardHeader>
        <CardTitle>Perfil Funcional do Traço</CardTitle>
        <CardDescription>
          Visualização das propriedades funcionais baseada nos materiais selecionados.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-80 w-full p-0">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
            <PolarRadiusAxis angle={30} domain={[0, 'dataMax + 1']} tick={false} axisLine={false} />
            <Radar
              name="Materiais"
              dataKey="score"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.6}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                borderColor: 'hsl(var(--border))',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
});

export default ResultsRadarChart;