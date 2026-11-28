import { alpha, createTheme } from "@mui/material/styles";
import { ptPT } from "@mui/material/locale";
import { ptPT as corePtPT } from "@mui/material/locale";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/700.css";

const createAppTheme = (mode: "light" | "dark") =>
  createTheme(
    {
      palette: {
        mode,
        ...(mode === "dark"
          ? {
              background: {
                default: "#121212",
                paper: "#1e1e1e",
              },
            }
          : {}),
      },
      typography: {
        fontSize: 12,
        h4Half: {
          fontSize: "2.3rem",
          lineHeight: 1.4,
        },
        h5Half: {
          fontSize: "1.6rem",
          lineHeight: 1.2,
        },
        fontFamily:
          '"Inter", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
      },
      components: {
        MuiCssBaseline: {
          styleOverrides: (theme) => ({
            html: {
              colorScheme: mode,
              backgroundColor: theme.palette.background.default,
            },
            body: {
              fontFamily:
                '"Inter", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            },
          }),
        },
        MuiPaper: { styleOverrides: { root: { borderRadius: 16 } } },
        MuiInputLabel: {
          styleOverrides: {
            root: {
              "&.Mui-focused": {
                color: "red", // Label color when focused
              },
            },
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: {
              borderRadius: 16,
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "red", // Default border color
              },
            },
          },
        },
        MuiCardHeader: {
          styleOverrides: { root: { paddingLeft: 20, paddingTop: 20 } },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: 16,
            },
          },
        },
        MuiAccordion: {
          styleOverrides: {
            root: {
              transition: "box-shadow 0.3s ease",
              "&:hover": {
                boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)", // mimic elevation
              },
              borderRadius: 16,
              padding: 6,
              overflow: "hidden",
              // margin: 10,
              marginTop: 0,
              "&:before": {
                display: "none",
              },
              "&:not(:last-of-type)": {
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
              },
              "&:not(:first-of-type)": {
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
              },
            },
          },
        },
        MuiListItemButton: {
          styleOverrides: { root: { borderRadius: "10px" } },
        },
        MuiSwitch: {
          styleOverrides: {
            switchBase: {
              "&.Mui-checked": {
                color: "#e81c24", // Thumb color when checked
              },
              "&.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "#e81c24", // Track color when checked
              },
            },
          },
        },
        MuiChip: {
          styleOverrides: {
            outlined: ({ theme }) => ({
              backgroundColor: alpha(theme.palette.common.white, 0.08),
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }),
            root: {
              fontSize: "0.6rem",
              p: 5,
            },
          },
        },
        MuiFormHelperText: {
          styleOverrides: {
            root: {
              fontSize: "0.9rem",
            },
          },
        },
        MuiFormLabel: {
          styleOverrides: {
            root: {
              "&.Mui-focused": {
                color: "#e81c24",
              },
            },
          },
        },
        MuiButton: {
          styleOverrides: {
            root: {
              fontSize: "0.6rem",
              borderRadius: 12,
              boxShadow: "6px 6px 10px rgba(0,0,0,0.2)", // add your desired box shadow
              cursor: "pointer",
              transition: "0.3s",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: "8px 8px 15px rgba(0,0,0,0.3)", // optional: stronger shadow on hover
              },
            },
          },
        },
        MuiTabs: {
          styleOverrides: {
            root: {
              "&.MuiTabs-fullWidth": {
                "& .MuiTab-root": {
                  color: "red",
                },
                "& .Mui-selected": {
                  color: "red",
                },
                "& .MuiTabs-indicator": {
                  backgroundColor: "red",
                },
              },
            },
          },
        },
      },
    },
    ptPT,
    corePtPT,
  );

export default createAppTheme;
