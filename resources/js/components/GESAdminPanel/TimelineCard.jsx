import React from "react";

const steps = [
  "Registration",
  "Accreditation",
  "Voting Open",
  "Voting Ongoing",
  "Voting Closed",
  "Verification",
  "Publication",
];

export default function TimelineCard({ currentStep = 3 }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 w-full border border-blue-50">
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Election Execution Timeline</div>
      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-0 w-full">
        {steps.map((step, idx) => {
          const isDone = idx < currentStep;
          const isActive = idx === currentStep;
          return (
            <div key={step} className="flex items-center w-full">
              <div className="flex flex-col items-center md:flex-row md:items-center w-full">
                <div className={`w-8 h-8 flex items-center justify-center rounded-full border-2 font-bold text-sm
                  ${isDone ? 'bg-green-500 border-green-500 text-white' : isActive ? 'bg-blue-600 border-blue-600 text-white animate-pulse' : 'bg-white border-blue-200 text-blue-400'}`}>{isDone ? '\u2713' : idx + 1}</div>
                <span className={`mt-2 md:mt-0 md:ml-2 text-xs font-semibold ${isActive ? 'text-blue-700' : isDone ? 'text-green-600' : 'text-blue-300'}`}>{step}</span>
              </div>
              {idx < steps.length - 1 && <div className="flex-1 h-1 bg-blue-100 mx-2 md:mx-4 rounded" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
