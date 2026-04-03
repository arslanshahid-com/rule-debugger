import {
  NotificationsActiveOutlined as AlertIconMui,
  BlockOutlined as BlockIcon,
  BoltOutlined as BoltIcon,
  CancelOutlined as CancelIcon,
  CheckCircleOutline as CheckIcon,
  ExpandMore as ExpandMoreIcon,
  VisibilityOutlined as EyeIcon,
  SearchOutlined as SearchIcon,
  TimelineOutlined as TimelineIcon,
  TuneOutlined as TuneIcon,
} from "@mui/icons-material";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  AlertTitle,
  Box,
  Card,
  CardContent,
  Chip,
  Slider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import featureVectors from "../assets/feature_vectors.json";

const FV_MAP = Object.fromEntries(
  featureVectors.map((fv) => [fv.transaction_id, fv]),
);

const SEV_COLOR = {
  Critical: "error",
  High: "warning",
  Medium: "default",
  Low: "success",
};
const SEV_BG = {
  Critical: "#2a0f0f",
  High: "#2d1f04",
  Medium: "#1a1025",
  Low: "#0d2e1a",
};



// ── STAT CARD ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, color = "primary.main", sub }) {
  return (
    <Card sx={{ flex: 1, background: "#0d1322", border: "1px solid #1e2840" }}>
      <CardContent sx={{ p: "10px 14px !important" }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          {label}
        </Typography>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color,
            lineHeight: 1,
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          {value}
        </Typography>
        {sub && (
          <Typography variant="caption" color="text.secondary">
            {sub}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

// ── PARAM EDITOR xxxxxxxxxxxx ──────────────────────────────────────────────────────────────
function ParamEditor({ ruleDef, params, onChange }) {
  return (
    <Box sx={{ mt: 1 }}>
      <Typography
        variant="subtitle2"
        color="text.secondary"
        sx={{ mb: 1, display: "flex", alignItems: "center", gap: 0.5 }}
      >
        <TuneIcon sx={{ fontSize: 12 }} /> PARAMETERS
      </Typography>
      <Stack spacing={1.5}>
        {ruleDef.paramDefs?.map((pd) => (
          <Box key={pd.key}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mb: 0.5, display: "block" }}
            >
              {pd.label}
              {pd.hint && <span style={{ opacity: 0.6 }}> — {pd.hint}</span>}
            </Typography>
            {pd.type === "number" ? (
              <Stack direction="row" spacing={2} alignItems="center">
                <Slider
                  value={Number(params[pd.key]) || 0}
                  min={pd.min}
                  max={pd.max}
                  step={pd.step}
                  onChange={(_, v) => onChange(pd.key, v)}
                  size="small"
                  sx={{ flex: 1, color: "primary.main" }}
                  valueLabelDisplay="auto"
                />
                <TextField
                  value={params[pd.key]}
                  onChange={(e) => onChange(pd.key, Number(e.target.value))}
                  type="number"
                  size="small"
                  sx={{ width: 100 }}
                  inputProps={{
                    style: { fontSize: "0.72rem", padding: "4px 8px" },
                  }}
                />
              </Stack>
            ) : (
              <TextField
                value={
                  Array.isArray(params[pd.key])
                    ? params[pd.key].join(", ")
                    : params[pd.key]
                }
                onChange={(e) => {
                  const v = e.target.value;
                  const arr = v
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  onChange(pd.key, arr.length > 1 ? arr : v);
                }}
                size="small"
                fullWidth
                inputProps={{
                  style: { fontSize: "0.72rem", padding: "4px 8px" },
                }}
              />
            )}
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

// ── EVALUATION TRACE ──────────────────────────────────────────────────────────
function EvalTrace({ txn, ruleDef }) {
  if (!txn)
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          gap: 2,
          opacity: 0.4,
        }}
      >
        <TimelineIcon sx={{ fontSize: 40 }} />
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Click a transaction row
          <br />
          to inspect the evaluation trace
        </Typography>
      </Box>
    );

  const fv = FV_MAP[txn.transaction_id];

  const txnFields = [
    "transaction_id",
    "txn_date_time",
    "amount",
    "currency",
    "transaction_type",
    "merchant_country",
    "merchant_city",
    "merchant_description_condensed",
  ];
  const fvFields = [
    "transaction_count",
    "avg_transaction_amount",
    "hour_of_day",
    "day_of_week",
    "merchant_avg_transaction_amount",
  ];

  return (
    <Box sx={{ p: 1.5, overflow: "auto", height: "100%" }}>
    

      {/* Txn data */}
      <Accordion
        disableGutters
        defaultExpanded
        sx={{ background: "#0d1322", border: "1px solid #1e2840", mb: 1 }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon sx={{ fontSize: 16 }} />}
          sx={{ minHeight: 32, "& .MuiAccordionSummary-content": { my: 0 } }}
        >
          <Typography variant="subtitle2" color="text.secondary">
            TRANSACTION DATA
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 0, pb: 1 }}>
          {txnFields.map((k) => (
            <Stack
              direction="row"
              key={k}
              sx={{ py: 0.3, borderBottom: "1px solid #111a2e" }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ flex: "0 0 140px", fontSize: "0.62rem" }}
              >
                {k}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: k === "amount" ? "primary.light" : "text.primary",
                  fontWeight: k === "amount" ? 700 : 400,
                  fontSize: "0.62rem",
                }}
              >
                {txn[k] != null ? String(txn[k]) : "—"}
              </Typography>
            </Stack>
          ))}
        </AccordionDetails>
      </Accordion>

      {fv && (
        <Accordion
          disableGutters
          sx={{ background: "#0d1322", border: "1px solid #1e2840" }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon sx={{ fontSize: 16 }} />}
            sx={{ minHeight: 32, "& .MuiAccordionSummary-content": { my: 0 } }}
          >
            <Typography variant="subtitle2" color="text.secondary">
              FEATURE VECTOR
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 0, pb: 1 }}>
            {fvFields.map((k) => (
              <Stack
                direction="row"
                key={k}
                sx={{ py: 0.3, borderBottom: "1px solid #111a2e" }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ flex: "0 0 170px", fontSize: "0.62rem" }}
                >
                  {k}
                </Typography>
                <Typography variant="caption" sx={{ fontSize: "0.62rem" }}>
                  {fv[k] != null ? String(fv[k]) : "—"}
                </Typography>
              </Stack>
            ))}
          </AccordionDetails>
        </Accordion>
      )}
    </Box>
  );
}
export { EvalTrace, ParamEditor, StatCard };
