import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Stack,
  Button,
} from "@mui/material";
import { useTranslation } from "react-i18next";

export default function FormCard(
  props: Readonly<{
    title: string;
    subheader?: string;
    children: any;
    actions?: boolean;
    handleSubmit?: any;
    handleClose?: any;
  }>,
) {
  const { t } = useTranslation();

  return (
    <Grid size={12}>
      <Card
        elevation={1}
        sx={{
          // backgroundColor: "transparent",z
          border: "2px solid",
          borderColor: (theme) =>
            theme.palette.mode === "light" ? "white" : theme.palette.divider,
        }}
      >
        <CardHeader
          title={props.title}
          subheader={props.subheader}
          sx={{
            borderBottom: "1px solid",
            borderColor: (theme) => theme.palette.divider,
            "& .MuiCardHeader-title": {
              fontWeight: "bold",
              fontSize: 16,
            },
          }}
        ></CardHeader>
        <CardContent
          sx={{
            "&:last-child": {
              paddingBottom: 1,
            },
          }}
        >
          <Grid container>{props.children}</Grid>
        </CardContent>
        {props.actions !== undefined || props.actions ? (
          <CardActions
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              borderTop: "1px solid",
              borderColor: (theme) =>
                theme.palette.mode === "light"
                  ? "white"
                  : theme.palette.divider,
            }}
          >
            <Stack
              direction={"row-reverse"}
              sx={{
                p: 1,
                gap: 2,
                flexShrink: 0,
                alignSelf: { xs: "flex-end", sm: "center" },
              }}
            >
              <Button onClick={props.handleSubmit} variant="contained">
                {t("common.confirm")}
              </Button>
              <Button onClick={props.handleClose}>{t("common.cancel")}</Button>
            </Stack>
          </CardActions>
        ) : null}
      </Card>
    </Grid>
  );
}
