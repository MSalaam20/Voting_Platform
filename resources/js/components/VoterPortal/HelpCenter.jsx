import React from "react";

export default function HelpCenter() {
  return (
    <div className="flex flex-col gap-2">
      <div className="bg-white border border-gray-200 rounded p-3">
        <div className="font-semibold text-blue-800 mb-1">Need Assistance?</div>
        <div className="text-gray-700 text-sm mb-2">If you have questions or need help, please contact our support team or visit the FAQ section.</div>
        <a href="mailto:support@openvoting.org" className="text-blue-700 underline">Email Support</a>
        <a href="#faq" className="text-blue-700 underline mt-1">View FAQ</a>
      </div>
    </div>
  );
}
