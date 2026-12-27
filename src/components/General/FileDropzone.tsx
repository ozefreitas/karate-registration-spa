import { CloudUpload } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { useDropzone, type Accept } from "react-dropzone";
import { useTranslation } from "react-i18next";

export default function FileDropzone(
  props: Readonly<{
    onFileSelect: (file: File) => void;
    accept?: Accept;
    disabled?: boolean;
  }>,
) {
  const { t } = useTranslation();
  const { getRootProps, getInputProps, isDragActive, fileRejections } =
    useDropzone({
      accept: props.accept,
      disabled: props.disabled,
      multiple: false,
      onDropAccepted: (files) => props.onFileSelect(files[0]),
    });

  return (
    <Box>
      <Box
        {...getRootProps()}
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          p: 3,
          textAlign: "center",
          border: "2px dashed",
          borderColor: isDragActive ? "primary.main" : "divider",
          borderRadius: 2,
          bgcolor: isDragActive ? "action.hover" : "transparent",
          cursor: props.disabled ? "default" : "pointer",
          opacity: props.disabled ? 0.5 : 1,
          transition: "border-color 160ms ease, background-color 160ms ease",
          "&:hover, &:focus-visible": {
            borderColor: props.disabled ? "divider" : "primary.main",
          },
        }}
      >
        <input {...getInputProps()} />
        <CloudUpload color={isDragActive ? "primary" : "action"} />
        <Typography color="text.secondary">
          {isDragActive ? t("fileDropzone.drop") : t("fileDropzone.prompt")}
        </Typography>
      </Box>
      {fileRejections.length > 0 && (
        <Typography variant="body2" color="error" mt={0.5}>
          {t("fileDropzone.rejected")}
        </Typography>
      )}
    </Box>
  );
}
