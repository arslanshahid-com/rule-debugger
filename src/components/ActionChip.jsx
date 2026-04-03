import {
  NotificationsActiveOutlined as AlertIconMui,
  BlockOutlined as BlockIcon,
  VisibilityOutlined as EyeIcon,
  SearchOutlined as SearchIcon,
} from "@mui/icons-material";

import {
  Chip
} from "@mui/material";

const ActionIcons = {
  Alert: <AlertIconMui sx={{ fontSize: 13 }} />,
  Review: <EyeIcon sx={{ fontSize: 13 }} />,
  Investigate: <SearchIcon sx={{ fontSize: 13 }} />,
  Block: <BlockIcon sx={{ fontSize: 13 }} />,
};

const ActionColors = {
  Alert: "warning",
  Review: "info",
  Investigate: "secondary",
  Block: "error",
};


function ActionChip({ action }) {
  return (
    <Chip
      icon={ActionIcons[action]}
      label={action}
      color={ActionColors[action] || "default"}
      size="small"
      sx={{ height: 18, fontSize: "0.58rem" }}
    />
  );
}

export default ActionChip;