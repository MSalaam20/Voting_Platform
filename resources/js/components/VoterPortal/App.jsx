import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./LandingPage";
import Login from "./Login";
import Dashboard from "./Dashboard";
import ElectionList from "./ElectionList";
import ElectionDetails from "./ElectionDetails";
import VotingFlow from "./VotingFlow";
import BallotStatus from "./BallotStatus";
import HelpCenter from "./HelpCenter";
import TransparencyInfo from "./TransparencyInfo";
import PrivacyNotice from "./PrivacyNotice";

export default function VoterPortalApp() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/elections" element={<ElectionList />} />
      <Route path="/elections/:id" element={<ElectionDetails />} />
      <Route path="/vote" element={<VotingFlow />} />
      <Route path="/ballot-status" element={<BallotStatus />} />
      <Route path="/help" element={<HelpCenter />} />
      <Route path="/transparency" element={<TransparencyInfo />} />
      <Route path="/privacy" element={<PrivacyNotice />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
