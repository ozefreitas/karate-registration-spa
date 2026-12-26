import { CloudUpload, Delete, InsertDriveFile } from "@mui/icons-material";
import {
  Box,
  Button,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
  styled,
} from "@mui/material";
import { useState } from "react";
import { membersHooks } from "../../hooks";
import { RequestTypeEnum } from "../../openapi";
import { ColoredIconBox } from "../icon-utils/boxes";
import InfoBaseModal from "../base-modals/InfoBaseModal";
import { useTranslation } from "react-i18next";

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});

export default function RequestModal(
  props: Readonly<{
    isOpen: boolean;
    handleClose: () => void;
    id: string;
    requestType: RequestTypeEnum;
  }>,
) {
  const { t } = useTranslation();
  const [requestText, setRequestText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File>();
  const createMemberValidationRequest =
    membersHooks.useCreateMemberValidationRequest();

  const onSubmit = () => {
    createMemberValidationRequest.mutate({
      person: props.id,
      message: requestText,
      request_type: props.requestType,
      file: selectedFile?.name,
    });
    props.handleClose();
  };

  const title =
    props.requestType === "exams"
        ? t("members.requests.examTitle")
      : props.requestType === "verify"
          ? t("members.requests.validationTitle")
          : t("members.requests.generalTitle");

  const subheader =
    props.requestType === "exams"
        ? t("members.requests.examDescription")
      : props.requestType === "verify"
          ? t("members.requests.validationDescription")
          : t("members.requests.generalDescription");

  return (
    <InfoBaseModal
      isModalOpen={props.isOpen}
      size="sm"
      handleModalClose={props.handleClose}
      title={title}
      subheader={subheader}
      onSubmit={onSubmit}
      disableConfirm={createMemberValidationRequest.isPending}
    >
      <Stack spacing={2} sx={{ py: 1 }}>
        {props.requestType === "verify" ? (
          <>
            <Typography color="text.secondary">
              {t("members.requests.validationDetails")}
            </Typography>
            <Typography color="text.secondary">
              {t("members.requests.messageAdmin")}
            </Typography>
          </>
        ) : props.requestType === "exams" ? (
          <>
            <Typography color="text.secondary">
              {t("members.requests.attachProposal")}
            </Typography>
            {selectedFile ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  p: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  bgcolor: "action.hover",
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ minWidth: 0 }}
                >
                  <ColoredIconBox
                    bgColor="red"
                    color="#fff"
                    border="1px solid red"
                    icon={<InsertDriveFile />}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      fontWeight={600}
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      {selectedFile.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t("members.requests.fileSize", {
                        size: selectedFile.size,
                      })}
                    </Typography>
                  </Box>
                </Stack>
                <IconButton
                  aria-label={t("members.requests.removeFile")}
                  onClick={() => setSelectedFile(undefined)}
                >
                  <Delete color="error" />
                </IconButton>
              </Box>
            ) : (
              <Button
                component="label"
                variant="outlined"
                startIcon={<CloudUpload />}
                sx={{ alignSelf: "flex-start" }}
              >
                {t("members.requests.chooseFile")}
                <VisuallyHiddenInput
                  type="file"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                    }
                  }}
                />
              </Button>
            )}
            <Typography color="text.secondary">
              {t("members.requests.additionalProposalInfo")}
            </Typography>
          </>
        ) : (
          <Typography color="text.secondary">
            {t("members.requests.generalDescription")}
          </Typography>
        )}
        <Grid container>
          <TextField
            color="warning"
            variant="outlined"
            label={t("members.requests.messageLabel")}
            fullWidth
            multiline
            maxRows={4}
            rows={2}
            value={requestText}
            onChange={(event) => setRequestText(event.target.value)}
          />
        </Grid>
      </Stack>
    </InfoBaseModal>
  );
}
