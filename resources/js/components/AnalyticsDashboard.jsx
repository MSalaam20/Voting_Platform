import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import api from '../api';
import Alert from './Alert';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function AnalyticsDashboard({ electionId }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAnalytics();
    const interval = setInterval(loadAnalytics, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, [electionId]);

  const loadAnalytics = async () => {
    try {
      const res = await api.get(`/analytics/election/${electionId}`);
      setAnalytics(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading analytics...</p>;
  if (error) return <Alert type="error" message={error} />;
  if (!analytics) return <p>No data available</p>;

  const summary = analytics.summary || {
    population: analytics.population || 0,
    registered: analytics.registered || 0,
    accredited: analytics.accredited || 0,
    votes_cast: analytics.votes_cast || 0,
    remaining: analytics.remaining || 0,
    turnout_percent: analytics.turnout_percent || analytics.turnout || 0,
  };
  const live_stats = analytics.live_stats || null;
  const turnout = analytics.turnout || { hourly: [] };
  const voting_trend = analytics.voting_trend || [];
  const candidate_performance = analytics.candidate_performance || [];
  const peak_voting_times = analytics.peak_voting_times || [];

  // Chart data for voting trend
  const trendChartData = {
    labels: voting_trend.map((_, i) => `Vote ${i + 1}`),
    datasets: [
      {
        label: 'Cumulative Votes',
        data: voting_trend.map((item) => item.cumulative_votes),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };

  // Chart data for hourly votes
  const hourlyData = turnout.hourly || [];
  const hourlyChartData = {
    labels: hourlyData.map((item) => `${item.hour}:00`),
    datasets: [
      {
        label: 'Votes per Hour',
        data: hourlyData.map((item) => item.count),
        backgroundColor: '#10b981',
      },
    ],
  };

  // Chart data for candidate performance
  const candidateChartData = {
    labels: candidate_performance.map((c) => c.name),
    datasets: [
      {
        label: 'Votes',
        data: candidate_performance.map((c) => c.votes),
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      },
    ],
  };

  // Turnout chart
  const turnoutChartData = {
    labels: ['Voted', 'Not Voted'],
    datasets: [
      {
        data: [summary.votes_cast || 0, summary.remaining || 0],
        backgroundColor: ['#10b981', '#d1d5db'],
      },
    ],
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Election Analytics</h2>

      {/* Live Statistics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card">
          <h4>Population</h4>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>{summary.population}</div>
        </div>
        <div className="card">
          <h4>Registered Voters</h4>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#8b5cf6' }}>{summary.registered}</div>
        </div>
        <div className="card">
          <h4>Accredited Voters</h4>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>{summary.accredited}</div>
        </div>
        <div className="card">
          <h4>Votes Cast</h4>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>{summary.votes_cast}</div>
        </div>
        <div className="card">
          <h4>Remaining</h4>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ef4444' }}>{summary.remaining}</div>
        </div>
        <div className="card">
          <h4>Turnout</h4>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#06b6d4' }}>{summary.turnout_percent || 0}%</div>
        </div>
      </div>

      {/* Live Stats */}
      {live_stats && (
        <div className="card" style={{ marginBottom: '30px' }}>
          <h3>Live Statistics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div>
              <strong>Election Status:</strong>
              <div className="muted">{live_stats.election_status}</div>
            </div>
            <div>
              <strong>Time Remaining:</strong>
              <div className="muted">{live_stats.time_remaining_percent}%</div>
            </div>
            <div>
              <strong>Votes in Last Hour:</strong>
              <div className="muted">{live_stats.votes_in_last_hour}</div>
            </div>
            <div>
              <strong>Votes/Minute (Avg):</strong>
              <div className="muted">{live_stats.votes_per_minute_average}</div>
            </div>
            {live_stats.current_leading_candidate && (
              <div>
                <strong>Leading Candidate:</strong>
                <div className="muted">{live_stats.current_leading_candidate.name} ({live_stats.current_leading_candidate.votes})</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        {/* Cumulative Votes Trend */}
        <div className="card">
          <h3>Voting Trend (Cumulative)</h3>
          {voting_trend.length > 0 ? (
            <Line data={trendChartData} options={{ responsive: true, maintainAspectRatio: true }} />
          ) : (
            <p className="muted">No voting trend data yet.</p>
          )}
        </div>

        {/* Hourly Votes */}
        <div className="card">
          <h3>Votes per Hour</h3>
          {hourlyData.length > 0 ? (
            <Bar data={hourlyChartData} options={{ responsive: true, maintainAspectRatio: true }} />
          ) : (
            <p className="muted">No hourly turnout data yet.</p>
          )}
        </div>

        {/* Candidate Performance */}
        <div className="card">
          <h3>Votes per Candidate</h3>
          {candidate_performance.length > 0 ? (
            <Bar
              data={candidateChartData}
              options={{ responsive: true, maintainAspectRatio: true, indexAxis: 'y' }}
            />
          ) : (
            <p className="muted">No candidate vote data yet.</p>
          )}
        </div>

        {/* Turnout Doughnut */}
        <div className="card">
          <h3>Turnout Distribution</h3>
          <Doughnut data={turnoutChartData} options={{ responsive: true, maintainAspectRatio: true }} />
        </div>
      </div>

      {/* Peak Voting Times */}
      {peak_voting_times && peak_voting_times.length > 0 && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>Peak Voting Times</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #ddd' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Time Period</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Votes</th>
              </tr>
            </thead>
            <tbody>
              {peak_voting_times.map((peak, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px' }}>{peak.time_label}</td>
                  <td style={{ padding: '10px' }}>{peak.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Candidate Rankings */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3>Candidate Rankings</h3>
        {candidate_performance.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Rank</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Candidate</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Votes</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {candidate_performance.map((candidate, idx) => (
                <tr key={candidate.id || idx} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{candidate.rank || idx + 1}</td>
                  <td style={{ padding: '10px' }}>{candidate.name}</td>
                  <td style={{ padding: '10px' }}>{candidate.votes}</td>
                  <td style={{ padding: '10px' }}>{candidate.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted">No ranking data available yet.</p>
        )}
      </div>
    </div>
  );
}
