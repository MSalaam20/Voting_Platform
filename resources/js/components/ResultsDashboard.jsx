import React, { useEffect, useState, useMemo } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend, ArcElement);

export default function ResultsDashboard({ electionId, apiBase = '/api', pollMs = 5000, useEcho = true, endpoint }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const url = endpoint || `${apiBase}/elections/${electionId}/results`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to load results');
        const json = await res.json();
        if (active) {
          setData(json);
          setLoading(false);
        }
      } catch (e) {
        if (active) setError(e.message);
      }
    };
    fetchData();

    let id;
    if (window.Echo && useEcho) {
      const channel = window.Echo.channel(`election.${electionId}.stats`);
      channel.listen('.VoteCast', (payload) => {
        setData((prev) => {
          const summary = prev?.summary || {};
          return {
            summary: {
              ...summary,
              votes_cast: payload.votes_cast,
              remaining: payload.remaining,
              turnout: payload.turnout,
              accredited: summary.accredited ?? payload.votes_cast + payload.remaining,
              population: summary.population ?? summary.registered,
              registered: summary.registered ?? summary.accredited,
            },
            candidates: prev?.candidates || [],
            total_votes: payload.votes_cast,
          };
        });
      });
      return () => {
        active = false;
        channel.stopListening('.VoteCast');
      };
    } else {
      id = setInterval(fetchData, pollMs);
      return () => {
        active = false;
        clearInterval(id);
      };
    }
  }, [electionId, apiBase, pollMs, useEcho, endpoint]);

  const barData = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.candidates.map(c => c.name),
      datasets: [
        {
          label: 'Votes',
          data: data.candidates.map(c => c.votes),
          backgroundColor: '#3b82f6',
        },
      ],
    };
  }, [data]);

  const doughnutData = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.candidates.map(c => c.name),
      datasets: [
        {
          data: data.candidates.map(c => c.percentage),
          backgroundColor: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'],
        },
      ],
    };
  }, [data]);

  if (loading) return <p>Loading results...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!data) return null;

  return (
    <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <div>
        <h3>Votes per Candidate</h3>
        {data.candidates.length ? <Bar data={barData} /> : <p className="muted">Candidate breakdown hidden until election closes.</p>}
      </div>
      <div>
        <h3>Vote Share (%)</h3>
        {data.candidates.length ? <Doughnut data={doughnutData} /> : <p className="muted">Vote share will appear after election closes.</p>}
      </div>
      <div>
        <h3>Turnout</h3>
        <ul>
          <li>Population: {data.summary.population}</li>
          <li>Registered: {data.summary.registered}</li>
          <li>Accredited: {data.summary.accredited}</li>
          <li>Votes cast: {data.summary.votes_cast}</li>
          <li>Remaining: {data.summary.remaining}</li>
          <li>Turnout: {data.summary.turnout}%</li>
        </ul>
      </div>
    </div>
  );
}
