import { useLang } from "../../../i18n/LanguageContext";
import "./CheckoutProgress.css";

const STEPS = [
  { key: "address",  label: "checkout.address",  num: 1 },
  { key: "delivery", label: "checkout.delivery", num: 2 },
  { key: "payment",  label: "checkout.payment",  num: 3 },
];

export default function CheckoutProgress({ currentStep, completedSteps, onStepClick }) {
  const { t } = useLang();
  return (
    <div className="checkout-progress">
      {STEPS.map((step, i) => {
        const isCompleted = completedSteps.includes(step.key);
        const isCurrent   = currentStep === step.key;
        return (
          <div key={step.key} className="checkout-progress__item">
            <button
              className={`checkout-progress__step ${isCurrent ? "checkout-progress__step--current" : ""} ${isCompleted ? "checkout-progress__step--completed" : ""} ${!isCurrent && !isCompleted ? "checkout-progress__step--pending" : ""}`}
              onClick={() => isCompleted && onStepClick(step.key)}
              disabled={!isCompleted && !isCurrent}
              aria-current={isCurrent ? "step" : undefined}
            >
              <span className="checkout-progress__num">{isCompleted ? "✓" : step.num}</span>
              <span className="checkout-progress__label">{t(step.label)}</span>
            </button>
            {i < STEPS.length - 1 && <div className={`checkout-progress__line ${isCompleted ? "checkout-progress__line--done" : ""}`} />}
          </div>
        );
      })}
    </div>
  );
}
