import {
  Chip
} from "@mui/material";

const Severity_Colors = {
  Critical: "error",
  High: "warning",
  Medium: "default",
  Low: "success",
};

function SeverityChip({ severity }) {
  return (
    <Chip
      label={severity}
      color={Severity_Colors[severity] || "default"}
      size="small"
      variant="outlined"
      sx={{ height: 18, fontSize: "0.58rem", letterSpacing: "0.1em" }}
    />
  );
}

export default SeverityChip;