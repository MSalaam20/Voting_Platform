import React, { useState } from "react";

export default function Login() {
  const [input, setInput] = useState("");
  const [step, setStep] = useState(1);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleSend = () => {
    // Simulate sending code
    setMsg("A secure code has been sent to your email or phone.");
    setStep(2);
    setErr("");
  };

  const handleVerify = () => {
    // Simulate verification
    if (input.length < 4) {
      setErr("Please enter a valid code.");
      return;
    }
    setMsg("Verification successful! Redirecting to your dashboard...");
    setErr("");
    // Redirect logic here
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-blue-50 to-white p-4">
      <div className="bg-white rounded shadow p-6 w-full max-w-md flex flex-col items-center">
        <img src="/logo.png" alt="Project Logo" className="h-12 mb-4" />
        <h2 className="text-2xl font-bold text-blue-800 mb-2">Secure Voter Login</h2>
        <p className="text-gray-700 mb-4 text-center">Enter your invitation code or request a one-time passcode (OTP) to access your voter dashboard.</p>
        {step === 1 && (
          <>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full mb-2"
              placeholder="Invitation code or email/phone"
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button
              className="bg-blue-700 text-white px-4 py-2 rounded w-full hover:bg-blue-800 transition"
              onClick={handleSend}
            >
              Send Code
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full mb-2"
              placeholder="Enter secure code"
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button
              className="bg-blue-700 text-white px-4 py-2 rounded w-full hover:bg-blue-800 transition"
              onClick={handleVerify}
            >
              Verify
            </button>
          </>
        )}
        {msg && <div className="text-green-700 mt-2 text-center">{msg}</div>}
        {err && <div className="text-red-600 mt-2 text-center">{err}</div>}
        <div className="text-xs text-gray-500 mt-4 text-center">
          <div>Never share your code or credentials with anyone.</div>
          <div>Need help? <a href="#help" className="text-blue-600 underline">Contact support</a></div>
        </div>
      </div>
    </div>
  );
}
