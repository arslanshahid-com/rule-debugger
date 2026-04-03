import {
  BoltOutlined as BoltIcon,
  SearchOutlined as SearchIcon,
  Security as SecurityIcon,
  TimelineOutlined as TimelineIcon,
} from "@mui/icons-material";
import {
  Box,
  Chip,
  CssBaseline,
  Divider,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  LinearProgress,
  List,
  ListItemButton,
  MenuItem,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  ThemeProvider,
  Tooltip,
  Typography,
} from "@mui/material";
import { useCallback, useMemo, useState } from "react";

// import rulesDefs from "./assets/example_rules.json";

import { firedTransactions } from "./core/helper";

import theme from "./core/theme";

import { EvalTrace, StatCard } from "./components/Components";

import ActionChip from "./components/ActionChip";
import SeverityChip from "./components/SeverityChip";

// import {RAW_FEATURE_VECTORS, RAW_TRANSACTIONS} from "./assets/data.js";

import RULE_DEFS from "./assets/example_rules.json";
import RAW_TRANSACTIONS from "./assets/transactions.json";

function App() {
  const [activeRuleIdx, setActiveRuleIdx] = useState(null);

  const [selectedTxnId, setSelectedTxnId] = useState(null);
  const [selectedSeverity, setSelectedSeverity] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterCountry, setFilterCountry] = useState("");
  const [showFiredOnly, setShowFiredOnly] = useState(false);
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState(null);
  const [rightTab, setRightTab] = useState(0);

  const activeRule = activeRuleIdx !== null ? RULE_DEFS[activeRuleIdx] : null;

  const rulesDefs = RULE_DEFS;

  // ── DATA ──────────────────────────────────────────────────────────────────────

  // const FV_MAP = Object.fromEntries(
  //   RAW_FEATURE_VECTORS?.map((fv) => [fv.transaction_id, fv]),
  // );

  // Evaluate
  const evaluated = useMemo(() => {
    if (!activeRule) return [];
    return firedTransactions(selectedSeverity);
    //return evaluateAll(activeRule, params);
  }, [activeRule]);
  //}, [activeRule, params]);

  const firedCount = useMemo(
    () => firedTransactions(selectedSeverity).length,
    [evaluated],
  );
  const fireRate = evaluated.length
    ? ((firedCount / evaluated.length) * 100).toFixed(1)
    : "0.0";

  // Filter + sort
  const filtered = useMemo(() => {
    let rows = evaluated;
    if (showFiredOnly) rows = rows.filter((t) => t._fired);
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (t) =>
          (t.transaction_id || "").toLowerCase().includes(q) ||
          (t.merchant_description_condensed || "").toLowerCase().includes(q) ||
          (t.sender_account_id || "").toLowerCase().includes(q),
      );
    }
    if (filterType)
      rows = rows.filter((t) => t.transaction_type === filterType);
    if (filterCountry)
      rows = rows.filter((t) => t.merchant_country === filterCountry);
    if (orderBy) {
      rows = [...rows].sort((a, b) => {
        let av = a[orderBy],
          bv = b[orderBy];
        if (av == null) av = "";
        if (bv == null) bv = "";
        const cmp =
          typeof av === "number"
            ? av - bv
            : String(av).localeCompare(String(bv));
        return order === "asc" ? cmp : -cmp;
      });
    }
    return rows;
  }, [
    evaluated,
    showFiredOnly,
    search,
    filterType,
    filterCountry,
    order,
    orderBy,
  ]);

  const handleSort = (col) => {
    if (orderBy === col) setOrder((o) => (o === "asc" ? "desc" : "asc"));
    else {
      setOrderBy(col);
      setOrder("asc");
    }
  };

  const updateParam = useCallback((ruleId, key, value) => {
    setParamsMap((prev) => ({
      ...prev,
      [ruleId]: { ...prev[ruleId], [key]: value },
    }));
  }, []);

  const selectedTxn = selectedTxnId
    ? RAW_TRANSACTIONS?.find((t) => t.transaction_id === selectedTxnId)
    : null;

  const SIDEBAR_W = 270;
  const TRACE_W = 300;

  const SortLabel = ({ col, label }) => (
    <TableSortLabel
      active={orderBy === col}
      direction={orderBy === col ? order : "asc"}
      onClick={() => handleSort(col)}
      sx={{ "& .MuiTableSortLabel-icon": { fontSize: 10 } }}
    >
      {label}
    </TableSortLabel>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <link
        href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          bgcolor: "background.default",
          overflow: "hidden",
        }}
      >
        {/* ── TOP BAR ── */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            px: 2.5,
            py: 1,
            bgcolor: "#0b0f1c",
            borderBottom: "1px solid #1a2035",
            flexShrink: 0,
            zIndex: 10,
          }}
        >
          {/* Todo Move to separate component header */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <SecurityIcon sx={{ color: "primary.main", fontSize: 20 }} />
            <Typography
              variant="h6"
              sx={{
                fontSize: "0.85rem",
                color: "primary.light",
                letterSpacing: "0.12em",
              }}
            >
              RULE DEBUGGER
            </Typography>
            <Chip
              label="v2.4"
              size="small"
              sx={{
                height: 16,
                fontSize: "0.55rem",
                bgcolor: "#1a2840",
                color: "#3d8ef8",
              }}
            />
          </Stack>

          {/* Todo Move to separate component navbar */}
          <Divider
            orientation="vertical"
            flexItem
            sx={{ borderColor: "#1e2840" }}
          />
          <Typography variant="caption" color="text.secondary">
            Fraud Detection Engine
          </Typography>

          <Box sx={{ flex: 1 }} />

          <Stack direction="row" spacing={3} alignItems="center">
            {[
              { label: "TRANSACTIONS", val: "500" },
              { label: "RULES", val: "7" },
              {
                label: "FIRING",
                val: activeRule ? String(firedCount) : "—",
                color: "primary.light",
              },
              {
                label: "FIRE RATE",
                val: activeRule ? `${fireRate}%` : "—",
                color: "success.main",
              },
            ].map((s) => (
              <Stack key={s.label} alignItems="flex-end" spacing={0}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: "0.58rem", letterSpacing: "0.1em" }}
                >
                  {s.label}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.78rem",
                    color: s.color || "text.primary",
                  }}
                >
                  {s.val}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Todo Move to separate component sidebar */}
        <Box sx={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* ── SIDEBAR: RULES ── */}
          <Box
            sx={{
              width: SIDEBAR_W,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              borderRight: "1px solid #1a2035",
              bgcolor: "#090d18",
            }}
          >
            <Box sx={{ px: 1.5, py: 1, borderBottom: "1px solid #1a2035" }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
              >
                <SecurityIcon sx={{ fontSize: 11 }} /> RULES{" "}
                <Chip
                  label={rulesDefs.length}
                  size="small"
                  sx={{
                    ml: "auto",
                    height: 16,
                    fontSize: "0.6rem",
                    bgcolor: "#1a2840",
                    color: "primary.light",
                  }}
                />
              </Typography>
            </Box>

            {/* Todo Move to separate component Rule List */}

            <List dense sx={{ flex: 1, overflow: "auto", py: 0.5, px: 0 }}>
              {rulesDefs.map((rule, idx) => {
                const rFired = firedTransactions(rule.severity).length;
                const isActive = activeRuleIdx === idx;
                return (
                  <ListItemButton
                    key={rule.rule_id}
                    selected={isActive}
                    onClick={() => {
                      setActiveRuleIdx(idx);
                      setSelectedSeverity(rule.severity);
                      //setSelectedTxnId(null);
                    }}
                    sx={{
                      mx: 0.8,
                      mb: 0.3,
                      borderRadius: 1.5,
                      borderLeft: isActive
                        ? "3px solid #3d8ef8"
                        : "3px solid transparent",
                      "&.Mui-selected": {
                        bgcolor: "rgba(61,142,248,0.08)",
                        "&:hover": { bgcolor: "rgba(61,142,248,0.12)" },
                      },
                    }}
                  >
                    <Box sx={{ width: "100%" }}>
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={0.8}
                        sx={{ mb: 0.4 }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontSize: "0.58rem" }}
                        >
                          {rule.rule_id}
                        </Typography>
                        <Box sx={{ flex: 1 }} />
                        <SeverityChip severity={rule.severity} />
                      </Stack>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.72rem",
                          lineHeight: 1.3,
                          color: isActive ? "primary.light" : "text.primary",
                          mb: 0.5,
                        }}
                      >
                        {rule.name}
                      </Typography>
                      <Stack direction="row" alignItems="center" spacing={0.8}>
                        <ActionChip action={rule.action} />
                        <Typography
                          variant="caption"
                          sx={{
                            ml: "auto !important",
                            color:
                              rFired > 0 ? "primary.light" : "text.secondary",
                            fontSize: "0.6rem",
                            fontWeight: rFired > 0 ? 700 : 400,
                          }}
                        >
                          {rFired} fires
                        </Typography>
                      </Stack>
                    </Box>
                  </ListItemButton>
                );
              })}
            </List>
          </Box>

          {/* ── CENTER ── */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              minWidth: 0,
            }}
          >
            {!activeRule ? (
              <Box
                sx={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  opacity: 0.35,
                }}
              >
                <SecurityIcon sx={{ fontSize: 56 }} />
                <Typography variant="h6" color="text.secondary">
                  Select a rule to begin debugging
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                >
                  Choose a rule from the left panel to evaluate
                  <br />
                  it against all 500 transactions
                </Typography>
              </Box>
            ) : (
              <>
                {/* Rule Detail Header */}
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.5,
                    bgcolor: "#0b0f1c",
                    borderBottom: "1px solid #1a2035",
                    flexShrink: 0,
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    sx={{ mb: 0.8 }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontSize: "0.62rem" }}
                    >
                      {activeRule.rule_id}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{ fontSize: "0.95rem", color: "primary.light" }}
                    >
                      {activeRule.name}
                    </Typography>
                    <SeverityChip severity={activeRule.severity} />
                    <ActionChip action={activeRule.action} />
                  </Stack>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mb: 1.2, fontSize: "0.68rem" }}
                  >
                    {activeRule.description}
                  </Typography>

                  {/* Params + Stats row */}
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    {/* <Box
                    sx={{
                      flex: 2,
                      background: "#0d1322",
                      border: "1px solid #1e2840",
                      borderRadius: 1.5,
                      p: 1.5,
                    }}
                    >
                      <ParamEditor
                        ruleDef={activeRule}
                        params={params}
                        onChange={(k, v) =>
                          updateParam(activeRule.rule_id, k, v)
                        }
                      />
                    </Box> */}
                    <Stack spacing={1} sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1}>
                        <StatCard label="EVALUATED" value={evaluated.length} />
                        <StatCard
                          label="FIRED"
                          value={firedCount}
                          color="primary.light"
                        />
                        <StatCard
                          label="FIRE RATE"
                          value={`${fireRate}%`}
                          color="success.main"
                        />
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={parseFloat(fireRate)}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          bgcolor: "#1a2035",
                          "& .MuiLinearProgress-bar": {
                            bgcolor: "primary.main",
                          },
                        }}
                      />
                    </Stack>
                  </Stack>
                </Box>

                {/* Toolbar */}
                <Box
                  sx={{
                    px: 2,
                    py: 0.8,
                    bgcolor: "#090d18",
                    borderBottom: "1px solid #1a2035",
                    display: "flex",
                    gap: 1.5,
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <TextField
                    placeholder="Search ID, merchant, account…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    size="small"
                    sx={{ width: 220 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon
                            sx={{ fontSize: 14, color: "text.secondary" }}
                          />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <FormControl size="small" sx={{ minWidth: 130 }}>
                    <InputLabel sx={{ fontSize: "0.72rem" }}>Type</InputLabel>
                    <Select
                      value={filterType}
                      label="Type"
                      onChange={(e) => setFilterType(e.target.value)}
                      sx={{ fontSize: "0.72rem" }}
                    >
                      <MenuItem value="">All Types</MenuItem>
                      {["online", "chip_and_pin", "contactless", "refund"].map(
                        (t) => (
                          <MenuItem
                            key={t}
                            value={t}
                            sx={{ fontSize: "0.72rem" }}
                          >
                            {t}
                          </MenuItem>
                        ),
                      )}
                    </Select>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 130 }}>
                    <InputLabel sx={{ fontSize: "0.72rem" }}>
                      Country
                    </InputLabel>
                    <Select
                      value={filterCountry}
                      label="Country"
                      onChange={(e) => setFilterCountry(e.target.value)}
                      sx={{ fontSize: "0.72rem" }}
                    >
                      <MenuItem value="">All Countries</MenuItem>
                      {["PAN", "MEX", "BRA", "COL", "CRI", "GTM"].map((c) => (
                        <MenuItem
                          key={c}
                          value={c}
                          sx={{ fontSize: "0.72rem" }}
                        >
                          {c}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={showFiredOnly}
                        onChange={(e) => setShowFiredOnly(e.target.checked)}
                        color="primary"
                      />
                    }
                    label={
                      <Typography
                        variant="caption"
                        sx={{ fontSize: "0.65rem" }}
                      >
                        Fired only
                      </Typography>
                    }
                    sx={{ ml: 0.5 }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ ml: "auto" }}
                  >
                    {filtered.length} rows
                  </Typography>
                </Box>

                {/* Table */}
                <TableContainer sx={{ flex: 1, overflow: "auto" }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>
                          <SortLabel col="transaction_id" label="TXN ID" />
                        </TableCell>
                        <TableCell>
                          <SortLabel col="txn_date_time" label="DATE / TIME" />
                        </TableCell>
                        <TableCell align="right">
                          <SortLabel col="amount" label="AMOUNT" />
                        </TableCell>
                        <TableCell>
                          <SortLabel col="currency" label="CCY" />
                        </TableCell>
                        <TableCell>
                          <SortLabel col="transaction_type" label="TYPE" />
                        </TableCell>
                        <TableCell>
                          <SortLabel col="merchant_country" label="COUNTRY" />
                        </TableCell>
                        <TableCell>MERCHANT</TableCell>
                        <TableCell>
                          <SortLabel col="_fired" label="RULE FIRED" />
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filtered.map((txn) => {
                        const isSel = txn.transaction_id === selectedTxnId;

                        return (
                          <TableRow
                            key={txn.transaction_id}
                            hover
                            selected={isSel}
                            onClick={() =>
                              setSelectedTxnId(
                                isSel ? null : txn.transaction_id,
                              )
                            }
                            sx={{
                              cursor: "pointer",
                              background: txn._fired
                                ? "rgba(61,142,248,0.04)"
                                : "transparent",
                              "&.Mui-selected": {
                                background: "rgba(61,142,248,0.12) !important",
                              },
                              "&.Mui-selected:hover": {
                                background: "rgba(61,142,248,0.16) !important",
                              },
                              borderLeft: isSel
                                ? "3px solid #3d8ef8"
                                : "3px solid transparent",
                            }}
                          >
                            <TableCell
                              sx={{
                                color: txn._fired
                                  ? "primary.light"
                                  : "text.primary",
                                fontWeight: txn._fired ? 600 : 400,
                              }}
                            >
                              {txn.transaction_id}
                            </TableCell>
                            <TableCell>{txn.txn_date_time || "—"}</TableCell>
                            <TableCell
                              align="right"
                              sx={{ color: "text.primary", fontWeight: 600 }}
                            >
                              {txn.amount != null
                                ? txn.amount.toLocaleString("en-US", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })
                                : "—"}
                            </TableCell>
                            <TableCell>{txn.currency || "—"}</TableCell>
                            <TableCell>{txn.transaction_type || "—"}</TableCell>
                            <TableCell>{txn.merchant_country || "—"}</TableCell>
                            <TableCell
                              sx={{
                                maxWidth: 160,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <Tooltip
                                title={txn.merchant_description_condensed || ""}
                              >
                                <span>
                                  {(
                                    txn.merchant_description_condensed || "—"
                                  ).substring(0, 22)}
                                </span>
                              </Tooltip>
                            </TableCell>
                            <TableCell>
                              {txn._fired ? (
                                <Chip
                                  icon={
                                    <BoltIcon
                                      sx={{ fontSize: "10px !important" }}
                                    />
                                  }
                                  label="FIRED"
                                  size="small"
                                  color="primary"
                                  sx={{
                                    height: 18,
                                    fontSize: "0.58rem",
                                    bgcolor: "rgba(61,142,248,0.15)",
                                    color: "primary.light",
                                    border: "1px solid rgba(61,142,248,0.4)",
                                  }}
                                />
                              ) : (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ fontSize: "0.6rem" }}
                                >
                                  · pass
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Box>

          {/* ── RIGHT: TRACE ── */}
          <Box
            sx={{
              width: TRACE_W,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              borderLeft: "1px solid #1a2035",
              bgcolor: "#090d18",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                px: 1.5,
                py: 1,
                borderBottom: "1px solid #1a2035",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
              >
                <TimelineIcon sx={{ fontSize: 11 }} /> EVAL TRACE
              </Typography>
              {selectedTxn && (
                <Chip
                  label={selectedTxn.transaction_id}
                  size="small"
                  sx={{
                    ml: "auto",
                    height: 16,
                    fontSize: "0.55rem",
                    bgcolor: "#1a2840",
                    color: "primary.light",
                    maxWidth: 140,
                    overflow: "hidden",
                  }}
                />
              )}
            </Box>
            <Box sx={{ flex: 1, overflow: "hidden" }}>
              {activeRule ? (
                <EvalTrace txn={selectedTxn} ruleDef={activeRule} />
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    opacity: 0.3,
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    textAlign="center"
                  >
                    Select a rule first
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
