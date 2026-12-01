import {
  Grid,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
  Tooltip,
} from "@mui/material";
import { ExpandMore } from "@mui/icons-material";

export default function FormAccordion(
  props: Readonly<{
    title: string;
    summary?: any;
    children: any;
    expanded?: boolean;
    onChange?: () => void;
    tooltipMessage?: string;
    size?: "split" | "fullWidth";
  }>,
) {
  return (
    <Grid size={12}>
      <Accordion
        square
        expanded={props.expanded}
        onChange={props.onChange}
        sx={{
          border: "2px solid",
          borderColor: (theme) =>
            theme.palette.mode === "light" ? "white" : theme.palette.divider,
        }}
      >
        <Tooltip
          placement="bottom-start"
          title={props.expanded ? "" : props.tooltipMessage}
        >
          <span>
            <AccordionSummary
              sx={{
                borderBottom: "1px solid",
                borderColor: (theme) => theme.palette.divider,
                "& .MuiCardHeader-title": {
                  fontWeight: "bold",
                  fontSize: 16,
                },
              }}
              expandIcon={<ExpandMore />}
            >
              <Typography
                sx={{
                  width: "30%",
                  fontSize: 16,
                  fontWeight: "bold",
                  flexShrink: 0,
                }}
                component="span"
              >
                {props.title}
              </Typography>
              <Typography
                component="span"
                sx={{
                  width: "70%",
                  pr: 5,
                  fontSize: 14,
                  textAlign: "right",
                }}
              >
                {props.summary}
              </Typography>
            </AccordionSummary>
          </span>
        </Tooltip>
        <AccordionDetails>
          <Grid alignItems="flex-start" container>
            {props.children}
          </Grid>
        </AccordionDetails>
      </Accordion>
    </Grid>
  );
}
