import featureVectors from "../assets/feature_vectors.json";
import transations from "../assets/transactions.json";

const featureMapping = Object.fromEntries(
  featureVectors.map((fv) => [fv.transaction_id, fv]),
);

function evaluateAll(ruleDef, params) {
  return transations.map((txn) => {
    const feature = featureMapping[txn.transaction_id];
    const result = evaluate(txn, feature, params);
    return { ...txn, _fired: result.fired, _steps: result.steps, _fv: feature };
  });
}

function evaluate(txn, fv, p) {
  const pass = txn.amount > p.threshold;
  return { fired: pass, steps: [{ label: "Amount check", pass, expr: `amount (${txn.amount?.toFixed(2)}) > threshold (${p.threshold})` }] };
}

const lowSeverityAmount = 20;
const mediumSeverityAmount = 200;
const highSeverityAmount = 1000;
const criticalSeverityAmount = 20000000;

function firedTransactionAmount(severity){
  if(severity == "Low") {
    return lowSeverityAmount;
  } else if (severity == "Medium") {
    return mediumSeverityAmount;
  } else if (severity == "High") {
    return highSeverityAmount;
  } else {
    return criticalSeverityAmount;
  }
}

function firedTransactions(severity) {
  const amount = firedTransactionAmount(severity);
  return transations.filter(x => x.amount < amount);
}

export { firedTransactions, evaluateAll };
