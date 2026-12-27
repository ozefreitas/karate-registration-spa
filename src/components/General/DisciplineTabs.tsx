import { useState, type ReactNode } from "react";
import {
  Box,
  Chip,
  Paper,
  Tab,
  Tabs,
  useMediaQuery,
  useTheme,
} from "@mui/material";

type DisciplineTab = {
  id: number;
  name: string;
  individuals?: readonly unknown[];
  teams?: readonly unknown[];
};

/**
 * One tab per discipline, listed to the left of the selected discipline's
 * content. The tabs turn horizontal on small screens.
 */
export default function DisciplineTabs<T extends DisciplineTab>(
  props: Readonly<{
    disciplines: readonly T[];
    children: (discipline: T) => ReactNode;
  }>,
) {
  const [selectedId, setSelectedId] = useState<number>();
  const theme = useTheme();
  const isWideScreen = useMediaQuery(theme.breakpoints.up("md"));

  // Falls back to the first discipline until the user picks a tab
  const selected =
    props.disciplines.find((discipline) => discipline.id === selectedId) ??
    props.disciplines[0];

  if (!selected) return null;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: { xs: "stretch", md: "flex-start" },
        gap: 2,
        mt: 3,
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 3,
          flexShrink: 0,
          width: { md: 240 },
          overflow: "hidden",
        }}
      >
        <Tabs
          orientation={isWideScreen ? "vertical" : "horizontal"}
          variant="scrollable"
          value={selected.id}
          onChange={(_event, value: number) => setSelectedId(value)}
          textColor="inherit"
          sx={{
            "& .MuiTabs-indicator": { backgroundColor: "#d32f2f" },
            "& .Mui-selected": {
              color: "#d32f2f",
              bgcolor: "action.selected",
            },
          }}
        >
          {props.disciplines.map((discipline) => (
            <Tab
              key={discipline.id}
              value={discipline.id}
              label={
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    width: "100%",
                  }}
                >
                  <span>{discipline.name}</span>
                  <Chip
                    size="small"
                    label={
                      discipline.individuals?.length ||
                      discipline.teams?.length ||
                      0
                    }
                  />
                </Box>
              }
              sx={{
                maxWidth: "none",
                textAlign: "left",
                textTransform: "none",
                fontWeight: 700,
              }}
            />
          ))}
        </Tabs>
      </Paper>

      {/* minWidth: 0 lets wide tables scroll instead of overflowing.
          The key resets table selection when the tab changes. */}
      <Box key={selected.id} sx={{ flex: 1, minWidth: 0 }}>
        {props.children(selected)}
      </Box>
    </Box>
  );
}
