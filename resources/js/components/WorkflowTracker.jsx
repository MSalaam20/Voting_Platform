import React from 'react';

export default function WorkflowTracker({ steps, activeStep, onStepClick }) {
  return (
    <section className="cc-workflow" aria-label="Workflow progression tracker">
      <div className="cc-workflow-rail" role="navigation" aria-label="Election setup steps">
        {steps.map((step, index) => {
          const status = step.done ? 'done' : activeStep === step.id ? 'active' : 'pending';
          return (
            <button
              key={step.id}
              type="button"
              className={`cc-workflow-step status-${status}`}
              onClick={() => onStepClick(step)}
            >
              <span className="cc-workflow-step-index">{index + 1}</span>
              <span className="cc-workflow-step-label">{step.label}</span>
              <span className="cc-workflow-step-status">{step.done ? 'Complete' : activeStep === step.id ? 'In Progress' : 'Pending'}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
