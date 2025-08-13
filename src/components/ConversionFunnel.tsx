// src/components/ConversionFunnel.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { analyticsManager, EVENTS } from "@/lib/analytics";

// Funnel stages
const FUNNEL_STAGES = [
  { id: 'page_view', name: 'Page Views' },
  { id: 'generate_click', name: 'Generate Clicks' },
  { id: 'minutes_generated', name: 'Minutes Generated' },
  { id: 'upgrade_click', name: 'Upgrade Clicks' },
  { id: 'upgrade_completed', name: 'Upgrades Completed' }
];

// Colors for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export function ConversionFunnel() {
  // Get analytics data
  const events = analyticsManager.getEvents();
  
  // Calculate funnel data
  const funnelData = FUNNEL_STAGES.map(stage => {
    let count = 0;
    
    switch (stage.id) {
      case 'page_view':
        count = events.filter(e => e.name === EVENTS.PAGE_VIEW).length;
        break;
      case 'generate_click':
        count = events.filter(e => e.name === EVENTS.BUTTON_CLICK && e.properties.buttonName === 'generate_minutes').length;
        break;
      case 'minutes_generated':
        count = events.filter(e => e.name === EVENTS.MINUTES_GENERATED).length;
        break;
      case 'upgrade_click':
        count = events.filter(e => e.name === EVENTS.UPGRADE_CLICKED).length;
        break;
      case 'upgrade_completed':
        count = events.filter(e => e.name === EVENTS.UPGRADE_COMPLETED).length;
        break;
    }
    
    return {
      name: stage.name,
      count
    };
  });
  
  // Calculate conversion rates
  const conversionRates = funnelData.map((stage, index) => {
    if (index === 0) return { name: stage.name, rate: '100%' };
    
    const previousCount = funnelData[index - 1].count;
    const rate = previousCount > 0 ? ((stage.count / previousCount) * 100).toFixed(1) + '%' : '0%';
    
    return {
      name: stage.name,
      rate
    };
  });
  
  // Pie chart data for event distribution
  const eventDistribution = Object.entries(
    events.reduce((acc, event) => {
      acc[event.name] = (acc[event.name] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, count]) => ({ name, value: count }));
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Conversion Funnel</CardTitle>
          <CardDescription>Track user journey from page view to conversion</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funnelData}
                layout="vertical"
                margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Users" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Conversion Rates</CardTitle>
            <CardDescription>Step-by-step conversion percentages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={conversionRates}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="rate" name="Conversion Rate" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Event Distribution</CardTitle>
            <CardDescription>Distribution of different event types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eventDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {eventDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Funnel Metrics</CardTitle>
          <CardDescription>Detailed conversion funnel metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Stage</th>
                  <th className="text-left py-2">Users</th>
                  <th className="text-left py-2">Conversion Rate</th>
                  <th className="text-left py-2">Drop-off</th>
                </tr>
              </thead>
              <tbody>
                {funnelData.map((stage, index) => {
                  const previousCount = index > 0 ? funnelData[index - 1].count : stage.count;
                  const conversionRate = previousCount > 0 ? ((stage.count / previousCount) * 100).toFixed(1) : '0';
                  const dropOff = previousCount - stage.count;
                  const dropOffRate = previousCount > 0 ? ((dropOff / previousCount) * 100).toFixed(1) : '0';
                  
                  return (
                    <tr key={stage.name} className="border-b">
                      <td className="py-2">{stage.name}</td>
                      <td className="py-2">{stage.count}</td>
                      <td className="py-2">{conversionRate}%</td>
                      <td className="py-2">{dropOff} ({dropOffRate}%)</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}