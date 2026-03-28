import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    ramp_vote_load: {
      executor: 'ramping-vus',
      startVUs: 10,
      stages: [
        { duration: '30s', target: 100 },
        { duration: '1m', target: 300 },
        { duration: '1m', target: 600 },
        { duration: '30s', target: 0 },
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1200'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8000';
const TOKEN = __ENV.VOTER_TOKEN || '';
const ELECTION_ID = Number(__ENV.ELECTION_ID || 1);
const CANDIDATE_ID = Number(__ENV.CANDIDATE_ID || 1);

export default function () {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: TOKEN ? `Bearer ${TOKEN}` : '',
  };

  const payload = JSON.stringify({
    election_id: ELECTION_ID,
    candidate_id: CANDIDATE_ID,
  });

  const response = http.post(`${BASE_URL}/api/votes`, payload, { headers });

  check(response, {
    'status is success or guarded': (r) => [201, 400, 401, 403, 409, 429].includes(r.status),
    'response under 2s': (r) => r.timings.duration < 2000,
  });

  sleep(1);
}
